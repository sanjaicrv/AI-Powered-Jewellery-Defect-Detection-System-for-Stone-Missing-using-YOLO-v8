"""Read-only audit of the Roboflow detection dataset."""
from collections import Counter, defaultdict
from hashlib import sha256
from pathlib import Path

import yaml
from PIL import Image

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data.yaml"
IMAGES = {".png", ".jpg", ".jpeg", ".bmp", ".webp"}


def parse_box(line):
    label, *coords = line.split()
    if int(label) != 0 or len(coords) != 4:
        raise ValueError("expected class 0 and four coordinates")
    x, y, w, h = map(float, coords)
    for center, size in ((x, w), (y, h)):
        if not (0 < size <= 1 and 0 <= center <= 1):
            raise ValueError("invalid normalized coordinate or size")
        # Allow rounding to six decimal places in the original export.
        if center - size / 2 < -1e-6 or center + size / 2 > 1.000001:
            raise ValueError("box extends outside image")
    return x, y, w, h


def audit():
    cfg = yaml.safe_load(DATA.read_text(encoding="utf-8"))
    if cfg.get("nc") != 1 or cfg.get("names") != ["missing gem"]:
        raise ValueError("Expected a single class 0 'missing gem'")
    if "path" in cfg:
        raise ValueError("Omit path to resolve splits from data.yaml")
    report = [
        "# Dataset validation report", "",
        "Class 0 is `missing gem`. Paths are relative to `data.yaml`.", "",
        "| Split | Images | Labels | Empty | Valid boxes | Image sizes |",
        "| --- | ---: | ---: | ---: | ---: | --- |",
    ]
    errors, notes = [], []
    hashes = {}
    sources = defaultdict(set)
    for split in ("train", "val", "test"):
        directory = ROOT / cfg[split]
        labels = directory.with_name("labels")
        images = sorted(p for p in directory.iterdir() if p.suffix.lower() in IMAGES)
        annotations = {p.stem: p for p in labels.glob("*.txt")}
        stems = {p.stem for p in images}
        if not images or len(stems) != len(images) or directory.name != "images":
            errors.append(f"{split} has an empty or ambiguous image directory")
        for stem in sorted(stems ^ annotations.keys()):
            errors.append(f"{split} unpaired image or label `{stem}`")
        empty = boxes = 0
        sizes = Counter()
        for image in images:
            sources[image.stem.split(".rf.")[0]].add(split)
            try:
                with Image.open(image) as im:
                    im.load()
                    sizes[f"{im.width}x{im.height}"] += 1
                digest = sha256(image.read_bytes()).digest()
                if digest in hashes:
                    errors.append(f"Duplicate images {image.name} and {hashes[digest]}")
                hashes[digest] = image.name
            except (OSError, ValueError) as exc:
                errors.append(f"{image.name} decode failure {exc}")
            if image.stem not in annotations:
                continue
            label = annotations[image.stem]
            lines = label.read_text(encoding="utf-8").strip().splitlines()
            if not lines:
                empty += 1
                notes.append(f"{split} background candidate `{label.name}`")
            seen = set()
            for number, line in enumerate(lines, 1):
                try:
                    box = parse_box(line)
                    if box in seen:
                        raise ValueError("duplicate box")
                    seen.add(box)
                    boxes += 1
                except ValueError as exc:
                    errors.append(f"{label.name} line {number} - {exc}")
        if not boxes:
            errors.append(f"No valid boxes in {split}")
        report.append(f"| {split} | {len(images)} | {len(annotations)} | {empty} | "
                      f"{boxes} | {dict(sizes)} |")
    overlap = [s for s, splits in sources.items() if len(splits) > 1]
    report.extend(["", f"Roboflow source stems shared across splits - {len(overlap)}.",
                   "This checks filename overlap and exact file hashes, not visual similarity.",
                   "", *notes, "", f"## Errors ({len(errors)})", *errors])
    return "\n".join(report) + "\n", errors


if __name__ == "__main__":
    result, issues = audit()
    print(result)
    (ROOT / "dataset_validation_report.md").write_text(result, encoding="utf-8")
    raise SystemExit(int(bool(issues)))
