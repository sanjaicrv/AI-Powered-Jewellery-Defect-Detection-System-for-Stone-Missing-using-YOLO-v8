"""Measure detection quality and model latency on validation and test images."""
import argparse
import json
from pathlib import Path

import torch
import ultralytics

from pipeline import BEST, DEVICE, ROOT, RUNS, checked_dataset, load_detector


def evaluate(weights, data):
    model = load_detector(weights)
    for split in ("val", "test"):
        metrics = model.val(data=data, split=split, device=DEVICE, imgsz=640, batch=4,
                            workers=0, half=False, plots=True, project=str(RUNS),
                            name=f"evaluate_{split}", exist_ok=False)
        summary = {
            "weights": str(ROOT / weights),
            "split": split,
            "images": len(list((Path(data).parent / ("valid" if split == "val" else "test")
                                / "images").iterdir())),
            "instances": int(metrics.nt_per_class.sum()),
            "device": torch.cuda.get_device_name(0) if DEVICE == 0 else DEVICE,
            "torch": torch.__version__,
            "ultralytics": ultralytics.__version__,
            "precision": float(metrics.box.mp),
            "recall": float(metrics.box.mr),
            "mAP50": float(metrics.box.map50),
            "mAP50-95": float(metrics.box.map),
            "ms_per_image": metrics.speed,
        }
        output = Path(metrics.save_dir) / "metrics.json"
        output.write_text(json.dumps(summary, indent=2), encoding="utf-8")
        print(output, summary)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--weights", default=BEST)
    evaluate(parser.parse_args().weights, checked_dataset())
