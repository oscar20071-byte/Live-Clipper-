# Live Clipper

Free static web app plus optional self-hosted FFmpeg backend.

## Features
- Local video preview and manual clip editing.
- Adaptive audio + visual scene-change moment scores (local heuristic, not semantic AI).
- Export WebM locally or MP4 vertical 9:16 with backend.
- Batch export queue with per-item status/progress and automatic retries.
- Configurable suggestion duration (15/25/40/60 sec).
- Server clip preview, download and delete.
- Crop anchor: center/left/right.
- LIVE source check button and optional clip capture/auto-segmentation (15/30/45 sec) from authorized configured RTMP→HLS or direct HLS sources.

## Web app
GitHub Pages: https://oscar20071-byte.github.io/Live-Clipper-/

## Backend
GitHub Pages itself does not run backend services. Windows supports local export and optional direct authorized HLS LIVE clipping (paste the compatible playlist when starting the backend). RTMP ingest from OBS uses the included Docker Compose stack; see [DEPLOYMENT.md](DEPLOYMENT.md).

## Constraints
No arbitrary protected stream extraction, DRM bypass or access-control bypass. No semantic AI understanding, face tracking, automatic speech transcription or AI captions. Auto LIVE segmentation cuts fixed-length segments and does not identify viral content. Use only content you own or have permission to clip.
