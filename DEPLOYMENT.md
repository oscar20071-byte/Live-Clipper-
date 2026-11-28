# Live Clipper backend — deployment (free self-host)

GitHub Pages hosts only the static frontend. The API and FFmpeg need a running computer/server. This stack supports OBS RTMP ingest into your own nginx-rtmp service and configured HLS clipping. Use only streams you own or have permission to clip. It does not extract protected third-party platform streams or bypass DRM.

## Run with Docker Compose
1. Install Docker Desktop or Docker Engine + Compose on your host.
2. Clone/download this repo.
3. Create a `.env` file at repo root with:
   ```env
   API_KEY=replace-with-a-long-random-secret
   ALLOWED_ORIGIN=https://oscar20071-byte.github.io
   ```
   For a private local-only test, `ALLOWED_ORIGIN=*` may be used. Do not expose the API publicly without HTTPS, a strong key and firewall rules.
4. Run `docker compose up -d --build`. First build installs FFmpeg and Node packages.
5. API status: `http://localhost:8081/api/status`. Stream health: `http://localhost:8082/health`.
6. OBS custom stream: Server `rtmp://YOUR-HOST:1935/live`, stream key `live`. Do not share this endpoint publicly.
7. The HLS feed is configured internally as `http://stream:8080/hls/live.m3u8`. When the stream is active, the website's LIVE capture button is enabled after connecting to API.

## Connect frontend
In Live Clipper, enter the API URL. GitHub Pages is HTTPS, so a public remote backend must also be HTTPS (otherwise the browser blocks mixed content). By default, Docker Compose binds API, RTMP and HLS ports to localhost only. For remote access, change the port bindings to your server interface, put a TLS reverse proxy in front of the API, configure the origin to the Pages origin, and firewall the RTMP/API ports appropriately. Local PC test: use `http://localhost:8081` from the same PC.

## Endpoints
- `GET /api/status` — status and whether LIVE input is configured.
- `GET /api/live/check` — verifies configured HLS connectivity using ffprobe and returns detected stream types.
- `GET /api/clips` — saved clips list (auth if API_KEY set).
- `POST /api/clips/upload` — multipart video, start, duration, name, crop (center/left/right).
- `POST /api/live/clip` — captures one clip from a configured HLS feed (1–180 sec), crop (center/left/right).
- `POST /api/live/auto-segment` — captures a configured authorized HLS feed for 15–180 sec and creates fixed segments (10–60 sec) in MP4 vertical. This is automatic cutting, not AI highlight recognition.
- `GET /api/clips/:name` — download.
- `GET /api/clips/:name/preview` — preview stream.
- `DELETE /api/clips/:name` — delete clip.
- `GET /api/health` — health check.

All protected routes use `X-API-Key`. Clips are stored in the persistent Docker volume `clips`.

## Limitations and safety
- LIVE processing is configured for an RTMP stream you control/are authorized to send; the frontend paste-link box was intentionally removed because arbitrary platform links are not supported.
- No semantic AI transcript or highlight recognition. The browser combines audio loudness and visual scene-change heuristics; LIVE auto segmentation cuts fixed-duration segments.
- Crop framing supports center/left/right anchors, not face/person tracking.
- You need a host that stays on and enough disk space. GitHub Pages does not run FFmpeg or backend processes.
- Protect API/RTMP with TLS, firewall and strong keys before remote exposure.
