import {community,redisStore,getPhoto} from '../server/community.mjs';
export default async function handler(req,res){
  const url=process.env.UPSTASH_REDIS_REST_URL||process.env.KV_REST_API_URL;
  const token=process.env.UPSTASH_REDIS_REST_TOKEN||process.env.KV_REST_API_TOKEN;
  res.setHeader('Cache-Control','private, no-store');
  try{
    const store=url&&token?redisStore(url,token):null;
    if(req.method==='GET'&&req.query.photo){
      const image=await getPhoto(req.query.photo,store);
      res.setHeader('Content-Type','image/jpeg');
      res.setHeader('Cache-Control','public,max-age=86400');
      return res.status(200).send(image)
    }
    const result=await community({
      method:req.method,
      city:req.query.city,
      body:req.body,
      visitorToken:req.headers['x-paw-visitor']
    },store);
    res.status(200).json(result)
  }
 catch(e){
    res.status(e.status||503).json({error:e.status?e.message:'社区暂时不可用。'})
  }
}
