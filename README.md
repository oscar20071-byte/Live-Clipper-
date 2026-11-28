# Live Clipper

Clip maker web app + optional self-hosted LIVE processing stack.

## Web frontend (GitHub Pages)
- Import local video, preview, trim clips.
- Audio peak-based moment suggestions (heuristic only).
- Download local WebM clips.
- Optional manual subtitle text export as SRT.
- Connect to backend (if you deploy one) for vertical 9:16 server exports and LIVE clipping from your own RTMP/HLS feed.

## Backend / LIVE
This repo includes Docker Compose, RTMP/HLS ingest, API, vertical clip export and optional Whisper.cpp SRT transcription.

See **[DEPLOYMENT.md](DEPLOYMENT.md)** for setup instructions. GitHub Pages itself does not run the backend; you need a server/PC running Docker and an HTTPS endpoint if connecting from the Pages website.

## Limitations
- Does not extract/capture arbitrary third-party livestream URLs.
- RTMP ingest is for a stream you control/are authorized to broadcast and clip.
- Auto transcription requires separately installing/configuring Whisper.cpp and a model.
- Moment detector is audio-volume based, not semantic AI.
- Server clip output is 9:16 crop, not subject-aware reframing.

Only use videos and streams you own or are allowed to edit.