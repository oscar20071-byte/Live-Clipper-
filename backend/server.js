import express from "express";
import cors from "cors";
import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import crypto from "node:crypto";

const app=express();
const PORT=Number(process.env.PORT||8080);
const API_KEY=process.env.API_KEY||"";
const HLS_URL=process.env.HLS_URL||"http://nginx-rtmp:8080/hls/live.m3u8";
const PUBLIC_ORIGIN=(process.env.ALLOWED_ORIGIN||"*").split(",");
const OUT=process.env.CLIP_DIR||"/data/clips";
const MAX_UPLOAD=Number(process.env.MAX_UPLOAD_MB||800);
fs.mkdirSync(OUT,{recursive:true});
app.use(cors({origin:(origin,cb)=>{if(!origin||PUBLIC_ORIGIN.includes("*")||PUBLIC_ORIGIN.includes(origin))return cb(null,true);cb(new Error("Origin not allowed"));}}));
app.use(express.json({limit:"2mb"}));
function auth(req,res,next){if(!API_KEY)return next();const supplied=req.get("x-api-key")||"";if(!crypto.timingSafeEqual(Buffer.from(supplied.padEnd(API_KEY.length," ")),Buffer.from(API_KEY.padEnd(supplied.length," "))))return res.status(401).json({error:"API key required"});next();}
const upload=multer({dest:os.tmpdir(),limits:{fileSize:MAX_UPLOAD*1024*1024}});
const safeName=s=>String(s||"clip").replace(/[^a-z0-9-_]/gi,"_").slice(0,50);
function run(cmd,args,timeout=300000){return new Promise((resolve,reject)=>{const p=spawn(cmd,args,{stdio:["ignore","pipe","pipe"]});let out="",err="";p.stdout.on("data",d=>out+=d);p.stderr.on("data",d=>err+=d);const timer=setTimeout(()=>{p.kill("SIGKILL");reject(new Error("Process timed out"));},timeout);p.on("error",e=>{clearTimeout(timer);reject(e);});p.on("close",code=>{clearTimeout(timer);code===0?resolve({out,err}):reject(new Error(err.slice(-1800)||cmd+" failed"));});});}
function ffmpeg(args,timeout){return run("ffmpeg",args,timeout);}
function id(){return crypto.randomBytes(7).toString("hex");}
function sendClip(res,filename){res.download(filename, path.basename(filename));}
app.get("/api/status",(req,res)=>res.json({ok:true,version:"2.0.0",liveInput:"RTMP via OBS or authorized encoder",hls: HLS_URL,whisperAvailable:!!process.env.WHISPER_BIN,clipDirectory:OUT}));
app.get("/api/live/playlist",(req,res)=>res.redirect(HLS_URL));
app.post("/api/clips/upload",auth,upload.single("video"),async(req,res)=>{if(!req.file)return res.status(400).json({error:"video file required"});const name=safeName(req.body.name)||"upload",start=Math.max(0,Number(req.body.start||0)),duration=Number(req.body.duration||20);if(!Number.isFinite(duration)||duration<=0||duration>180){fs.unlinkSync(req.file.path);return res.status(400).json({error:"duration must be 1..180 seconds"});}const file=path.join(OUT,name+"-"+id()+".mp4");try{await ffmpeg(["-y","-ss",String(start),"-i",req.file.path,"-t",String(duration),"-vf","scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920","-c:v","libx264","-preset","veryfast","-crf","23","-c:a","aac","-movflags","+faststart",file],600000);res.json({ok:true,clip:path.basename(file),download:"/api/clips/"+path.basename(file)});}catch(e){res.status(500).json({error:"clip export failed",details:e.message});}finally{fs.rmSync(req.file.path,{force:true});}});
app.post("/api/live/clip",auth,async(req,res)=>{const start=Math.max(0,Number(req.body.start||0)),duration=Number(req.body.duration||30);if(!Number.isFinite(start)||!Number.isFinite(duration)||duration<1||duration>180)return res.status(400).json({error:"start and duration invalid; max 180 seconds"});const file=path.join(OUT,"live-"+id()+".mp4");try{await ffmpeg(["-y","-i",HLS_URL,"-ss",String(start),"-t",String(duration),"-vf","scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920","-c:v","libx264","-preset","veryfast","-crf","23","-c:a","aac","-movflags","+faststart",file],600000);res.json({ok:true,clip:path.basename(file),download:"/api/clips/"+path.basename(file)});}catch(e){res.status(503).json({error:"LIVE stream unavailable or clip failed",details:e.message});}});
app.get("/api/clips",auth,(req,res)=>{const items=fs.readdirSync(OUT).filter(n=>n.endsWith(".mp4")).map(name=>({name,size:fs.statSync(path.join(OUT,name)).size,download:"/api/clips/"+name})).sort((a,b)=>b.name.localeCompare(a.name));res.json({clips:items});});
app.get("/api/clips/:name",auth,(req,res)=>{const name=path.basename(req.params.name),file=path.join(OUT,name);if(!fs.existsSync(file))return res.status(404).json({error:"clip not found"});sendClip(res,file);});
app.post("/api/clips/:name/subtitles",auth,async(req,res)=>{const name=path.basename(req.params.name),file=path.join(OUT,name);if(!fs.existsSync(file))return res.status(404).json({error:"clip not found"});const WHISPER=process.env.WHISPER_BIN;if(!WHISPER)return res.status(501).json({error:"Automatic transcription is not configured. Install whisper.cpp and set WHISPER_BIN and WHISPER_MODEL."});const model=process.env.WHISPER_MODEL;if(!model)return res.status(501).json({error:"WHISPER_MODEL not configured"});const base=file.replace(/\.mp4$/,""),wav=base+".wav";try{await ffmpeg(["-y","-i",file,"-vn","-ac","1","-ar","16000","-c:a","pcm_s16le",wav],300000);await run(WHISPER,["-m",model,"-f",wav,"-osrt","-of",base],600000);const srt=base+".srt";if(!fs.existsSync(srt))return res.status(500).json({error:"subtitle file wasn't produced"});res.download(srt);}catch(e){res.status(500).json({error:"transcription failed",details:e.message});}finally{fs.rmSync(wav,{force:true});}});
app.get("/api/health",(req,res)=>res.json({status:"healthy"}));
app.listen(PORT,"0.0.0.0",()=>console.log("Live Clipper API on port "+PORT));