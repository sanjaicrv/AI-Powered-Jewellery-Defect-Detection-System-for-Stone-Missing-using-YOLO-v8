# AI-Powered Jewellery Defect Detection using YOLOv8

For the integrated GemsGuard AI application, use the [Windows startup and test guide](server/README.md).
Spring serves the React build at http://127.0.0.1:8090/ and owns inspection data.
The older Python-only preview commands below are independent of this application.

This repository contains the complete implementation for a Computer Vision project focused on detecting jewellery defects (specifically **missing gems** on rings, necklaces, etc.) using the Ultralytics YOLOv8 architecture.

The project is optimized to run locally on a Windows machine with GPU acceleration using an **NVIDIA GeForce GTX 1650 (4GB VRAM)**.

---

## Table of Contents
1. [Dataset Information](#dataset-information)
2. [System Specifications](#system-specifications)
3. [Installation & Setup](#installation--setup)
4. [Dataset Validation & Processing](#dataset-validation--processing)
5. [Model Training](#model-training)
6. [Model Evaluation](#model-evaluation)
7. [Inference (Prediction)](#inference-prediction)
8. [File Structure](#file-structure)

---

## Dataset Information
The dataset was exported via Roboflow in YOLOv8 format:
* **Total Images**: 671 images
* **Classes**: 1 class (`missing gem`)
* **Split Structure**:
  * **Train**: 537 images
  * **Valid**: 34 images
  * **Test**: 100 images

---

## System Specifications
The original project recorded this setup:
* **OS**: Windows 11
* **GPU**: NVIDIA GeForce GTX 1650 (4GB VRAM)
* **NVIDIA Driver**: 555.97
* **CUDA Driver**: 12.5 (PyTorch compiled with CUDA 12.4 support)
* **Python Version**: 3.12.

---

## Installation & Setup

See [RECOVERY.md](RECOVERY.md) for the recovered environment and fresh results.
The figures under **Original model evaluation** below describe the previous machine.

Use 64-bit Python 3.12. On the recovery machine the interpreter is installed for
the current Windows user. From the project root in PowerShell, skip environment
creation when `venv` already exists.

```powershell
& "$env:LOCALAPPDATA\Programs\Python\Python312\python.exe" -m venv venv
$py = ".\venv\Scripts\python.exe"
& $py -m pip install -r requirements-win-cu124.lock --extra-index-url https://download.pytorch.org/whl/cu124
& $py -m pip check
```

For a different platform use `requirements.txt` with the appropriate PyTorch
build. Training uses the [official YOLOv8n base checkpoint](https://github.com/ultralytics/assets/releases/download/v8.3.0/yolov8n.pt)
at the project root. It contains generic COCO classes. Jewellery inference
requires the separately trained `runs/detect/train/weights/best.pt`.

## Dataset Validation & Processing

The checked-in labels are already detection boxes. Run
`& $py validate_dataset.py` to update the [audit](dataset_validation_report.md).
The validator never edits labels. Training and evaluation audit the dataset and
stage copies under `runs/data-*` so old cache files stay untouched.
Only if importing the original polygon archive, use
`& $py restore_and_convert.py path\to\archive.zip` and review the new
`runs/converted` labels separately.

## Model Training

`& $py train.py --batch 4` fine-tunes YOLOv8n at 640 px for up to 100 epochs
with patience 20, two workers and no RAM image cache. This can take considerable
GPU time. The GTX 1650 runs in full precision after Ultralytics checks the GPU.
Omit `--batch` for GPU AutoBatch. New runs use distinct names such as `train2`.
The script evaluates the new best checkpoint on both validation and test data.

## Model Evaluation

`& $py evaluate.py` records precision, recall, mAP50, mAP50-95 and timing in
`runs/detect/evaluate_{val,test}*/metrics.json`. Pass `--weights` to select a
different trusted one-class checkpoint. The default is the first run's best model.

## Inference (Prediction)

```powershell
$py = ".\venv\Scripts\python.exe"
& $py predict_single.py
& $py predict.py
& $py live_preview.py sample_jewellery_demo.mp4 --headless
& $py live_preview.py 0 --headless --frames 10
```

Omit `--headless` to open the preview and press `q` to quit. Use
`--weights runs/detect/train2/weights/best.pt` to select a later run.
The image commands save annotated outputs under `runs/detect`. A negative
prediction does not certify a piece as defect-free.

### Original model evaluation (historical only)
Training was completed in **69 epochs** (early stopping triggered as no improvement was observed after epoch 49).

### Final Validation Metrics:
* **Precision**: `0.8964` (89.64%)
* **Recall**: `0.5676` (56.76%)
* **mAP@50**: `0.6553` (65.53%)
* **mAP@50-95**: `0.4572` (45.72%)
* **Inference Speed**: `9.5ms preprocess + preprocess/postprocess per image`

All metrics plots, confusion matrices, and training logs are saved automatically in the run outputs directory:
`runs/detect/train/`
* `results.png` (displays losses and accuracy metrics across epochs)
* `confusion_matrix.png` (confusion matrix of classes)
* `BoxPR_curve.png` / `BoxF1_curve.png` (precision-recall and F1 confidence curves)
* `val_batch0_pred.jpg` (visual predictions on the validation set)

---

---

## Multi-Modal Interactive Web Application

An interactive web application is included to run real-time AI jewellery anomaly inspection across **three modes**:
1. **📸 Image Inspection**: Drag-and-drop / paste macro photographs or pick from preloaded test dataset samples with side-by-side comparison, defect bounding boxes, and CSV breakdown.
2. **🎬 Video Inspection**: Upload video files (`.mp4`, `.avi`, `.mov`, `.webm`, `.mkv`) or test the 1-click preloaded demo clip (`sample_jewellery_demo.mp4`). Features synchronized dual video playback (Original vs YOLOv8 Annotated), real-time progress bar, interactive defect timestamp jump-markers, and downloadable annotated MP4 videos.
3. **🔴 Live Camera Feed**: Real-time continuous defect detection via Browser Webcam (or Server USB Camera). Features a live dynamically adjustable confidence score slider that updates detection thresholds in real time, audible anomaly alert chime, live FPS and inference latency monitors, and instant snapshot capture.

### Running the Web Application:
* **Double-click batch runner**:
  ```cmd
  run_web_app.bat
  ```
* **Or run from PowerShell/terminal**:
  ```powershell
  .\venv\Scripts\python.exe web_app.py 8080
  ```
* Open your browser at: **`http://localhost:8080`**

---

## File Structure
```text
Anomaly Detection in Jewellery.v1i.yolov8/
│
├── train/                  # Training set (images and labels)
├── valid/                  # Validation set (images and labels)
├── test/                   # Test set (images and labels)
│
├── venv/                   # Python 3.12 Virtual Environment
│
├── data.yaml               # YOLOv8 dataset configuration file
├── requirements.txt        # PIP dependencies
│
├── restore_and_convert.py  # Script converting polygon labels to bounding boxes
├── validate_dataset.py     # Script checking dataset integrity and generating report
├── train.py                # Script training YOLOv8 Nano on GPU
├── predict.py              # Script performing inference on the test split
│
├── dataset_validation_report.md # Markdown report detailing dataset status
│
└── runs/
    └── detect/
        ├── train/          # Training outputs (weights, plots, csv logs)
        │   └── weights/
        │       ├── best.pt # Best weights (to be used for deployment)
        │       └── last.pt # Last epoch weights
        │
        └── predict/        # Visualization of predictions on the test split
```
