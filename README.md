# Live Clipper

Free static web app plus optional self-hosted FFmpeg backend.

## Features
- Local video preview and manual clip editing.
- Audio peak-based moment suggestions (heuristic, not AI understanding).
- Export WebM locally or MP4 vertical 9:16 with backend.
- Batch export queue with per-item status/progress.
- Configurable suggestion duration (15/25/40/60 sec).
- Server clip preview, download and delete.
- Crop anchor: center/top/bottom.
- Optional LIVE capture from a configured RTMP→HLS source you control.

## Web app
GitHub Pages: https://oscar20071-byte.github.io/Live-Clipper-/

## Backend
GitHub Pages itself does not run backend services. Windows supports local export and optional direct authorized HLS LIVE clipping (paste the compatible playlist when starting the backend). RTMP ingest from OBS uses the included Docker Compose stack; see [DEPLOYMENT.md](DEPLOYMENT.md).

## Constraints
No arbitrary protected stream extraction, DRM bypass or access-control bypass. No semantic AI moment detector, face tracking or AI captions. Use only content you own or have permission to clip.
