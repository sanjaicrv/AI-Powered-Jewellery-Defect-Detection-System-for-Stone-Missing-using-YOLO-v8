# GemsGuard AI on Windows

Spring serves the existing React app and the local API from [127.0.0.1:8090](http://127.0.0.1:8090/). Use this address for inspection. The standalone Vite preview on port 3000 and the older web_app.py are separate applications.

## First use

1. Open the YOLOv8 repository folder in Explorer. If the app is already running, finish any current inspections.
2. Double-click **Create-Admin.cmd** once. It restarts Spring and prompts locally for the initial email and a password of 10–72 printable ASCII characters. Use an unused email and a long unique password. The password prompt is hidden. Existing admins are never replaced. This shortcut needs the first successful build described below.
3. Open [Get Started](http://127.0.0.1:8090/get-started). Choose [Admin sign in](http://127.0.0.1:8090/login/admin) and select **Manage inspectors** to create or update accounts. Inspectors use [Inspector sign in](http://127.0.0.1:8090/login/inspector) or **Create an inspector account** when public registration is enabled. The general **Sign In** link also accepts both account types. Spring checks the stored account role on every request.
4. Use **Image Detection** with a local JPEG from test/images. Check the overlay and History. For video, select an MP4, wait for completion and open the defect gallery. For Live, allow camera access in the browser, select **Start Camera**, then **Capture Snapshot** if needed. End the session before generating a report.
5. In History open a row to see the pixel coordinates, confidence and stored evidence. Admins can verify defects and permanently delete a record and its evidence. Reports makes a new PDF each time. Existing copies are linked in History and Reports.

For later launches use **GemsGuard.cmd**. This builds React and Spring before starting. To reuse the last build run `GemsGuard.cmd -SkipBuild`. Use **Stop-GemsGuard.cmd** to stop these local processes. Stop after pending jobs finish. On startup unfinished inspections are marked FAILED. The original Windows MySQL80 service is independent.

## Inspector and Admin access

Both entry points use the role stored in MySQL. Choosing Admin with Inspector credentials is refused. Public registration always creates an Inspector. Only the local first-run procedure can create the first Admin.

| Function | Inspector | Admin |
| --- | --- | --- |
| Image detection | Yes | Yes |
| Video detection | Yes | Yes |
| Live-camera detection | Yes | Yes |
| Save defect images | Yes | Yes |
| View own history | Yes | Yes |
| View all inspection records | No | Yes |
| View dashboard | Own inspections | All inspections |
| Generate inspection reports | Own inspections | All inspections |
| Verify detected defects | No | Yes |
| Delete inspection records | No | Yes |
| Manage inspector accounts | No | Yes |
| View system and audit logs | No | Yes |
| Configure model settings | No | Yes |

In **History**, Admins can switch between **All inspections** and **My inspections**. The selection applies to the table, totals and exports. **Export All** includes every record in the selected scope, across pages and independent of the search filters. Use the Excel icon in a row to export just that inspection. Open a completed inspection with a defect to verify it. Spring restricts Inspector queries, evidence downloads and PDF access to the signed-in owner.

In **Settings**, **System logs** shows up to 200 events since Spring started, including service startup, recovery, changes in observed AI availability and inspection outcomes. Select **Refresh** for new events. The separate **Audit log** shows the latest 500 account activities from MySQL. Detailed diagnostic logs rotate on disk.

## Confidence and camera controls

Each detection page starts at 50% unless an Admin sets another default. The slider changes only your inspection. Choose 1–100% in whole percentage points. Scores at the cutoff are included. For an image, adjust the slider and click **Detect Missing Stone** again. Each run creates its own record. Spring caches up to eight recent inputs in memory for ten minutes, accessible only to the owner. After expiry the page resends the selected image automatically. For video, choose the threshold before **Process Video**.

On **Live**, use **Start Camera** to grant permission and preview. Select a Windows camera by name, or connect a USB webcam and choose **Refresh cameras**. **Start Detection** begins an inspection. The slider updates the next frame. Current defects refer to the displayed frame. Session totals retain earlier unique detections. **Stop Detection** leaves the preview open. **Stop Camera** releases the device. Switching sources ends detection and opens a fresh preview.

For a phone, install the [Iriun Windows software and phone app](https://iriun.com/). Run both on the same Wi-Fi network or use a USB connection supported by the phone app. Confirm video appears in Iriun first, then refresh the browser's device list. If the virtual camera is absent, restart the browser and check Windows camera privacy settings and site permissions. Close competing video apps if the device is busy.

## Restore or rebuild

Keep both working trees with their local changes. The original GitHub frontend by itself does not include this integration. The layout is:

    Final year project/
      AI-Powered-.../
        frontend/               separate Git repository with React and local.test.tsx
        runs/detect/train/weights/best.pt
        pipeline.py             checkpoint and class validation
        inference.py            FastAPI, PyTorch, PyAV
        server/                 Maven project and Flyway migrations
        venv/                   existing Python environment
        *.ps1, *.cmd            startup, setup and shutdown
        smoke_local.py          isolated integration checks

Use Windows PowerShell in the YOLOv8 root as the same Windows user that owns the data. These commands use process-only execution policy. They leave the machine policy unchanged.

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\setup-local.ps1
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\start-local.ps1 -Bootstrap

On this laptop Python 3.12.10, Git, the CUDA environment, MySQL 8.0.46 and MySQL Workbench 8.0 were already installed. For a replacement Windows installation, install Git for Windows and Python 3.12 for the current user with pip and venv enabled, then use MySQL Installer Community to install Server 8.0 and Workbench 8.0 under Program Files. Approve the installer UAC prompt if requested. The scripts expect Python under %LOCALAPPDATA%\Programs\Python\Python312 and the MySQL executables under C:\Program Files\MySQL\MySQL Server 8.0\bin. Edit tools-local.ps1 for alternate locations. Supply the original checkpoint separately because runs/ is ignored by Git. Only load trusted weights.

Setup uses checksum-verified portable Temurin JDK 21, Maven 3.9.11 and Node 24.14.0, updates the current user's PATH and JAVA_HOME, and installs the API packages from requirements-api.txt. Fresh Python environments use requirements.txt and PyTorch 2.6.0 with TorchVision 0.21.0 from the CUDA 12.4 wheel index. Reopen terminals after setup.

For a clean frontend dependency reinstall, run `npm.cmd --prefix .\frontend ci --ignore-scripts` while the app is stopped. The launchers look for `frontend/package.json` inside this repository first, then beside it for older checkouts. Spring serves the chosen frontend's `dist` directory. Build the root frontend package. The nested template is inactive.

## Local configuration and data

- tools-local.ps1 sets GG_FRONT, GG_DATA and GG_DB_PORT. The dedicated MySQL instance uses the existing server binaries with its own directory, schema gemsguard, account guard and loopback port 33317. It never needs the existing server's password.
- The default data directory is %LOCALAPPDATA%\GemsGuardAI\local. Keep it private. Windows DPAPI encrypts the generated MySQL, signing and inference keys in *.dpapi. These files are tied to the Windows account. Never share them or commit data, logs or credentials. Plan a separate authenticated backup before reinstalling Windows. A copy of DPAPI files alone does not restore access on a new Windows profile.
- Set GG_STORAGE to an absolute local folder before startup to change the evidence root. To relocate existing evidence, copy the complete storage tree while stopped. Keep the same root on future launches. Relative file paths are stored in inspection_files. Spring stores original defect evidence, JPEG annotations, manual snapshots and PDFs. Spring multipart request files are temporary. Video processing reads the upload into memory before returning 202. FastAPI decodes in memory.
- Spring logs rotate at 10 MB with a 14-day history and 150 MB total cap in local\logs. Check spring.out, spring.err and engine.log for startup issues. These redirected console files are replaced on launch. MySQL logs are in local\mysql.
- Active settings are in MySQL. Admins can change confidence (0.01–1), resolution (320–1280 in steps of 32), live automatic capture and public registration. Defaults are 0.50 and 640. Migration V3 updates the previous 0.25 default and backfills thresholds on existing detections. Live inspections store the last threshold, individual detections store the threshold at capture, and changes appear in the audit log. CUDA is preferred with CPU fallback. The displayed version includes the checkpoint SHA-256 prefix.
- Same-origin loopback HTTP only. Use a trusted local workstation. Do not publish these ports on the LAN. The application uses BCrypt, a signed eight-hour JWT in an HttpOnly SameSite=Strict cookie, and database account checks. Logout invalidates all sessions for the user. Admin changes invalidate the affected inspector's sessions.

## API and processing

Open [Swagger UI](http://127.0.0.1:8090/swagger-ui/index.html) or the [OpenAPI document](http://127.0.0.1:8090/v3/api-docs). Sign in at the same host before using protected operations. Non-browser mutating requests without Origin need the X-Client header set to guard and an authenticated cookie for protected calls.

| Endpoint | Use |
| --- | --- |
| GET /api/access | Public registration availability |
| POST /api/login, /api/login/admin, /api/register, /api/logout | Account sign-in, admin-only sign-in, inspector registration and logout |
| GET or PUT /api/me | View profile or edit display name |
| GET /api/health, /api/settings | Engine status and active settings |
| POST /api/image, /api/video | Multipart field file and optional integer threshold from 1 to 100. The image endpoint accepts manual=true for intentional capture |
| POST /api/image/{id}/rerun?threshold=90 | Reprocess the owner's cached input. Returns 410 if expired |
| GET /api/inspections/{id} | Poll video status and retrieve detection and evidence metadata |
| GET /api/inspections, /api/records, /api/analytics | Own history or all records for admins |
| POST /api/inspections/{id}/report, GET /api/files/{id} | Generate and retrieve authorized evidence and PDFs |
| /api/admin/users, /api/admin/users/{id}, /api/admin/audit | Account management and recent events |
| GET /api/admin/system-logs | Admin-only service events with time, level, component and message |
| PUT /api/admin/settings, PUT /api/admin/verify/{id}, DELETE /api/admin/inspections/{id} | Admin operations |

The browser uses ws://127.0.0.1:8090/api/live with the session cookie and matching Origin. Send one binary message at a time. Send flag 2 for inference or 3 for manual capture, then one unsigned threshold byte (1–100), then JPEG bytes. Legacy flags 0 and 1 omit the threshold byte. A JSON response includes inspection and frame. Close normally with code 1000 to complete. An abnormal exit or no processed frames produces FAILED. FastAPI listens on loopback port 8091 with a separate internal key. It returns pixel boxes and base64 JPEGs. It has no inspection database or storage responsibilities.

Images are limited to 12 MiB and 16 megapixels. Videos are limited to 100 MiB, around 8.3 megapixels per frame and 54,001 decoded frames. MP4, MOV, AVI and WebM decoding depends on codecs. One video runs at a time, sampled near four frames per second. Live uses one outstanding prediction and a 4 MiB message limit. Video and live match boxes by overlap across an eight-sample window. Motion, occlusion or similar positions can cause double counts or missed defects. Each new jewellery piece should start a fresh inspection. A clean result means no missing stone was found in the analyzed frames. It does not certify product quality.

## Verification

With the normal app stopped, use these commands from the repository root:

    .\GemsGuard.cmd -TestRun
    .\Stop-GemsGuard.cmd -TestRun
    .\Stop-GemsGuard.cmd

The first command builds both apps and runs smoke_local.py and the frontend Vitest test. The second stops test Spring and test MySQL. The third stops the shared inference process. Tests use throwaway credentials and a new database under %LOCALAPPDATA%\GemsGuardAI\test-* on port 33318. Test directories are retained to avoid deleting databases. Tests consume disk space on each run.

Verified on this machine on 13 December 2026:

- React and Maven production builds, Flyway migrations, engine startup on GTX 1650, Swagger UI and JSON. A separate FastAPI process with CUDA hidden loaded the checkpoint and ran inference on CPU.
- Inspector registration, authenticated admin login, private records and files, restricted actions, account creation and deactivation, profile editing, settings, verification, deletion, logout and auditing. Both roles completed image, video, live replay, evidence capture and PDF generation. Direct Inspector requests for user management, configuration changes, verification, deletion and both log APIs were denied. The second Inspector had no access to the first Inspector's records, images, PDFs or dashboard totals.
- Real test image detection, blank input without detections, malformed input, engine outage, PDF retrieval, sampled MP4 processing, repeated frames, manual capture and authenticated WebSocket replay. Unauthenticated WebSocket upgrade was rejected.
- MySQL records persisted after a server restart. React DOM integration followed Get Started, registered an inspector, confirmed that admin sign-in rejects inspector credentials, signed in through both entry points with matching accounts and opened inspector management, system logs and the audit log as an admin. It also ran real image and video requests, checked the Admin history switch and opened the dashboard, history, reports, live and settings routes.
- The export tests parsed the generated Excel workbooks and compared inspection IDs against the individual record, Inspector history, Admin personal history and all-records view. Empty CSV and Excel exports contained only column headers.

- Tested image re-inference at 1%, 25%, 50%, 89%, 90% and 100%, rejection of invalid thresholds, owner-only access to cached images, threshold and score persistence, video thresholds and changes within one live WebSocket session. React checks exercised the sliders, image rerun without a second upload, video submission and camera controls.

Physical webcam access, camera switching, Iriun, real browser visual rendering and a GPU failure during an active session were not exercised. React tests use jsdom with Node HTTP and multipart support. The landing page includes labeled illustrations. Unused original prototype components and the nested template remain outside the active routes. No model retraining was performed.
