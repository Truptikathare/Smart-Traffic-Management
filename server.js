// Minimal Node.js HTTP server. It compiles and invokes the C++ DAA backend.
const http=require("http"),fs=require("fs"),path=require("path"),{spawnSync,execFileSync}=require("child_process");
const ROOT=__dirname,PORT=process.env.PORT | | 3000,bin=path.join(ROOT,process.platform==="win32"?"algorithms.exe":"algorithms");
try{execFileSync(process.platform==="win32"?"g++":"g++",["-std=c++17",path.join(ROOT,"algorithms.cpp"),"-O2","-o",bin],{stdio:"inherit"});}
catch(e){console.error("C++ compilation failed. Install a C++ compiler (g++/MinGW) and try again.");process.exit(1);}
function run(args,input){const r=spawnSync(bin,args,{input,encoding:"utf8"});if(r.error||r.status!==0)throw new Error(r.stderr||"C++ process failed");if(r.stdout.startsWith("ERROR"))throw new Error(r.stdout);return JSON.parse(r.stdout);}
function roadInput(roads){return roads.length+"\n"+roads.map(r=>`${r.a} ${r.b} ${Number(r.time)} ${Number(r.density)}`).join("\n")+"\n";}
const types={".html":"text/html",".css":"text/css",".js":"text/javascript"};
http.createServer((req,res)=>{
 if(req.method==="POST"){
  let body="";req.on("data",c=>body+=c);req.on("end",()=>{
   try{const data=JSON.parse(body||"{}");let out;
    if(req.url==="/api/route")out=run(["route",data.source,data.destination],roadInput(data.roads));
    else if(req.url==="/api/traffic")out=run(["traffic"],roadInput(data.roads));
    else if(req.url==="/api/signals")out=run(["signals"],roadInput(data.roads));
    else if(req.url==="/api/phases")out=run(["phases"],"0\n");
    else if(req.url==="/api/benchmark")out=run(["benchmark"],roadInput(data.roads));
    else throw new Error("Unknown API endpoint");
    res.writeHead(200,{"Content-Type":"application/json","Access-Control-Allow-Origin":"*"});res.end(JSON.stringify(out));
   }catch(e){res.writeHead(400,{"Content-Type":"text/plain"});res.end(e.message);}
  });return;
 }
 let url=req.url==="/"?"/index.html":req.url;let file=path.join(ROOT,path.normalize(url).replace(/^(\.\.[/\\])+/, ""));
 if(!file.startsWith(ROOT)){res.writeHead(403);res.end("Forbidden");return}
 fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);res.end("Not found");return}res.writeHead(200,{"Content-Type":types[path.extname(file)]||"application/octet-stream"});res.end(data)});
}).listen(PORT,"0.0.0.0",()=>console.log(`SmartFlow running on port ${PORT}`));
