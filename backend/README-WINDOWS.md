# Live Clipper — Windows local backend (free)

1. Install Node.js and FFmpeg; add FFmpeg's `bin` folder to PATH.
2. Download/clone the repo and enter `backend`.
3. Run `start-backend-windows.bat`. It installs npm dependencies on first run and launches API on `http://localhost:8080`.
4. Keep the terminal open while exporting.
5. In the web app, API URL is `http://localhost:8080`. If connecting from GitHub Pages, browser security/mixed content can block plain HTTP; local testing may require serving frontend locally.

## Windows local mode supports
- MP4 vertical export, crop center/left/right.
- Clip library list, preview/download/delete.
- Upload clips and batch export.
- API status and health.

## LIVE on Windows

After connecting the API in the app, use **Probar LIVE** to check that the configured HLS playlist is reachable and has readable streams. If the test fails, the backend must be restarted with a valid direct HLS playlist URL.
The Windows launcher asks for an optional direct HLS playlist URL (HTTP/HTTPS) that you own or are authorized to clip. The web UI offers one-shot capture and automatic fixed-length segmentation into 15/30/45-second clips, for a capture window of 15–180 seconds. Blank HLS disables LIVE. It cannot extract platform page URLs or bypass DRM. RTMP ingest from OBS is available through Docker Compose.

The browser detector combines audio loudness scores and sampled visual scene changes. This is a local heuristic, not semantic AI. Review clips manually before posting.
