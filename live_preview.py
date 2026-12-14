"""Run missing-gem inference on a webcam, video file or stream."""
import argparse
from pathlib import Path
import time

import cv2

from pipeline import BEST, DEVICE, load_detector


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", nargs="?", default="0")
    parser.add_argument("--weights", default=BEST)
    parser.add_argument("--conf", type=float, default=0.25)
    parser.add_argument("--headless", action="store_true", help="Process without preview or recording")
    parser.add_argument("--frames", type=int, help="Stop after this many frames")
    args = parser.parse_args()
    source = int(args.source) if args.source.isdigit() else args.source
    is_file = isinstance(source, str) and Path(source).is_file()
    if args.headless and not is_file and not args.frames:
        parser.error("Specify --frames for headless camera or stream tests")
    if args.frames is not None and args.frames < 1:
        parser.error("--frames must be positive")
    model = load_detector(args.weights)
    cap = cv2.VideoCapture(source)
    frames = detections = failures = 0
    total_ms = 0.0
    try:
        if not cap.isOpened():
            raise SystemExit("Could not open video source")
        if isinstance(source, int):
            cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
            cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
        expected = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)) if is_file else 0
        while args.frames is None or frames < args.frames:
            ok, frame = cap.read()
            if not ok:
                if is_file:
                    if not frames or frames < expected:
                        raise SystemExit(f"Video decode failed after {frames} of {expected} frames")
                    break
                if failures >= 10:
                    raise SystemExit("Camera or stream disconnected")
                failures += 1
                cap.release()
                time.sleep(2)
                cap = cv2.VideoCapture(source)
                continue
            failures = 0
            result = model.predict(frame, conf=args.conf, device=DEVICE, imgsz=640, verbose=False)[0]
            frames += 1
            detections += len(result.boxes)
            total_ms += result.speed["inference"]
            if not args.headless:
                cv2.imshow("AI Jewellery Defect Detection (q to quit)", result.plot())
                if cv2.waitKey(1) & 0xFF == ord("q"):
                    break
    finally:
        cap.release()
        if not args.headless:
            cv2.destroyAllWindows()
    print(f"{frames} frames, {detections} frame-level predictions, "
          f"{total_ms / frames:.2f} ms/frame mean inference")


if __name__ == "__main__":
    main()
