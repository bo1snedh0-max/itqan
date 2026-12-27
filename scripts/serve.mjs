import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {aiConfig,analyzeReflection,validateReflectionRequest} from './ai-reflection.mjs';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const arg=name=>{const i=process.argv.indexOf(name);return i>=0?process.argv[i+1]:undefined;};
const port=Number(arg('--port')||process.env.PORT||4173),host=arg('--host')||'127.0.0.1';
const types={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.md':'text/plain; charset=utf-8','.xml':'application/xml; charset=utf-8'};
const config=['127.0.0.1','localhost','::1'].includes(host)?aiConfig():null;let inFlight=0;
const json=(res,code,data)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));};
async function readJson(req){const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>32768)throw new Error('Request too large');chunks.push(chunk);}return JSON.parse(Buffer.concat(chunks).toString('utf8'));}
const server=http.createServer(async(req,res)=>{try{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 if(pathname==='/api/reflection/status'&&req.method==='GET')return json(res,200,{available:!!config});
 if(pathname==='/api/reflection/analyze'){
  if(req.method!=='POST')return json(res,405,{error:'POST required'});
  if(!config)return json(res,503,{error:'Model disabled'});
  if(!/^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?$/i.test(req.headers.host||''))return json(res,403,{error:'Local host required'});
  // No cross-origin access; same-origin UI only. Default listener is loopback.
  if(req.headers.origin&&![`http://${req.headers.host}`,`https://${req.headers.host}`].includes(req.headers.origin))return json(res,403,{error:'Origin denied'});
  if(!String(req.headers['content-type']).startsWith('application/json'))return json(res,415,{error:'JSON required'});
  if(inFlight>=2)return json(res,429,{error:'Busy'});
  let input;try{input=validateReflectionRequest(await readJson(req));}catch{return json(res,400,{error:'Invalid input'});}
  inFlight++;try{return json(res,200,await analyzeReflection(input,config));}catch{return json(res,502,{error:'Model unavailable'});}finally{inFlight--;}
 }
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405).end();return;}
 const path=resolve(root,'.'+pathname);
 // The local app serves only its runtime assets, not hidden files, server source or secrets.
 if(path!==root&&(!path.startsWith(root+sep)||!['index.html','study.html','sitemap.xml','icon.svg','src','data'].includes(path.slice(root.length+1).split(sep)[0])||path.slice(root.length+1).split(sep).some(p=>p.startsWith('.')))){res.writeHead(403).end();return;}
 const file=(await stat(path)).isDirectory()?resolve(path,'index.html'):path,content=await readFile(file);
 res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:content);
 }catch{if(!res.headersSent)res.writeHead(404);res.end('Not found');}});server.listen(port,host,()=>console.log(`Itqan: http://${host}:${server.address().port} · optional AI ${config?'configured':'disabled'}`));
