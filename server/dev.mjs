import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {community,getPhoto} from './community.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const data=path.join(root,'.data');
fs.mkdirSync(data,{recursive:true});
const file=path.join(data,'community.json');
const posts=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{};
const store={list:city=>Object.values(posts).filter(p=>p.city===city).sort((a,b)=>b.created-a.created).slice(0,50),get:id=>posts[id]||null,
 put(old,p){
  if(JSON.stringify(posts[p.id]||null)!==JSON.stringify(old))return false;
  const next={...posts,[p.id]:p};
  fs.writeFileSync(file+'.tmp',JSON.stringify(next));
  fs.renameSync(file+'.tmp',file);
  posts[p.id]=p;
  return true
}};
const mime={
  '.html':'text/html; charset=utf-8',
  '.css':'text/css',
  '.js':'text/javascript',
  '.webp':'image/webp',
  '.svg':'image/svg+xml'
};
const app=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost');
    if(url.pathname==='/api/community'){
      if(req.method==='GET'&&url.searchParams.has('photo')){
        const img=await getPhoto(url.searchParams.get('photo'),store);
        res.writeHead(200,{'Content-Type':'image/jpeg'});
        res.end(img);
        return
      }
      let raw='';
      for await(const chunk of req){
        raw+=chunk;
        if(raw.length>650000)throw Object.assign(Error('图片过大。'),{status:413})
      }
      const result=await community({
        method:req.method,
        city:url.searchParams.get('city'),
        body:raw?JSON.parse(raw):{},
        visitorToken:req.headers['x-paw-visitor']
      },store);
      res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});
      res.end(JSON.stringify(result));
      return
    }
    const pub=path.join(root,'public');
    const target=path.resolve(pub,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
    if(!target.startsWith(pub+path.sep)||!fs.existsSync(target)||!fs.statSync(target).isFile()){
      res.writeHead(404);
      res.end();
      return
    }
    res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream'});
    fs.createReadStream(target).pipe(res)
  }catch(e){
    res.writeHead(e.status||400,{'Content-Type':'application/json'});
    res.end(JSON.stringify({error:e.status?e.message:'请求无法处理。'}))
  }
});
const idx=process.argv.indexOf('--port');
app.listen(Number(idx>=0?process.argv[idx+1]:process.env.PORT||3000),'0.0.0.0');
