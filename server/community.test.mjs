import test from 'node:test';
import assert from 'node:assert/strict';
import {community} from './community.mjs';
import {seed,orderedRecords,nearby,demoPosts,days,day} from '../public/model.js';
test('两个访客可以同城发帖、评论和点赞，重试不会重复写入',async()=>{
  const rows=new Map(),store={get:id=>rows.get(id),list:c=>[...rows.values()].filter(p=>p.city===c),put:(old,p)=>{
    if((rows.get(p.id)||null)!==old)return false;
    rows.set(p.id,p);
    return true
  }};
  const a='a'.repeat(32),b='b'.repeat(32),create={
    action:'create',
    requestId:'1',
    city:'银川',
    district:'金凤区',
    author:'甲',
    title:'晒太阳',
    body:'今天风很轻。'
  };
  const send=(visitorToken,body)=>community({method:'POST',body,visitorToken},store);
  const read=(visitorToken,city)=>community({method:'GET',city,visitorToken},store);
  const {post}=await send(a,create);
  await send(a,create);
  assert.equal(rows.size,1);
  assert.equal((await read(b,'银川')).posts[0].id,post.id);
  assert.equal((await read(b,'上海')).posts.length,0);
  const like={action:'like',id:post.id,liked:true};
  await send(b,like);
  await send(b,like);
  assert.equal((await read(a,'银川')).posts[0].likes,1);
  assert.equal((await read(a,'银川')).posts[0].liked,false);
  assert.equal((await read(b,'银川')).posts[0].liked,true);
  const reply={
    action:'comment',
    id:post.id,
    requestId:'2',
    author:'乙',
    text:'好可爱'
  };
  await send(b,reply);
  await send(b,reply);
  assert.equal((await read(a,'银川')).posts[0].comments.length,1);
  await assert.rejects(send(b,{...create,title:' '}));
  await assert.rejects(community({method:'GET',city:'上海',visitorToken:b},null),e=>e.status===503)
});
test('每只宠物的时间线隔离，收养首日可见，按区筛选',()=>{
  const s=seed(),events=orderedRecords(s,s.pets[0]);
  assert.ok(events.every(r=>r.type==='adopt'||r.pet==='mugi'));
  assert.equal(events.at(-1).type,'adopt');
  assert.equal(events[0].weight,9.6);
  assert.equal(nearby(demoPosts(),'上海','徐汇区').length,2);
  assert.equal(days(day(-7),day()),7)
});
