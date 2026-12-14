"""Fine-tune YOLOv8n and evaluate the best checkpoint on both held-out splits."""
import argparse

import torch
from ultralytics import YOLO

from evaluate import evaluate
from pipeline import DEVICE, ROOT, RUNS, checked_dataset


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--batch", type=int, default=-1, help="GPU batch, -1 for AutoBatch")
    args = parser.parse_args()
    print(f"PyTorch {torch.__version__}, CUDA runtime {torch.version.cuda}, device {DEVICE}")
    if DEVICE == 0:
        gpu = torch.cuda.get_device_properties(0)
        print(f"{gpu.name}, {gpu.total_memory / 2**30:.2f} GiB")
    data = checked_dataset()
    model = YOLO(str(ROOT / "yolov8n.pt"))
    model.train(
        data=data,
        epochs=100,
        imgsz=640,
        device=DEVICE,
        batch=args.batch if DEVICE == 0 else 4,
        workers=2,
        cache=False,
        patience=20,
        amp=DEVICE == 0,
        plots=True,
        save=True,
        project=str(RUNS),
        name="train",
        exist_ok=False,
    )
    best = model.trainer.best
    print(f"Best checkpoint: {best}")
    evaluate(best, data)


if __name__ == "__main__":
    main()
