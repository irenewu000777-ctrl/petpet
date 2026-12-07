import {createHash} from 'node:crypto';
const key='pawdays:v1:';
function fail(message,status=400){
  throw Object.assign(Error(message),{status})
}
function field(value,max){
  if(typeof value!=='string'||!value.trim()||value.trim().length>max)fail('填写内容超出范围或为空。');
  return value.trim()
}
const hash=value=>createHash('sha256').update(value).digest('hex');
function publicPost(p,visitor){
  const {actors,...post}=p;
  return {
    ...post,
    photo:p.photo?'/api/community?photo='+p.id:'',
    likes:actors.length,
    liked:actors.includes(visitor)
  }
}
export function redisStore(url,token){
  async function cmd(...args){
    const r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(args)});
    if(!r.ok)fail('社区存储暂时不可用。',503);
    const data=await r.json();
    if(data.error)fail('社区存储暂时不可用。',503);
    return data.result
  }
  return {
 async list(city){
    const ids=await cmd('ZREVRANGE',key+'city:'+city,0,49);
    if(!ids.length)return [];
    return (await cmd('MGET',...ids.map(i=>key+'post:'+i))).filter(Boolean).map(x=>JSON.parse(x))
  },
 async get(id){
    const result=await cmd('GET',key+'post:'+id);
    return result?JSON.parse(result):null
  },
 async put(old,p){
    const script="local x=redis.call('get',KEYS[1]); if (x or '') ~= ARGV[1] then return 0 end; redis.call('set',KEYS[1],ARGV[2]); redis.call('zadd',KEYS[2],ARGV[3],ARGV[4]); return 1";
    return !!(await cmd('EVAL',script,2,key+'post:'+p.id,key+'city:'+p.city,old?JSON.stringify(old):'',JSON.stringify(p),p.created,p.id))
  }
 }
}
export async function community({method,city,body,visitorToken},store){
  if(!store)fail('共享社区待连接。',503);
  if(!/^[a-z0-9-]{32,64}$/i.test(visitorToken||''))fail('请刷新页面重试。');
  const visitor=hash(visitorToken);
  if(method==='GET')return {posts:(await store.list(field(city,32))).map(p=>publicPost(p,visitor))};
  if(method!=='POST')fail('请求方式不支持。',405);
  const action=body?.action;
  if(action==='create'){
    const request=field(body.requestId,64),id=hash(visitor+request).slice(0,32);
    const photo=body.photo||'';
    if(typeof photo!=='string'||photo.length>600000||(photo&&!/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(photo)))fail('图片格式不正确或文件过大。');
    const p={
      id,
      title:field(body.title,60),
      body:field(body.body,800),
      city:field(body.city,32),
      district:field(body.district,32),
      author:field(body.author,24),
      photo,
      created:Date.now(),
      actors:[],
      comments:[]
    };
    await store.put(null,p);
    return {post:publicPost(await store.get(id),visitor)}
  }
  if(!['like','comment'].includes(action)||!(/^[0-9a-f]{32}$/).test(body.id))fail('动态无效。');
  for(let i=0;i<6;i++){
    const old=await store.get(body.id);
    if(!old)fail('这条动态暂时不可用。',404);
    const next=structuredClone(old);
    if(action==='like'){
      if(typeof body.liked!=='boolean')fail('点赞状态无效。');
      next.actors=next.actors.filter(a=>a!==visitor);
      if(body.liked)next.actors.push(visitor)
    }
 else{
      const id=hash(visitor+field(body.requestId,64)).slice(0,24);
      if(!next.comments.some(c=>c.id===id)){
        if(next.comments.length>=100)fail('这条动态的评论已满。');
        next.comments.push({id,author:field(body.author,24),text:field(body.text,240)})
      }
    }
    if(await store.put(old,next))return {post:publicPost(next,visitor)}
  }
  fail('这条动态正在更新，请再试一次。',409)
}
export async function getPhoto(id,store){
  if(!store||!(/^[0-9a-f]{32}$/).test(id))fail('找不到图片。',404);
  const post=await store.get(id);
  if(!post?.photo)fail('找不到图片。',404);
  return Buffer.from(post.photo.slice('data:image/jpeg;base64,'.length),'base64')
}
