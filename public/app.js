import {icon} from './icons.js';
import {types,day,days,readState,demoPosts,nearby,orderedRecords,safe as e,photoURL,readPhoto} from './model.js';
const $=s=>document.querySelector(s);
const main=$('#main'),dialog=$('#dialog'),form=$('#form');
let state=readState(),mode='loading',remote=[],loadedCity='',requestNo=0;
let city=state.profile.city,district='',filter='all',careFilter='open',expanded='',modal=null;
let token=localStorage.getItem('pawdays.visitor')||crypto.randomUUID();
localStorage.setItem('pawdays.visitor',token);
const id=()=>crypto.randomUUID();
const pet=id=>state.pets.find(p=>p.id===id);
function mutate(fn){
  const fresh=readState();
  fn(fresh);
  try{
    localStorage.setItem('pawdays.v1',JSON.stringify(fresh))
  }catch{
    throw Error('设备存储空间不足，请换用较小的图片后重试。')
  }
  state=fresh
}
function toast(msg){
  const t=$('#toast');
  t.textContent=msg;
  t.style.display='block';
  clearTimeout(t.timer);
  t.timer=setTimeout(()=>t.style.display='none',2600)
}
function route(){
  return location.hash.slice(1).split('/')
}
function nav(v){
  if(location.hash==='#'+v)render();else location.hash=v
}
function pic(src,alt,cls=''){
  const url=photoURL(src);
  return url?`<img class="${cls}" src="${url}" alt="${e(alt)}">`:`<span class="petphoto ${cls}">${icon('paw')}</span>`
}
const btn=(action,text,cls='link',data='')=>`<button class="${cls}" data-act="${action}" ${data}>${text}</button>`;
const navbtn=(page,label,cls='link')=>`<button class="${cls}" data-nav="${page}">${label}</button>`;
function head(label,right='',symbol=''){
  return `<div class="heading"><h2>${symbol?icon(symbol):''}${label}</h2>${right}</div>`
}
const displayDate=v=>v.replaceAll('-','.');
function petcard(p){
  return `<button class="petcard" data-nav="pet/${p.id}">${pic(p.photo,p.name)}<div class="petbody"><b class="petname">${e(p.name)}</b><div class="petbreed">${e(p.breed||p.species)}</div><small class="petday">${displayDate(p.adopt)} 到家</small><span class="pill">${icon('heart')}相伴 ${Math.max(1,days(p.adopt,day())+1)} 天</span></div></button>`
}
function pending(){
  return state.reminders.filter(r=>!r.done).sort((a,b)=>a.date.localeCompare(b.date))
}
function rem(r){
  const diff=days(day(),r.date),[name,symbol]=types[r.type];
  return `<div class="remrow"><span class="tile ${symbol}">${icon(symbol)}</span><div><b>${e(pet(r.pet)?.name)} · ${name}${r.type==='vaccine'?'接种':''}</b><small>${displayDate(r.date)} · ${e(r.source)}${r.interval?' · 每 '+r.interval+' 天':''}</small></div><span class="tag">${r.done?'已完成':diff===0?'今天':diff<0?'已过 '+(-diff)+' 天':diff+' 天后'}</span></div>`
}
const empty=text=>`<div class="empty">${text}</div>`;
function posts(){
  return [...(mode==='online'&&loadedCity===city?remote:[]),...state.localPosts,...demoPosts()]
}
function postCard(p,short=false){
  const sample=p.demo||p.local,liked=sample?state.demoLikes.includes(p.id):p.liked;
  const likes=(p.likes||0)+((sample&&liked)?1:0),comments=sample?(state.demoComments[p.id]||[]):p.comments;
  return `<article class="post">${p.photo?`<div class="photowrap">${pic(p.photo,p.title,'postimage')}<span class="photo-badge">${icon('pin')}${e(p.district)}</span></div>`:''}<div class="postbody"><h3>${e(p.title)}</h3>${short?'':`<p>${e(p.body)}</p>`}<div class="postfoot"><span class="meta">${icon('paw')}${e(p.author)} <small class="tiny">· ${p.demo?'示例':p.local?'本机草稿':e(p.district)}</small></span><span>${btn('like',icon('heart')+' '+likes,'link like '+(liked?'on':''),`data-id="${p.id}" aria-label="${liked?'取消点赞':'点赞'}" aria-pressed="${!!liked}"`)} ${short?'':btn('thread',icon('msg')+' '+comments.length,'link',`data-id="${p.id}" aria-label="查看评论"`)}</span></div>${!short&&p.local&&mode==='online'?btn('publishdraft','发布此草稿到同城','secondary',`data-id="${p.id}"`):''}${!short&&expanded===p.id?`<div class="comments">${comments.map(c=>`<p><b>${e(c.author)}</b>　${e(c.text)}</p>`).join('')||'<p>还没有评论。</p>'}${btn('comment','写评论','secondary',`data-id="${p.id}"`)}</div>`:''}</div></article>`
}
function home(){
  const date=new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'});
  return `<div class="page-title"><h1>成长手账</h1><span class="date">${icon('sun')}${date}</span></div>
<section class="hero"><div class="hero-copy"><div class="hero-kicker">Pawdays Journal</div><h2>一起长大的日子<span style="color:#ffac82">.</span></h2><p>从第一次到家，到今天的小小变化。</p>${btn('record',icon('plus')+' 写成长记录','primary')}</div><div class="collage" aria-label="宠物相册"><span class="doodle star1" aria-hidden="true">✧</span><span class="dash" aria-hidden="true">〃</span><svg class="swirl" viewBox="0 0 150 60" aria-hidden="true"><path d="M1 41q40 14 48-11t-9-15q-16 14 15 24t60-26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="4 5"/></svg><figure class="snap one"><img src="media/shiba.webp" alt="戴着蓝色领巾的柴犬"><figcaption>Mugi ♡</figcaption></figure><figure class="snap two"><img src="media/cat.webp" alt="坐在毯子上的灰猫"><figcaption>Milk ✧</figcaption></figure><span class="doodle star2" aria-hidden="true">✧</span></div></section>
<div class="layout"><section class="panel">${head(`我的宠物 <span class="count">${state.pets.length}</span>`,btn('pet',icon('plus')+' 添加宠物'),'paw')}<div class="petgrid">${state.pets.map(petcard).join('')}</div></section><section class="panel">${head('健康提醒',navbtn('care','查看全部 '+icon('chev')),'bell')}${pending().slice(0,2).map(rem).join('')||empty('目前没有待办提醒。')}</section></div>
<section class="community-block">${head('同城宠友圈',navbtn('community',`<span>${icon('pin')} ${e(city)}</span>　逛逛社区 ${icon('chev')}`),'people')}<div class="postgrid">${nearby(posts(),city).slice(0,3).map(p=>postCard(p,true)).join('')||empty('当地还没有动态。')}</div></section>`
}
function pets(){
  return `<div class="page-title"><h1>我的宠物</h1>${btn('pet',icon('plus')+' 添加宠物','primary')}</div><div class="panel wrap"><div class="petgrid">${state.pets.map(petcard).join('')}</div></div>`
}
function detail(p){
  if(!p)return empty('没有找到这个宠物档案。');
  const list=orderedRecords(state,p),weight=list.find(r=>r.type==='weight');
  return `<div class="back">${navbtn('pets','‹　我的宠物')}</div><div class="panel detail">${pic(p.photo,p.name,'avatar-placeholder')}<div><h1>${e(p.name)}</h1><p>${e(p.species)} · ${e(p.breed||'品种未填')}</p><p class="sub">${displayDate(p.adopt)} 到家</p></div><div class="actions">${btn('editpet',icon('edit')+' 编辑档案','secondary',`data-id="${p.id}"`)}${btn('record',icon('plus')+' 写记录','primary',`data-id="${p.id}"`)}</div></div>
<div class="stats"><span>最近体重　<b>${weight?e(weight.weight)+' kg':'待记录'}</b></span><span>相伴　<b>${days(p.adopt,day())+1} 天</b></span><span>待办提醒　<b>${pending().filter(r=>r.pet===p.id).length} 项</b></span></div><section class="panel wrap">${head('成长时间线','','book')}<div class="tabs">${Object.entries({all:['全部'],...types}).map(([key,[label]])=>btn('filter',label,filter===key?'active':'',`data-key="${key}"`)).join('')}</div><ol class="timeline">${list.filter(r=>filter==='all'||r.type===filter).map(r=>`<li class="event"><span class="tile ${types[r.type][1]}">${icon(types[r.type][1])}</span><div><b>${types[r.type][0]}${r.type==='weight'?' · '+e(r.weight)+' kg':''}</b><time>${displayDate(r.date)}</time>${r.note?`<p>${e(r.note)}</p>`:''}${r.photo?pic(r.photo,'记录照片'):''}</div></li>`).join('')||'<li class="empty">还没有这类记录。</li>'}</ol></section>`
}
function care(){
  const rows=careFilter==='open'?pending():state.reminders.filter(r=>r.done).sort((a,b)=>b.date.localeCompare(a.date));
  return `<div class="page-title"><h1>健康提醒</h1>${btn('remind',icon('plus')+' 添加提醒','primary')}</div><section class="panel wrap"><p class="note">为每只宠物分别安排疫苗、驱虫和体检。可填写兽医为它确定的日期，或设置自己的计划。将提醒加入系统日历后，可由日历提前一天通知。</p><div class="tabs">${btn('carefilter','待办 '+pending().length,careFilter==='open'?'active':'','data-key="open"')}${btn('carefilter','已完成',careFilter==='done'?'active':'','data-key="done"')}</div>${rows.map(r=>`<div class="careitem">${rem(r)}${r.done?'':`<div class="actions">${btn('ics',icon('cal')+' 加入日历','link',`data-id="${r.id}"`)}${btn('complete',icon('check')+' 完成','secondary',`data-id="${r.id}"`)}</div>`}</div>`).join('')||empty('这里还没有提醒。')}</section>`
}
function community(){
  const all=nearby(posts(),city),districts=[...new Set([...(city===state.profile.city?[state.profile.district]:[]),...all.map(p=>p.district),district].filter(Boolean))];
  return `<div class="page-title"><h1>同城宠友圈</h1>${btn('post',icon('plus')+' 分享日常','primary')}</div><div class="filters">${btn('region',icon('pin')+' '+e(city)+' · 切换城市','secondary')}<select id="district" aria-label="筛选区县"><option value="">全市动态</option>${districts.map(d=>`<option ${district===d?'selected':''}>${e(d)}</option>`).join('')}</select></div>${mode==='offline'?'<p class="notice note">共享社区暂未连接。你可以浏览示例，并在本机保存动态草稿。</p>':''}<section class="postgrid wrap">${nearby(all,city,district).map(p=>postCard(p)).join('')||empty(mode==='loading'?'正在加载动态…':'这个区域还没有动态。分享第一条养宠日常吧。')}</section>`
}
function render(){
  const [page='home',who]=route(),view=page||'home';
  $('#nav').innerHTML=[['home','home','成长手账'],['pets','paw','宠物档案'],['care','cal','健康提醒'],['community','people','同城社区']].map(([v,s,l])=>navbtn(v,icon(s)+l,view===v||v==='pets'&&view==='pet'?'active':'')).join('');
  main.innerHTML=view==='pets'?pets():view==='pet'?detail(pet(who)):view==='care'?care():view==='community'?community():home();
  document.querySelectorAll('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i))
}
async function api(method,body){
  const response=await fetch('/api/community?city='+encodeURIComponent(city),{method,headers:{'Content-Type':'application/json','X-Paw-Visitor':token},body:body?JSON.stringify(body):undefined});
  const data=await response.json();
  if(!response.ok)throw Error(data.error||'社区连接失败。');
  return data
}
async function fetchPosts(){
  const num=++requestNo;
  try{
    const {posts}=await api('GET');
    if(num!==requestNo)return;
    remote=posts;
    loadedCity=city;
    mode='online'
  }catch{
    if(num!==requestNo)return;
    mode='offline';
    remote=[]
  }
  render()
}
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&!dialog.open){
    render();
    if(['home','community',''].includes(route()[0]))fetchPosts()
  }
});
window.addEventListener('hashchange',()=>{
  filter='all';
  expanded='';
  render();
  scrollTo(0,0);
  if(['home','community',''].includes(route()[0]))fetchPosts()
});
window.addEventListener('storage',ev=>{
  if(ev.key==='pawdays.v1'){
    state=readState();
    render()
  }
});
const input=(name,label,value='',attrs='')=>`<label>${label}<input name="${name}" value="${e(value)}" ${attrs}></label>`;
const select=(name,label,options,chosen)=>`<label>${label}<select name="${name}">${options.map(([v,l])=>`<option value="${e(v)}" ${v===chosen?'selected':''}>${e(l)}</option>`).join('')}</select></label>`;
const area=(name,label,max=800)=>`<label>${label}<textarea name="${name}" maxlength="${max}"></textarea></label>`;
const photos=()=>`<label>添加照片（选填）<input name="photo" type="file" accept="image/*"></label><details><summary class="link">${icon('cam')} 使用手机相机</summary><label>拍一张照片<input name="camera" type="file" accept="image/*" capture="environment"></label></details>`;
const petopt=who=>select('pet','宠物',state.pets.map(p=>[p.id,p.name]),who);
const typopt=(ls,chosen)=>select('type','记录类型',ls.map(t=>[t,types[t][0]]),chosen);
const intervalField=()=>input('interval','重复间隔（天，可留空）','','type="number" min="1" max="3650" step="1" placeholder="按这只宠物的实际护理计划填写"');
function open(kind,who){
  const p=pet(who)||{},profile=state.profile;
  modal={kind,who,requestId:id()};
  let title,fields,save='保存';
  switch(kind){
case 'pet':case 'editpet':
 title=kind==='pet'?'添加宠物':'编辑宠物档案';fields=input('name','宠物名称',p.name,'required maxlength="20"')+select('species','宠物类型',['狗狗','猫咪','兔子','鸟类','其他'].map(v=>[v,v]),p.species)+input('breed','品种（选填）',p.breed,'maxlength="40"')+input('adopt','到家日期',p.adopt||day(),`type="date" required max="${day()}"`)+photos();break;
case 'record':
 title='写成长记录';fields=petopt(who)+typopt(['weight','vaccine','worm','checkup','daily'],'weight')+input('date','记录日期',day(),`type="date" required max="${day()}"`)+`<div id="weightfield">${input('weight','体重（kg）','','type="number" required min="0.001" max="1000" step="0.001"')}</div>`+area('note','记录详情')+photos()+'<div id="followup" hidden>'+input('next','下次提醒日期（选填）','',`type="date" min="${day()}"`)+select('source','日期来源',[['兽医建议','兽医建议'],['主人计划','主人计划']],'兽医建议')+intervalField()+'</div>';break;
case 'remind':
 title='添加健康提醒';fields=petopt(who)+typopt(['vaccine','worm','checkup'],'vaccine')+input('date','提醒日期',day(),`type="date" required min="${day()}"`)+select('source','日期来源',[['主人计划','主人计划'],['兽医建议','兽医建议']],'主人计划')+intervalField();break;
case 'settings':case 'region':
 title=kind==='settings'?'我的设置':'选择所在地区';fields=(kind==='settings'?input('author','社区昵称',profile.name,'required maxlength="24"'):'')+input('city','城市',city,'required maxlength="32" placeholder="例如：上海" list="cities"')+'<datalist id="cities"><option value="上海"><option value="银川"><option value="北京"><option value="杭州"></datalist>'+input('district','区 / 县',profile.district,'required maxlength="32" placeholder="例如：徐汇区"');break;
case 'post':
 title='分享养宠日常';save=mode==='online'?'发布到同城':'保存本机草稿';fields='<p class="note notice">'+(mode==='online'?'动态、照片、昵称和所选区县将对社区成员公开。':'社区暂未连接，本次内容将保存在此浏览器。')+'</p>'+input('author','社区昵称',profile.name,'required maxlength="24"')+input('city','城市',city,'required maxlength="32"')+input('district','区 / 县',district||profile.district,'required maxlength="32"')+input('title','标题','','required maxlength="60" placeholder="今天发生了什么？"')+area('body','养宠日常')+photos();break;
case 'comment':title='写评论';fields=area('text','评论内容',240);save='提交评论';break;
}
  $('#modaltitle').textContent=title;
  $('#fields').innerHTML=fields;
  $('#submit').textContent=save;
  $('#error').textContent='';
  $('#submit').disabled=false;
  dialog.showModal();
  if(kind==='record')syncRecord();
  if(kind==='post'||kind==='comment')form.querySelector('textarea').required=true;
}
function syncRecord(){
  const value=form.elements.type.value;
  const showWeight=value==='weight';
  $('#weightfield').hidden=!showWeight;
  form.elements.weight.required=showWeight;
  $('#followup').hidden=!['vaccine','worm','checkup'].includes(value);
  form.elements.date.min=pet(form.elements.pet.value).adopt;
  for(const el of $('#followup').querySelectorAll('input,select'))el.disabled=$('#followup').hidden
}
function normalizeCity(value){
  const s=value.trim();
  return s.length>2?s.replace(/市$/,''):s
}
function clean(value,label){
  if(!value?.trim())throw Error('请填写'+label+'。');
  return value.trim()
}
function exportCalendar(r){
  const name=(pet(r.pet)?.name+' · '+types[r.type][0]).replace(/\\/g,'\\\\').replace(/[,;]/g,'\\$&').replace(/[\r\n]/g,' '),date=r.date.replaceAll('-','');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Pawdays//Care//ZH','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+r.id+'@pawdays','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),'DTSTART:'+date+'T090000','DURATION:PT30M','SUMMARY:'+name,'BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:'+name,'END:VALARM','END:VEVENT','END:VCALENDAR',''];
  const url=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}));
  const a=document.createElement('a');
  a.href=url;
  a.download='爪印手记-'+date+'.ics';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
  toast('日历文件已生成，请在系统日历中导入。')
}
function updateRemote(p){
  if(!p)return;
  remote=[p,...remote.filter(x=>x.id!==p.id)].sort((a,b)=>b.created-a.created)
}
async function act(a,el){
  const who=el.dataset.id,key=el.dataset.key,p=posts().find(x=>x.id===who);
  switch(a){
case 'close':if(!$('#submit').disabled)dialog.close();break;
case 'pet':case 'editpet':case 'record':case 'remind':case 'settings':case 'region':case 'post':case 'comment':open(a,who);break;
case 'filter':filter=key;render();break;
case 'carefilter':careFilter=key;render();break;
case 'thread':expanded=expanded===who?'':who;render();break;
case 'like':if(p.demo||p.local)mutate(s=>{
    s.demoLikes=s.demoLikes.includes(who)?s.demoLikes.filter(x=>x!==who):[...s.demoLikes,who]
  });else{
    el.disabled=true;
    try{
      updateRemote((await api('POST',{action:'like',id:who,liked:!p.liked})).post)
    }finally{
      el.disabled=false
    }
  }render();break;
case 'publishdraft':if(!p?.local)return;el.disabled=true;try{
    await api('POST',{...p,action:'create',requestId:p.id});
    mutate(s=>s.localPosts=s.localPosts.filter(x=>x.id!==who));
    await fetchPosts();
    toast('已发布到同城。')
  }finally{
    el.disabled=false
  }break;
case 'ics':exportCalendar(state.reminders.find(r=>r.id===who));break;
case 'complete':mutate(s=>{
    const r=s.reminders.find(r=>r.id===who);
    if(r&&!r.done){
      r.done=true;
      if(r.interval)s.reminders.push({
        ...r,
        id:id(),
        date:day(r.interval),
        done:false
      });
      s.records.unshift({
        id:id(),
        type:r.type,
        pet:r.pet,
        date:day(),
        note:'已完成健康提醒（原定 '+r.date+'）。'
      })
    }
  });render();toast('已完成，已加入成长时间线。');break;
}
}
document.addEventListener('click',async ev=>{
  const el=ev.target.closest('[data-nav],[data-act]');
  if(!el)return;
  try{
    if(el.dataset.nav)nav(el.dataset.nav);else await act(el.dataset.act,el)
  }catch(err){
    toast(err.message||'操作未完成，请再试一次。')
  }
});
document.addEventListener('change',ev=>{
  if(ev.target.id==='district'){
    district=ev.target.value;
    render()
  }else if(dialog.open&&modal.kind==='record'&&['pet','type'].includes(ev.target.name))syncRecord()
});
dialog.addEventListener('cancel',ev=>{
  if($('#submit').disabled)ev.preventDefault()
});
form.addEventListener('submit',async ev=>{
  ev.preventDefault();
  if($('#submit').disabled)return;
  $('#submit').disabled=true;
  $('#error').textContent='';
  const data=Object.fromEntries(new FormData(form)),{kind,who,requestId}=modal;
  try{
    const file=data.camera?.size?data.camera:data.photo;
    const photo=await readPhoto(file);
    let dest,msg='已保存。';
    if(kind==='pet'||kind==='editpet'){
      const name=clean(data.name,'宠物名称'),pid=kind==='pet'?requestId:who;
      mutate(s=>{
        const prev=s.pets.find(p=>p.id===pid);
        if(prev&&s.records.some(r=>r.pet===pid&&r.date<data.adopt))throw Error('到家日期需早于或等于首条成长记录。');
        const p={
          id:pid,
          name,
          breed:data.breed.trim(),
          adopt:data.adopt,
          species:data.species,
          photo:photo||prev?.photo||''
        };
        if(prev)Object.assign(prev,p);else s.pets.push(p)
      });
      dest='pet/'+pid
    }
else if(kind==='record'){
      const {pet:pid,type,date}=data;
      if(type==='daily'&&!data.note.trim()&&!photo)throw Error('给这条日常加一句话或一张照片吧。');
      mutate(s=>{
        if(s.records.some(r=>r.id===requestId))return;
        s.records.unshift({
          id:requestId,
          pet:pid,
          type,
          date,
          note:data.note.trim(),
          weight:type==='weight'?Number(data.weight):undefined,
          photo
        });
        if(['vaccine','worm','checkup'].includes(type)&&data.next)s.reminders.push({
          id:id(),
          pet:pid,
          type,
          date:data.next,
          source:data.source,
          interval:Number(data.interval)||0,
          done:false
        })
      });
      filter='all';
      dest='pet/'+pid;
      msg='已加入成长时间线。'
    }
else if(kind==='remind'){
      mutate(s=>s.reminders.push({
        id:requestId,
        pet:data.pet,
        type:data.type,
        date:data.date,
        source:data.source,
        interval:Number(data.interval)||0,
        done:false
      }));
      careFilter='open'
    }
else if(kind==='settings'||kind==='region'){
      city=normalizeCity(clean(data.city,'城市'));
      const zone=clean(data.district,'区县');
      district=kind==='region'?zone:'';
      mutate(s=>{
        s.profile={name:data.author?clean(data.author,'社区昵称'):s.profile.name,city,district:zone}
      });
      await fetchPosts()
    }
else if(kind==='post'){
      const p={
        title:clean(data.title,'标题'),
        body:clean(data.body,'养宠日常'),
        author:clean(data.author,'社区昵称'),
        city:normalizeCity(clean(data.city,'城市')),
        district:clean(data.district,'区县'),
        photo
      };
      if(mode==='online'){
        await api('POST',{...p,action:'create',requestId});
        msg='已发布到同城宠友圈。'
      }else{
        mutate(s=>s.localPosts.unshift({
          ...p,
          id:requestId,
          local:true,
          likes:0,
          comments:[]
        }));
        msg='草稿已保存在此设备。'
      }
      city=p.city;
      district='';
      await fetchPosts();
      dest='community'
    }
else if(kind==='comment'){
      const p=posts().find(x=>x.id===who),text=clean(data.text,'评论内容');
      if(p.demo||p.local)mutate(s=>(s.demoComments[who]??=[]).push({author:s.profile.name,text}));else updateRemote((await api('POST',{
        action:'comment',
        id:who,
        author:state.profile.name,
        text,
        requestId
      })).post);
      msg='已添加评论。'
    }
    dialog.close();
    render();
    if(dest)nav(dest);
    toast(msg)
  }catch(err){
    $('#error').textContent=err.message||'保存失败，请重试。'
  }finally{
    $('#submit').disabled=false
  }
});
if(!localStorage.getItem('pawdays.v1'))localStorage.setItem('pawdays.v1',JSON.stringify(state));
render();
fetchPosts();
