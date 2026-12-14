"""Shared project paths, dataset preflight and checkpoint checks."""
import shutil
from pathlib import Path
from tempfile import mkdtemp

import torch
import yaml
from ultralytics import YOLO

from validate_dataset import DATA, ROOT, audit

RUNS = ROOT / "runs" / "detect"
BEST = RUNS / "train" / "weights" / "best.pt"
DEVICE = 0 if torch.cuda.is_available() else "cpu"


def load_detector(weights=BEST):
    path = ROOT / weights
    if not path.is_file():
        raise SystemExit(f"Missing trained weights at {path}. Supply --weights or run train.py.")
    model = YOLO(str(path))
    if model.task != "detect" or model.names != {0: "missing gem"}:
        raise SystemExit(f"{path} is not a one-class 'missing gem' detector.")
    return model


def checked_dataset():
    """Keep Ultralytics cache writes away from the original tracked labels.cache files."""
    report, errors = audit()
    print(report, flush=True)
    if errors:
        raise SystemExit("Fix dataset errors before continuing.")
    RUNS.parent.mkdir(parents=True, exist_ok=True)
    work = Path(mkdtemp(prefix="data-", dir=RUNS.parent))
    cfg = yaml.safe_load(DATA.read_text(encoding="utf-8"))
    for key in ("train", "val", "test"):
        images = ROOT / cfg[key]
        for src in (images, images.with_name("labels")):
            shutil.copytree(src, work / src.relative_to(ROOT))
    return str(shutil.copyfile(DATA, work / DATA.name))
