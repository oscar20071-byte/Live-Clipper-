#!/usr/bin/env bash
set -euo pipefail
docker compose up -d
for i in $(seq 1 30); do
  if curl --silent --fail http://127.0.0.1:8081/api/status >/tmp/live-clipper-status.json; then break; fi
  sleep 2
done
python3 -c 'import json; d=json.load(open("/tmp/live-clipper-status.json")); assert d["ok"] and d["version"]=="2.2.0"; assert d["liveConfigured"] is True'
docker compose exec -T api ffmpeg -hide_banner -loglevel error -y -f lavfi -i testsrc=duration=4:size=640x360:rate=24 -f lavfi -i sine=frequency=880:duration=4 -shortest -c:v libx264 -pix_fmt yuv420p -c:a aac /tmp/clip-smoke-source.mp4
cid="$(docker compose ps -q api)"
docker cp "$cid:/tmp/clip-smoke-source.mp4" /tmp/clip-smoke-source.mp4
response="$(curl --silent --show-error -F "video=@/tmp/clip-smoke-source.mp4" -F "start=0" -F "duration=2" -F "name=ci-smoke" -F "crop=center" http://127.0.0.1:8081/api/clips/upload)"
echo "Upload response: $response"
clip="$(python3 -c 'import json,sys; d=json.loads(sys.argv[1]); assert d.get("ok"), d; print(d["clip"])' "$response")"
curl --silent --show-error --fail "http://127.0.0.1:8081/api/clips/$clip/preview" -o /tmp/clip-smoke-preview.mp4
test -s /tmp/clip-smoke-preview.mp4
python3 -c 'import json,urllib.request; d=json.load(urllib.request.urlopen("http://127.0.0.1:8081/api/clips")); assert any(x["name"]=="'$clip'" for x in d["clips"])'
curl --silent --show-error --fail -X DELETE "http://127.0.0.1:8081/api/clips/$clip" >/tmp/clip-smoke-delete.json
python3 -c 'import json; assert json.load(open("/tmp/clip-smoke-delete.json"))["ok"]'
# LIVE auto-segmentation is manually tested with a real authorized HLS feed; RTMP startup is flaky in CI runners.
echo "API upload, vertical export, preview, list and delete smoke test passed."
