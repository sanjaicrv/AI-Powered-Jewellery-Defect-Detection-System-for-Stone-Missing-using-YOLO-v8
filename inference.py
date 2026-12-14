"""Loopback-only inference. No inspection database or media writes."""
import base64
import hashlib
import io
import json
import os
import secrets
import threading
import time
from contextlib import asynccontextmanager

import av
import cv2
import numpy as np
import torch
from fastapi import Depends, FastAPI, Header, HTTPException, Query, Request
from fastapi.responses import StreamingResponse
from fastapi.concurrency import run_in_threadpool
from PIL import Image, ImageOps

from pipeline import BEST, load_detector

lock = threading.Lock()
key = os.environ["GG_AI"]


def authorize(x_engine_key: str = Header()):
    if not secrets.compare_digest(x_engine_key, key):
        raise HTTPException(403)


@asynccontextmanager
async def lifespan(app):
    global detector, version, device
    detector = load_detector()
    version = "YOLOv8-" + hashlib.sha256(BEST.read_bytes()).hexdigest()[:16]
    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    infer(np.zeros((640, 640, 3), np.uint8), .50, 640)
    yield


app = FastAPI(lifespan=lifespan, dependencies=[Depends(authorize)])


@app.get("/health")
def health():
    return dict(model=version, device=device, status="ONLINE")


def jpeg(frame):
    return base64.b64encode(cv2.imencode(".jpg", frame)[1]).decode()


def infer(frame, conf, size, video=False):
    global device
    with lock:
        start = time.perf_counter()
        # Ultralytics uses a strict comparison. Include the boundary, then
        # filter the Results object before both serialization and plotting.
        cutoff = float(np.nextafter(np.float32(conf), np.float32(0)))
        try:
            result = detector.predict(frame, device=device, imgsz=size, conf=cutoff, verbose=False)[0]
        except RuntimeError:
            if device == "cpu":
                raise
            device = "cpu"
            detector.to(device)
            result = detector.predict(frame, device=device, imgsz=size, conf=cutoff, verbose=False)[0]
        result = result[result.boxes.conf >= conf]
        boxes = [dict(label=result.names[int(c)], score=s, x1=x, y1=y, x2=r, y2=b)
                 for x, y, r, b, s, c in result.boxes.data.cpu().tolist()]
        ms = round((time.perf_counter() - start) * 1000, 2)
        return dict(model=version, ms=ms, boxes=boxes, count=len(boxes),
                    annotated=jpeg(result.plot()) if boxes or not video else None,
                    original=jpeg(frame) if video and boxes else None)


def image_prediction(body, conf, size):
    try:
        with Image.open(io.BytesIO(body), formats=["JPEG", "PNG", "WEBP"]) as image:
            if image.width * image.height > 16000000:
                raise ValueError()
            frame = cv2.cvtColor(np.asarray(ImageOps.exif_transpose(image).convert("RGB")), cv2.COLOR_RGB2BGR)
    except (ValueError, OSError, Image.DecompressionBombError) as exc:
        raise HTTPException(422, "Invalid or oversized image") from exc
    return infer(frame, conf, size)


def frames(body, conf, size):
    # Restrict demuxers to actual containers. Never open playlist URLs.
    with av.open(io.BytesIO(body), options={"format_whitelist": "mov,matroska,webm,avi",
                                           "protocol_whitelist": "pipe"}) as container:
        stream = container.streams.video[0]
        if stream.width * stream.height > 8300000:
            raise ValueError("Oversized video")
        step = max(1, round(float(stream.average_rate or 25) / 4))
        for i, frame in enumerate(container.decode(stream)):
            if i > 54000 or frame.width * frame.height > 8300000:
                raise ValueError("Video limit exceeded")
            if i % step == 0:
                data = infer(frame.to_ndarray(format="bgr24"), conf, size, True)
                data["offsetMs"] = round((frame.time or 0) * 1000)
                yield json.dumps(data) + "\n"
    yield '{"done":true}\n'


@app.post("/predict")
async def predict(request: Request, conf: float = Query(.50, ge=.01, le=1),
                  size: int = Query(640, ge=320, le=1280, multiple_of=32), video: bool = False):
    limit = (100 if video else 12) * 1024**2
    if not 0 < int(request.headers.get("content-length", 0)) <= limit:
        raise HTTPException(413)
    body = await request.body()
    if video:
        return StreamingResponse(frames(body, conf, size), media_type="application/x-ndjson")
    return await run_in_threadpool(image_prediction, body, conf, size)
