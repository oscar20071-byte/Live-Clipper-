# Live Clipper — Windows local backend (free)

1. Install Node.js and FFmpeg; add FFmpeg's `bin` folder to PATH.
2. Download/clone the repo and enter `backend`.
3. Run `start-backend-windows.bat`. It installs npm dependencies on first run and launches API on `http://localhost:8080`.
4. Keep the terminal open while exporting.
5. In the web app, API URL is `http://localhost:8080`. If connecting from GitHub Pages, browser security/mixed content can block plain HTTP; local testing may require serving frontend locally.

## Windows local mode supports
- MP4 vertical export, crop center/top/bottom.
- Clip library list, preview/download/delete.
- Upload clips and batch export.
- API status and health.

## LIVE limitation
The Windows launcher does not install an RTMP/HLS receiver. LIVE clipping requires the Docker Compose stack in the repository root and an authorized OBS/RTMP feed. It cannot capture arbitrary platform live URLs or bypass DRM.

The detector runs in-browser and uses loudness heuristics. Review clips manually before posting.
