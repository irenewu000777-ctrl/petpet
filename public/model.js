export const types={
  weight:['体重','scale'],
  vaccine:['疫苗','shot'],
  worm:['驱虫','bug'],
  checkup:['体检','cal'],
  daily:['日常','cam'],
  adopt:['到家','flag']
};
export function day(offset=0){
  const now=new Date();
  now.setDate(now.getDate()+offset);
  return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
}
export function days(a,b){
  return Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000)
}
export function seed(){
  return {
    profile:{name:'养宠人',city:'上海',district:'徐汇区'},
    pets:[
{
      id:'mugi',
      name:'麦麦',
      breed:'柴犬',
      species:'狗狗',
      adopt:day(-486),
      photo:'media/shiba.webp'
    },
{
      id:'milk',
      name:'奶盖',
      breed:'英国短毛猫',
      species:'猫咪',
      adopt:day(-263),
      photo:'media/cat.webp'
    }],
    records:[
{
      id:'r1',
      pet:'mugi',
      type:'weight',
      date:day(-2),
      weight:9.6,
      note:'散步回来后称的体重。'
    },
{
      id:'r2',
      pet:'mugi',
      type:'vaccine',
      date:day(-75),
      note:'已留存接种凭证。'
    },
{
      id:'r3',
      pet:'milk',
      type:'weight',
      date:day(-3),
      weight:4.2,
      note:'本周称重。'
    },
{
      id:'r4',
      pet:'milk',
      type:'daily',
      date:day(-6),
      note:'在窗边晒了一下午太阳。',
      photo:'media/cat.webp'
    }],
    reminders:[{
      id:'t1',
      pet:'mugi',
      type:'vaccine',
      date:day(3),
      source:'兽医建议',
      done:false
    },{
      id:'t2',
      pet:'milk',
      type:'worm',
      date:day(7),
      source:'主人计划',
      done:false
    }],
    demoLikes:[],
    demoComments:{},
    localPosts:[]
  }
}
export function readState(){
  const raw=localStorage.getItem('pawdays.v1');
  return raw?JSON.parse(raw):seed()
}
export function demoPosts(){
  return [
['s1','golden','在草地上，捡到一只笑得很开心的小狗','金毛阿福','上海','徐汇区','散步的时候碰上了好天气，阿福在草地上晒了好久。',24],
['s2','sunnycat','窗台的午后，被一只橘猫承包了','橘子汽水','上海','静安区','今天也给它留了最喜欢的靠窗位置。',18],
['s3','terrier','飞盘小队，今天也准时集合！','小西的周末','上海','徐汇区','终于拍到叼回飞盘的瞬间。',32],
['s4','poodle','一起逛了街角的宠物友好咖啡馆','卷卷家','银川','金凤区','周末出门遇到了两只新朋友。',8]
].map(([id,img,title,author,city,district,body,likes])=>({
    id,
    photo:'media/'+img+'.webp',
    title,
    author,
    city,
    district,
    body,
    likes,
    comments:[],
    demo:true
  }))
}
export function nearby(posts,city,district=''){
  return posts.filter(p=>p.city===city&&(!district||p.district===district))
}
export function orderedRecords(state,pet){
  return [...state.records.filter(r=>r.pet===pet.id),{
    id:'adopt-'+pet.id,
    type:'adopt',
    date:pet.adopt,
    note:pet.name+' 来到家里的第一天。'
  }].sort((a,b)=>b.date.localeCompare(a.date))
}
export const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({
  '&':'&amp;',
  '<':'&lt;',
  '>':'&gt;',
  '"':'&quot;',
  "'":'&#39;'
}[c]));
export const photoURL=s=>typeof s==='string'&&(/^(?:\/api\/community\?photo=[a-f0-9]{32}|media\/[a-z]+\.webp|data:image\/jpeg;base64,[A-Za-z0-9+/=]+)$/.test(s))?s:'';
export async function readPhoto(file){
  if(!file?.size)return '';
  if(!file.type.startsWith('image/')||file.size>20*1024*1024)throw Error('请选择 20 MB 以内的图片。');
  const bitmap=await createImageBitmap(file);
  try{
    const canvas=document.createElement('canvas');
    const scale=Math.min(1,700/Math.max(bitmap.width,bitmap.height));
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
    return canvas.toDataURL('image/jpeg',.7)
  }finally{
    bitmap.close()
  }
}
