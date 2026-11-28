import express from "express";
import cors from "cors";
import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import crypto from "node:crypto";

const app=express(),PORT=Number(process.env.PORT||8080),API_KEY=process.env.API_KEY||"";
const HLS_URL=process.env.HLS_URL||"",HOST=process.env.HOST||"0.0.0.0",ALLOWED_ORIGIN=(process.env.ALLOWED_ORIGIN||"*").split(",").map(x=>x.trim());
const OUT=process.env.CLIP_DIR||path.join(process.cwd(),"clips"),MAX_UPLOAD=Number(process.env.MAX_UPLOAD_MB||800);
if(HLS_URL){const parsedHls=new URL(HLS_URL);if(!["http:","https:"].includes(parsedHls.protocol))throw new Error("HLS_URL must be an HTTP(S) playlist URL");}
fs.mkdirSync(OUT,{recursive:true});
app.use(cors({origin:(origin,cb)=>{if(!origin||ALLOWED_ORIGIN.includes("*")||ALLOWED_ORIGIN.includes(origin))return cb(null,true);cb(new Error("Origin not allowed"));}}));
app.use(express.json({limit:"2mb"}));
function auth(req,res,next){if(!API_KEY)return next();const supplied=req.get("x-api-key")||"",a=Buffer.from(supplied),b=Buffer.from(API_KEY);if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return res.status(401).json({error:"API key required"});next();}
const upload=multer({dest:os.tmpdir(),limits:{fileSize:MAX_UPLOAD*1024*1024}});
const safeName=s=>String(s||"clip").replace(/[^a-z0-9-_]/gi,"_").slice(0,50)||"clip";
const id=()=>crypto.randomBytes(7).toString("hex");
function run(cmd,args,timeout=300000){return new Promise((resolve,reject)=>{const p=spawn(cmd,args,{stdio:["ignore","pipe","pipe"]});let err="";p.stderr.on("data",d=>err+=d);const timer=setTimeout(()=>{p.kill("SIGKILL");reject(new Error("Process timed out"));},timeout);p.on("error",e=>{clearTimeout(timer);reject(e);});p.on("close",code=>{clearTimeout(timer);code===0?resolve():reject(new Error(err.slice(-1500)||cmd+" failed"));});});}
const ffmpeg=(args,timeout)=>run("ffmpeg",args,timeout);
function cropFilter(mode="center"){const anchor=mode==="left"?"0":mode==="right"?"1":"0.5";return "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920:(iw-ow)*"+anchor+":(ih-oh)/2";}
function clipMeta(name){const p=path.join(OUT,name);return {name,clip:name,size:fs.statSync(p).size,download:"/api/clips/"+encodeURIComponent(name),preview:"/api/clips/"+encodeURIComponent(name)+"/preview"};}
app.get("/api/status",(req,res)=>res.json({ok:true,version:"2.1.0",liveConfigured:!!HLS_URL,liveInput:HLS_URL?"Configured authorized HLS source":"Not configured",verticalExport:true,clipDirectory:OUT}));
app.get("/api/health",(req,res)=>res.json({status:"healthy"}));
app.get("/api/clips",auth,(req,res)=>{const items=fs.readdirSync(OUT).filter(n=>n.endsWith(".mp4")&&fs.statSync(path.join(OUT,n)).isFile()).map(clipMeta).sort((a,b)=>b.name.localeCompare(a.name));res.json({clips:items});});
app.post("/api/clips/upload",auth,upload.single("video"),async(req,res)=>{if(!req.file)return res.status(400).json({error:"video file required"});const name=safeName(req.body.name),start=Math.max(0,Number(req.body.start||0)),duration=Number(req.body.duration||20),crop=req.body.crop||"center";if(!Number.isFinite(start)||!Number.isFinite(duration)||duration<=0||duration>180||!["center","left","right"].includes(crop)){fs.unlinkSync(req.file.path);return res.status(400).json({error:"Invalid clip settings (duration 1–180 sec)."});}const file=path.join(OUT,name+"-"+id()+".mp4");try{await ffmpeg(["-y","-ss",String(start),"-i",req.file.path,"-t",String(duration),"-vf",cropFilter(crop),"-c:v","libx264","-preset","veryfast","-crf","23","-c:a","aac","-movflags","+faststart",file],600000);res.json({ok:true,...clipMeta(path.basename(file))});}catch(e){res.status(500).json({error:"Clip export failed",details:e.message});}finally{fs.rmSync(req.file.path,{force:true});}});
app.post("/api/live/clip",auth,async(req,res)=>{if(!HLS_URL)return res.status(503).json({error:"LIVE source is not configured. Set HLS_URL to a compatible stream you own or are authorized to clip."});const duration=Number(req.body.duration||30),crop=req.body.crop||"center";if(!Number.isFinite(duration)||duration<1||duration>180||!["center","left","right"].includes(crop))return res.status(400).json({error:"Duration must be 1–180 seconds and crop must be valid."});const file=path.join(OUT,"live-"+id()+".mp4");try{await ffmpeg(["-y","-i",HLS_URL,"-t",String(duration),"-vf",cropFilter(crop),"-c:v","libx264","-preset","veryfast","-crf","23","-c:a","aac","-movflags","+faststart",file],600000);res.json({ok:true,...clipMeta(path.basename(file))});}catch(e){res.status(503).json({error:"Configured LIVE source unavailable or export failed",details:e.message});}});
app.get("/api/clips/:name/preview",auth,(req,res)=>{const name=path.basename(decodeURIComponent(req.params.name)),file=path.join(OUT,name);if(!name.endsWith(".mp4")||!fs.existsSync(file))return res.status(404).json({error:"Clip not found"});res.sendFile(file);});
app.get("/api/clips/:name",auth,(req,res)=>{const name=path.basename(decodeURIComponent(req.params.name)),file=path.join(OUT,name);if(!name.endsWith(".mp4")||!fs.existsSync(file))return res.status(404).json({error:"Clip not found"});res.download(file,name);});
app.delete("/api/clips/:name",auth,(req,res)=>{const name=path.basename(decodeURIComponent(req.params.name)),file=path.join(OUT,name);if(!name.endsWith(".mp4")||!fs.existsSync(file))return res.status(404).json({error:"Clip not found"});fs.unlinkSync(file);res.json({ok:true,deleted:name});});
app.listen(PORT,HOST,()=>console.log("Live Clipper API v2.1 on "+HOST+":"+PORT));
