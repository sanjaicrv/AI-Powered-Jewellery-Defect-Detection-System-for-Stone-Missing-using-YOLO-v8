# Jewellery missing-gem recovery report

13 December 2026 | Original Git revision `3f1a4b1` | Windows, GTX 1650

**The local pipeline works. The detector still needs human review.** It missed 113 of 155 annotated test boxes at the prediction scripts' default confidence threshold. Never infer that an item passed inspection from an empty prediction.

## What was recovered

The two Git commits, remote refs, GitHub releases, Actions artifacts and searched local backup folders yielded no original trained checkpoint. The original training logs and polygon ZIP were also unavailable. The repository did contain the converted detection labels, images, demo video, code, presentation plots and historical reports. The comparison scripts use historical numbers. They do not evaluate this checkpoint.

With approval, I trained **new** YOLOv8n weights from the [official Ultralytics v8.3.0 COCO checkpoint](https://github.com/ultralytics/assets/releases/download/v8.3.0/yolov8n.pt). The base model has 80 classes. The recovered detector has one class, ID 0, `missing gem`. No previous weights were replaced.

- [Best checkpoint](runs/detect/train/weights/best.pt) from epoch 67 is the default for inference and the existing web backend.
- [Last checkpoint](runs/detect/train/weights/last.pt) is from epoch 87. Ultralytics stripped optimizer state on completion.
- [Training settings](runs/detect/train/args.yaml), [epoch history](runs/detect/train/results.csv), [curves](runs/detect/train/results.png) and [training log](recovery-training.log) document the run.
- [Local backup](runs/jewellery-recovery-20261213.zip) includes source, data, dependencies list, video, weights, metrics and training artifacts. It excludes the virtual environment, Git metadata, original caches, duplicate staging data and TLS credentials. Extract into a fresh directory and follow [setup](README.md#installation--setup). Keep a copy off the laptop. The ZIP and checkpoints live in ignored `runs/` and will not accompany a normal Git push.

## Environment and repairs

- Installed signed Python 3.12.10 for the current Windows user and created `venv` without changing PATH. Verified PyTorch 2.6.0+cu124, torchvision 0.21.0+cu124, CUDA 12.4 runtime, NVIDIA driver 610.91, GTX 1650 4 GiB (capability 7.5), CUDA NMS and real GPU inference.
- Pinned Ultralytics 8.3.228, NumPy 1.26.4 and OpenCV 4.11.0.86. Added missing qrcode, cryptography and reportlab. Removed the unused torchaudio dependency. [Windows lock file](requirements-win-cu124.lock) captures installed versions. `pip check` passed.
- Removed the obsolete D-drive root from [data.yaml](data.yaml). Paths resolve from the project. Validation reports issues without changing annotations. ZIP conversion requires an explicit archive and a new output directory. Ultralytics writes caches in a fresh copy under `runs/data-*`. Generated training settings include local absolute paths, so use the root configuration via the scripts on another PC.
- Added checkpoint class checks, GPU selection with CPU fallback, selectable weights, distinct output directories and [evaluation](evaluate.py). Video stops at EOF, camera retries are bounded and headless tests release the device. Frontend files and original data were left intact.
- Training kept 640 px, 100 maximum epochs, two workers, seed 0 and patience 20. I chose batch 4 for GPU memory headroom. Ultralytics selected AdamW and disabled AMP on this GPU despite the requested AMP setting. Early stopping ended training after 87 epochs in 0.563 hours. Selection used validation mAP50-95 only.

## Data integrity

[Audit](dataset_validation_report.md) found 671 decodable 640 x 640 images paired with 671 label files and 1,045 valid boxes. No byte-identical images, orphan labels, invalid classes or malformed boxes were found. One training and one test label are empty. Verify these background candidates manually before relying on them as negatives.

A separate 256-bit difference-hash comparison and visual check showed nearly identical product photographs across splits. For example, [train 92](train/images/92_jpg.rf.f6418760858f12d1f0896729e87726f7.jpg) and [test 89](test/images/89_jpg.rf.48d7bf4b56b765870ac0264a5532ddd4.jpg) show the same earrings with different missing stones. Eight source filename stems also recur across splits. Names alone do not establish duplicates. I preserved the splits for comparability. Scores may overstate performance on new products.

## Fresh measurements

Standalone evaluation of the saved best checkpoint, FP32, 640 px, batch 4 on the GTX 1650. Precision and recall use the Ultralytics F1 operating point for each split. Inference time excludes preprocessing, postprocessing, capture and display.

| Split | Images | Boxes | Precision | Recall | mAP50 | mAP50-95 | Inference per image |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Validation](runs/detect/evaluate_val/metrics.json) | 34 | 37 | 0.9391 | 0.6216 | 0.7433 | 0.4687 | 11.41 ms |
| [Test](runs/detect/evaluate_test/metrics.json) | 100 | 155 | 0.4912 | 0.2323 | 0.2812 | 0.1313 | 8.25 ms |

The small validation set gave much stronger scores than the test set. The [historical comparison](COMPARATIVE_ANALYSIS_YOLOV8N_VS_YOLOV8S.md) lists test precision 0.5606, recall 0.2194, mAP50 0.2674 and mAP50-95 0.1172. The new test precision is lower. The original checkpoint and evaluation protocol were unavailable for a controlled comparison.

## End-to-end checks

- All 12 Python files compiled. Three unit tests passed with `venv\Scripts\python.exe -m unittest -v test_pipeline`. Generic COCO weights were correctly rejected for jewellery inference.
- Single image and batch inference saved annotations. All 100 batch outputs were verified. At confidence 0.25, 118 predictions occurred across 58 images. Greedy, confidence-ordered, one-to-one matching at IoU >= 0.50 gave 42 matches, 76 false positives and 113 misses (35.6% precision and 27.1% recall). [Per-image counts](runs/detect/predict/test_matches_conf025.csv) use a fixed threshold, which explains the difference from the table.
- [Matched example](runs/detect/predict/131_jpg.rf.c5f5311569948a4f2eb69218a99f595c.jpg) has one correct prediction. The [first single-image sample](runs/detect/predict_single/12-2_jpg.rf.a736436e5ea954ff9bc45657d3089ee0.jpg) has two false positives and a missed label.
- Demo video processed all 90 frames at 25 fps source rate with seven frame-level predictions and 13.12 ms mean inference. Webcam 0 processed ten frames with zero predictions and 13.64 ms mean inference. No webcam frames were saved. These inputs have no verified ground truth, so these are execution tests only.
- Web backend import loaded the trained model. No server, browser or frontend workflow was tested. The repository contains a committed TLS private key. Replace that certificate/key pair before network use.

## Next accuracy work

Review unmatched boxes, false alarms and empty labels. Split future data by original photo or product, collect more representative negatives and small-stone examples, and choose confidence on validation data before evaluating on a fresh independent test set. No second training run was launched.

## SHA-256

| File | Digest |
| --- | --- |
| yolov8n.pt | `F59B3D833E2FF32E194B5BB8E08D211DC7C5BDF144B90D2C8412C47CCFC83B36` |
| best.pt | `09874B5A9C7C97D8B348817AEE19C9BCE06A986E015820D1DC31D0A0F3F0DB31` |
| last.pt | `81E8A492534159FFD31F12A555F1201A660C345146F7056D8BBF01A2193742CA` |
