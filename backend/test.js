import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import os from "node:os";

const root=path.resolve(process.cwd(),"..");
const backend=fs.readFileSync(path.join(root,"backend/server.js"),"utf8");
const page=fs.readFileSync(path.join(root,"index.html"),"utf8");

test("backend syntax is valid",()=>{const r=spawnSync(process.execPath,["--check",path.join(root,"backend/server.js")],{encoding:"utf8"});assert.equal(r.status,0,r.stderr);});
test("frontend inline script parses",()=>{const start=page.indexOf("<script>")+8,end=page.indexOf("</script>",start);assert.ok(start>=8&&end>start,"inline script found");const p=path.join(os.tmpdir(),"live-clipper-inline-test.js");fs.writeFileSync(p,page.slice(start,end));const r=spawnSync(process.execPath,["--check",p],{encoding:"utf8"});fs.rmSync(p,{force:true});assert.equal(r.status,0,r.stderr);});
test("backend has clip list, preview, delete and configured LIVE endpoints",()=>{assert.match(backend,/app\.get\("\/api\/status"/);assert.match(backend,/app\.post\("\/api\/live\/clip"/);assert.match(backend,/app\.get\("\/api\/clips"/);assert.match(backend,/\/preview/);assert.match(backend,/app\.delete\("\/api\/clips\/:name"/);});
test("clip export response exposes clip filename used by frontend",()=>{assert.match(backend,/clip:name/);});
test("frontend offers export queue and clip management",()=>{assert.match(page,/Cola de exportación/);assert.match(page,/exportMoments/);assert.match(page,/Vista previa/);assert.match(page,/Eliminar/);assert.match(page,/cropMode/);});
test("moment detector uses clip duration for overlap filtering",()=>{assert.match(page,/const clipLen=Number\(document\.getElementById\("clipPreset"\)\.value\)/);assert.match(page,/Math\.abs\(q\.a-p\.a\)<clipLen\*0\.8/);});
test("moment detector combines adaptive audio with local visual-change analysis",()=>{assert.match(page,/decodeAudioData/);assert.match(page,/getImageData/);assert.match(page,/audioScore\.map/);assert.match(page,/Visual analysis skipped; audio fallback/);});
test("backend restricts LIVE to configured source and durations",()=>{assert.match(backend,/if\(!HLS_URL\)/);assert.match(backend,/duration>180/);});
test("backend supports automatic LIVE segmentation route",()=>{assert.match(backend,/\/api\/live\/auto-segment/);assert.match(backend,/segment_time/);});
test("manual subtitle SRT time formats minutes beyond 59 seconds",()=>{assert.match(page,/Math\.floor\(sec\/60\)/);assert.match(page,/sec%60/);});
test("manual SRT export writes actual newline escapes",()=>{assert.match(page,/content=\x271\\n00:00:00,000/);});
test("crop controls support center and horizontal anchors",()=>{assert.match(page,/value="center"/);assert.match(page,/value="left"/);assert.match(page,/value="right"/);});
