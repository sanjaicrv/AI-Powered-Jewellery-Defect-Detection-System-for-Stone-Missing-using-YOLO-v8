"""Run the trained missing-gem detector on the test split."""
import argparse

from pipeline import BEST, DEVICE, ROOT, RUNS, load_detector


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--weights", default=BEST)
    parser.add_argument("--conf", type=float, default=0.25)
    args = parser.parse_args()
    model = load_detector(args.weights)
    results = model.predict(
        source=str(ROOT / "test" / "images"), device=DEVICE, imgsz=640,
        conf=args.conf, save=True, project=str(RUNS), name="predict",
        exist_ok=False, verbose=False,
    )
    counts = [len(r.boxes) for r in results]
    print(f"{sum(counts)} missing-gem predictions on "
          f"{sum(n > 0 for n in counts)} of {len(counts)} images")
    print(f"Annotated images saved to {results[0].save_dir}")


if __name__ == "__main__":
    main()
