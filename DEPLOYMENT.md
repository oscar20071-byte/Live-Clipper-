# Backend LIVE (self-hosted / VPS)

This repo now contains a Docker backend and RTMP/HLS ingest for a stream you control or are explicitly authorized to process. GitHub Pages alone cannot run this service; deploy it on a computer/VPS with Docker and network ports.

## Start
1. Install Docker Engine + Compose on your host.
2. Copy `.env.example` to `.env`; set a strong API_KEY.
3. Run `docker compose up -d --build`.
4. API status: `http://HOST:8081/api/status`; HLS status: `http://HOST:8082/health`.
5. Configure OBS (or your own encoder): Server `rtmp://HOST:1935/live`; stream key `live`. Do not share your stream key; secure the host firewall and preferably restrict ingest to your own IP.
6. Send your authorized stream. HLS playlist should appear at `http://HOST:8082/hls/live.m3u8`.

## Endpoints
- `GET /api/status`
- `POST /api/live/clip` JSON `{"start":0,"duration":30}` (clip HLS input; vertical output)
- `POST /api/clips/upload` multipart `video`, optional `start`, `duration`, `name` (vertical clip)
- `GET /api/clips/:name` download clip
- `POST /api/clips/:name/subtitles` optional Whisper.cpp transcription to SRT

If API_KEY is configured, send `X-API-Key` header to protected endpoints.

## Automatic subtitles
Install whisper.cpp in the API container/host and configure WHISPER_BIN and WHISPER_MODEL paths. This deployment does not bundle model weights; transcription is optional and model files are large. A production deployment should use HTTPS, authentication, rate limits, storage quotas, and a private ingest key; never expose an unauthenticated public RTMP endpoint.

## Important constraints
- This supports RTMP ingest from your own encoder/source; it does not fetch arbitrary livestream URLs.
- Use content you own or have permission to clip. This avoids bypassing platform restrictions and protects creators' rights.
- Public GitHub Pages frontend and the self-hosted backend are separate. Connect the frontend to the deployed API URL only after deployment; don't embed server secrets in a public website.
