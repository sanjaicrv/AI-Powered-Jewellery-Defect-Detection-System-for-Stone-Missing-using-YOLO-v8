"""Lightweight regression tests. Run with python -m unittest test_pipeline."""
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
from zipfile import ZipFile

from PIL import Image

from restore_and_convert import restore_and_convert
import validate_dataset as validator


class DatasetTests(unittest.TestCase):
    def test_box(self):
        self.assertEqual(validator.parse_box("0 0.5 0.5 1 1"), (0.5, 0.5, 1, 1))
        for row in ["", "1 0.5 0.5 1 1", "0 0 0 0.2 0.1", "0 0.5 0.5 nan 1",
                    "0 0.5 0.5 1 0", "0 0.5 0.5 1 1 0 1"]:
            with self.subTest(row=row), self.assertRaises(ValueError):
                validator.parse_box(row)

    def test_audit_preserves_bad_labels(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            cfg = root / "data.yaml"
            cfg.write_text("nc: 1\nnames: [missing gem]\ntrain: train/images\n"
                           "val: valid/images\ntest: test/images\n")
            for i, split in enumerate(("train", "valid", "test")):
                folder = root / split
                (folder / "images").mkdir(parents=True)
                (folder / "labels").mkdir()
                Image.new("L", (32, 32), i).save(folder / "images" / "sample.png")
                (folder / "labels" / "sample.txt").write_text("0 0.5 0.5 1 1")
            with patch.object(validator, "ROOT", root), patch.object(validator, "DATA", cfg):
                self.assertEqual(validator.audit()[1], [])
                orphan = root / "train" / "labels" / "orphan.txt"
                orphan.write_text("keep")
                bad = root / "valid" / "labels" / "sample.txt"
                bad.write_text("0 1 1 1 1")
                self.assertTrue(validator.audit()[1])
                self.assertEqual(orphan.read_text(), "keep")
                self.assertEqual(bad.read_text(), "0 1 1 1 1")

    def test_conversion_refuses_overwrite(self):
        with TemporaryDirectory() as tmp:
            archive, output = Path(tmp) / "sample.zip", Path(tmp) / "staged"
            label = "train/labels/box.txt"
            with ZipFile(archive, "w") as z:
                z.writestr(label, "0 0 0 1 0 1 1 0 1")
            self.assertTrue(restore_and_convert(archive, output))
            self.assertEqual(validator.parse_box((output / label).read_text()), (0.5, 0.5, 1, 1))
            with self.assertRaises(FileExistsError):
                restore_and_convert(archive, output)


if __name__ == "__main__":
    unittest.main()
