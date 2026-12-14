# GemsGuard AI · Jewellery inspection with YOLOv8

GemsGuard AI helps quality-control teams find potential missing stones in jewellery photographs, videos and live camera feeds. Inspectors can review highlighted settings, save evidence and generate PDF reports on a local Windows workstation.

[Run the app](#run-the-app) · [First-time setup](#first-time-setup) · [Model results](#model-results) · [Training and evaluation](#training-and-evaluation)

![GemsGuard AI homepage with Start Inspection and Explore Product buttons beside a diamond ring with an empty setting highlighted in red](docs/images/gemsguard-web-app.png)

*The running web app’s homepage. The red box on the ring is an illustrative example. See [model results](#model-results) for measured performance.*

## Inspect a piece

| Mode | Try it with | What to review |
| --- | --- | --- |
| **Image** | A jewellery photo from [test/images](test/images) | Choose a confidence threshold, select **Detect Missing Stone** and compare each highlighted area with the piece. |
| **Video** | The [sample inspection video](sample_jewellery_demo.mp4) | Select **Process Video** and review flagged frames in the defect gallery. |
| **Live camera** | A laptop webcam, USB camera or smartphone through Iriun Webcam | Select **Start Camera**, then **Start Detection**. Adjust confidence as you inspect and capture snapshots for review. |

**Inspectors** can revisit their own inspections and download reports. **Admins** can review all inspections, verify defects, manage accounts, check audit logs and configure automatic capture.

> [!IMPORTANT]
> Keep a manual inspection step. At 25% confidence, the saved model missed 113 of 155 labelled missing stones on the test set. A clear screen does not establish that every stone is present.

## Run the app

On a configured Windows workstation, run this command in PowerShell from the repository root.

```powershell
.\GemsGuard.cmd
```

Open **[GemsGuard AI at 127.0.0.1:8090](http://127.0.0.1:8090/)** and select **Get Started**. Spring Boot serves the React interface and API at the same address.

| Command | When to use it |
| --- | --- |
| `.\GemsGuard.cmd` | Build the frontend and backend, then start the app. |
| `.\GemsGuard.cmd -SkipBuild` | Reuse a successful build when the source has not changed. |
| `.\Stop-GemsGuard.cmd` | Stop local services after inspections finish. |

## First-time setup

The repository includes the React frontend, Spring Boot backend, Python inference service and labelled dataset. **The trained weights are excluded from Git.** You need a trusted jewellery checkpoint or a new training run before starting the integrated app.

1. **Install prerequisites.** Use Git for Windows, 64-bit Python 3.12 with pip and venv, and MySQL Server 8.0. Check the expected installation paths in [tools-local.ps1](tools-local.ps1).
2. **Prepare the environment.** Run the setup script from the project root. It installs the application dependencies, sets up JDK 21, Maven and Node.js, updates your user PATH and JAVA_HOME, and initializes a dedicated local MySQL database.

   ```powershell
   powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\setup-local.ps1
   ```

3. **Supply the model.** Place a trusted single-class missing-gem checkpoint at `runs/detect/train/weights/best.pt`, or follow [training and evaluation](#training-and-evaluation) below. The generic `yolov8n.pt` file is only the starting point for training.
4. **Build and create the first admin.** Reopen PowerShell in the project root. The following command builds the application and prompts for the initial admin credentials.

   ```powershell
   powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\start-local.ps1 -Bootstrap
   ```

5. Open [Admin sign in](http://127.0.0.1:8090/login/admin), then **Manage inspectors**. Inspectors can also register through **Get Started** when public registration is enabled.

See the [Windows operations guide](server/README.md) for camera setup, local storage, account management, API documentation and troubleshooting. Keep the app on a trusted local workstation.

## Model results

The December 2026 run trained YOLOv8n on **537 images** at 640 × 640 pixels with a batch size of four. Training stopped after 87 epochs. Epoch 67 had the highest validation mAP@50–95 and supplied the checkpoint evaluated below.

| Dataset | Images | Labelled defects | Precision | Recall | mAP@50 | mAP@50–95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Validation | 34 | 37 | 93.91% | 62.16% | 74.33% | 46.87% |
| Test | 100 | 155 | 49.12% | 23.23% | 28.12% | 13.13% |

The evaluator selects a confidence threshold for each split using its F1 curve. In a separate test at **25% confidence** and **0.50 IoU**, the prediction script counted 42 correct detections, 76 false alarms and 113 misses. The web app starts at 50% confidence unless an admin changes the default.

<details>
<summary>View training losses and validation scores across all 87 epochs</summary>

![YOLOv8n training losses and validation precision, recall and average precision by epoch](docs/images/training-results.png)

</details>

<details>
<summary>View the test precision–recall curve</summary>

![Precision versus recall for missing stones on the 100-image test split](docs/images/test-precision-recall.png)

</details>

The validation set is small, and similar product photographs appear across splits. Check performance on unfamiliar designs before using the detector in production. See the [full evaluation report](MODEL_EVALUATION.md), [dataset audit](dataset_validation_report.md) and [training run notes](RECOVERY.md).

## Training and evaluation

The dataset contains 671 images and 1,045 labelled boxes for one class, `missing gem`. For a new training run, place the [Ultralytics YOLOv8n base weights](https://github.com/ultralytics/assets/releases/download/v8.3.0/yolov8n.pt) in the repository root as `yolov8n.pt`. After environment setup, run the following commands.

```powershell
$py = ".\venv\Scripts\python.exe"
& $py validate_dataset.py
& $py train.py --batch 4
```

Training evaluates the best checkpoint on both validation and test data. Later runs use numbered folders such as `train2`. Check the printed checkpoint path before comparing results. To evaluate the default checkpoint again without retraining, run `& $py evaluate.py`. Add `--weights runs/detect/train2/weights/best.pt` to select a later run.

### Standalone Python tools

These commands use the Python environment directly. They are independent of the web app and its inspection history.

```powershell
$py = ".\venv\Scripts\python.exe"
& $py predict_single.py
& $py predict.py
& $py live_preview.py sample_jewellery_demo.mp4 --headless
& $py live_preview.py 0 --headless --frames 10
```

Image predictions are saved under `runs/detect/`. Omit `--headless` to open the live preview and press **Q** to quit. The older Python-only web preview remains available through `run_web_app.bat` on port 8080.

## Project structure

| Component | Responsibility |
| --- | --- |
| [frontend/](frontend/) | React and TypeScript interface for inspections, history, dashboards and reports |
| [server/](server/) | Spring Boot API, authentication, MySQL records and PDF generation |
| [inference.py](inference.py) and [pipeline.py](pipeline.py) | FastAPI inference service, checkpoint validation and YOLOv8 detection |
| [train.py](train.py) and [evaluate.py](evaluate.py) | Model training, validation and testing |
| [data.yaml](data.yaml) | Dataset configuration for [training](train/), [validation](valid/) and [testing](test/) |
