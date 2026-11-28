# Deploy the LIVE processing backend

This backend is for your own stream or a source you are authorized to broadcast/edit. GitHub Pages cannot run backend processing; use a computer/VPS with Docker. No paid API is required for this code, but a server must stay running to process a LIVE.

## Install
1. Install Docker Engine and Docker Compose on your host.
2. Copy `.env.example` to `.env`. Set a long random `API_KEY` and set `ALLOWED_ORIGIN` to your GitHub Pages origin (example `https://oscar20071-byte.github.io`). Keep the API private.
3. Start: `docker compose up -d --build`. First build compiles Whisper.cpp and downloads its tiny multilingual model; expect a large build and download.
4. Check API: `http://HOST:8081/api/status`; HLS health: `http://HOST:8082/health`.
5. In OBS, configure Server `rtmp://HOST:1935/live`, stream key `live`. Protect the server/firewall and allow ingest only from your own encoder/IP where possible. Never publish your RTMP endpoint/key.
6. Stream to your server. HLS playlist should be `http://HOST:8082/hls/live.m3u8`.
7. In the GitHub Pages app, connect using the API URL. For the Pages site (HTTPS), API must also be reachable over HTTPS; put a TLS reverse proxy in front of the API and configure the HTTPS API URL. Do not use plain HTTP from the public website (browser mixed-content block).

## API endpoints
- `GET /api/status`
- `GET /api/clips` (auth required; list clip library)
- `POST /api/live/clip` JSON `{"start":0,"duration":30}` (HLS input and vertical crop, 1–180 sec)
- `POST /api/clips/upload` multipart fields `video`, optional `start`, `duration`, `name` (vertical output)
- `GET /api/clips/:name` download (auth required)
- `POST /api/clips/:name/subtitles` auto Whisper.cpp transcription to SRT (auth required)

Protected endpoints require `X-API-Key` header. The frontend offers an API-key input; it is not stored. Use HTTPS.

## Automatic subtitles
The backend image builds Whisper.cpp and downloads the multilingual tiny model, then extracts 16kHz mono WAV and transcribes it to SRT. This is approximate; verify names and timing. First build can take several minutes and requires internet access.

## Important
- It accepts RTMP ingest from an encoder you control; it does not extract arbitrary third-party livestream links.
- Only process content you own or have permission to reuse.
- This sample is not production hardened: use TLS, firewall restrictions, strong authentication, rate limiting, disk quotas, monitoring and backups before exposing it publicly.
- GitHub Pages and backend are separate services; the backend is not deployed automatically by a GitHub commit.
