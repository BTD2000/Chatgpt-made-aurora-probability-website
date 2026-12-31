const $=id=>document.getElementById(id)
const icons={help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17h.1',pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',down:'M6 9l6 6 6-6',left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',refresh:'M21 4v6h-6M3 20v-6h6M20 9A8.5 8.5 0 0 0 4 8M4 15a8.5 8.5 0 0 0 16 1',cloud:'M6 19a5 5 0 0 1-1-10 7 7 0 0 1 13 2 4 4 0 0 1 0 8Z',moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',kp:'M1 12h5l4-9 4 18 4-9h5'}
const icon=k=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon))
// City, country, latitude, longitude, timezone, clear-night probability, assumed cloud %
const places=[
['Tromsø','Norway',69.65,18.96,'Europe/Oslo',88,58],
['Abisko','Sweden',68.35,18.83,'Europe/Stockholm',78,42],
['Rovaniemi','Finland',66.50,25.73,'Europe/Helsinki',45,55],
['Ruka','Finland',66.17,29.14,'Europe/Helsinki',40,55],
['Kilpisjärvi','Finland',69.05,20.79,'Europe/Helsinki',75,51],
['Reykjavík','Iceland',64.15,-21.94,'Atlantic/Reykjavik',62,64],
['Fairbanks','USA',64.84,-147.72,'America/Anchorage',82,45],
['Yellowknife','Canada',62.45,-114.37,'America/Yellowknife',85,38],
['Inari','Finland',68.91,27.03,'Europe/Helsinki',70,48],
['Lofoten','Norway',68.23,14.57,'Europe/Oslo',80,62],
['Whitehorse','Canada',60.72,-135.06,'America/Whitehorse',60,48],
['Akureyri','Iceland',65.68,-18.09,'Atlantic/Reykjavik',69,54]]
const flags={Norway:['#d82342','white','#122e68'],Finland:['white','#17549b'],Sweden:['#0964a5','#ffd034'],Iceland:['#17549b','white','#db2437']}
function flag(country){
const [bg,c,d]=flags[country]||['white']
const cross=(w,color)=>'<path stroke="'+color+'" stroke-width="'+w+'" d="M10 0v20M0 10h30"/>'
return '<svg class="flag" viewBox="0 0 30 20"><rect width="30" height="20" fill="'+bg+'"/>'+
(c?cross(d?6:4,c)+(d?cross(3,d):''):country==='Canada'?'<path fill="#e72438" d="M0 0h7v20H0zM23 0h7v20h-7zM15 3l2 5 3-1-1 3 2 1-5 2v4h-2v-4l-5-2 2-1-1-3 3 1z"/>':'<path stroke="#c32644" stroke-width="1.6" d="M0 1h30M0 4h30M0 7h30M0 10h30M0 13h30M0 16h30M0 19h30"/><path fill="#193d7d" d="M0 0h14v11H0z"/><path stroke="white" stroke-dasharray="1 2" d="M2 2h11M2 5h11M2 8h11"/>')+'</svg>'
}
const hour=3600000,day=24*hour,rad=Math.PI/180,iso=t=>new Date(t).toISOString().slice(0,10)
const fmt=(t,opt)=>new Date(t).toLocaleDateString('en-US',{...opt,timeZone:'UTC'})
const clock=places.map(p=>new Intl.DateTimeFormat('sv-SE',{timeZone:p[4],year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}))
let index=0,clouds=[],activity=new Map(),loading=false
const today=()=>Date.parse(clock[index].format(Date.now()).slice(0,10))
let selected=today()
function start(t,i){
 const guess=t+20*hour
 const offset=Date.parse(clock[i].format(guess).replace(' ','T')+'Z')-guess
 return guess-offset
}
const clamp=x=>Math.min(1,Math.max(0,x))
function estimate(t,i){
 const [name,country,lat,lon,zone,base,normal]=places[i],begin=start(t,i)
 const n=(t-Date.UTC(new Date(t).getUTCFullYear(),0,0))/day
 const dec=23.44*rad*Math.sin(2*Math.PI*(n-81)/365.25)
 const phase=((begin+3*hour-Date.UTC(2000,0,6,18,14))/(29.53059*day)%1+1)%1
 const light=(1-Math.cos(phase*Math.PI*2))/2
 let dark=0,clear=0,cs=[],ks=[]
 for(let j=0;j<6;j++){
  const h=begin+j*hour
  const angle=rad*(15*((h/hour+.5)%24-12)+lon)
  const alt=Math.asin(Math.sin(lat*rad)*Math.sin(dec)+Math.cos(lat*rad)*Math.cos(dec)*Math.cos(angle))/rad
  const w=clamp((-alt-6)/9)
  let c=begin+6*hour<Date.now()?null:clouds[i]?.get(h),k=begin+6*hour<Date.now()?null:activity.get(Math.floor(h/(3*hour))*3*hour)
  if(Number.isFinite(c))cs.push(c)
  if(Number.isFinite(k)&&w>0)ks.push(k)
  dark+=w
  clear+=w*(1-(c??normal)/100)
 }
 const kp=ks.length?Math.max(...ks):2
 const season=.94+.06*Math.cos(4*Math.PI*(n-81)/365.25)
 const score=Math.round(Math.min(97,base*Math.exp((kp-2)*.15))*season*(1-.1*light)*Math.min(1,dark/4)*(dark?Math.pow(clear/dark,.72):0))
 return {i,name,country,score,phase,light,cloud:cs.length?Math.round(cs.reduce((a,b)=>a+b)/cs.length):null,kp:ks.length?kp:null,live:cs.length+ks.length}
}
function moon(p){
 const a=Math.cos(p*Math.PI*2),side=p<.5?1:0
 return '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#071321" stroke="#9aacbc" stroke-width=".6"/><path fill="#d4dfeb" d="M8 1A7 7 0 0 '+side+' 8 15A'+Math.abs(7*a)+' 7 0 0 '+(a<0?side:1-side)+' 8 1"/></svg>'
}
function color(x){
 const k=x>=60?3:x>=40?2:x>=20?1:0
 return '--tone:'+['#202939','#1c3049','#123c40','#164736'][k]+';--ink:'+['#b6c1d5','#91c7ff','#65e1db','#89f4a7'][k]
}
document.querySelectorAll('.legend i').forEach((el,i)=>el.style.cssText=color(i*20))
places.forEach(([name,country],i)=>$('place').add(new Option(name+', '+country,i)))
function render(){
 const dt=new Date(selected),y=dt.getUTCFullYear(),m=dt.getUTCMonth(),first=Date.UTC(y,m,1)
 const rows=places.map((_,i)=>estimate(selected,i)),r=rows[index]
 $('place').value=index
 $('city').textContent=r.name+', '+r.country
 $('chance').textContent=r.score+'%'
 $('night').textContent=fmt(selected,{weekday:'short',month:'short',day:'numeric'})+' · '+(r.live?'Forecast-assisted estimate':'Planning estimate')
 $('facts').innerHTML='<span>'+icon('kp')+' Kp '+(r.kp==null?'—':r.kp.toFixed(1))+'</span><span>'+icon('cloud')+' Clouds '+(r.cloud==null?'—':r.cloud+'%')+'</span><span>'+icon('moon')+' Moon '+Math.round(r.light*100)+'%</span>'
 $('month').textContent=fmt(first,{month:'long',year:'numeric'})
 let html='Mon Tue Wed Thu Fri Sat Sun'.split(' ').map(x=>'<div class="week">'+x+'</div>').join('')
 html+='<div></div>'.repeat((new Date(first).getUTCDay()+6)%7)
 for(let t=first;t<Date.UTC(y,m+1,1);t+=day){
 const v=estimate(t,index)
 html+='<button class="day '+(v.live?'dot':'')+'" data-date="'+t+'" aria-label="'+iso(t)+' viewing chance '+v.score+'%" aria-pressed="'+(selected===t)+'" style="'+color(v.score)+'">'+new Date(t).getUTCDate()+moon(v.phase)+'<b>'+v.score+'%</b></button>'
 }
 $('grid').innerHTML=html
 $('subtitle').textContent=fmt(selected,{weekday:'long',month:'long',day:'numeric'})+' · Local nights'
 $('ranking').innerHTML=rows.sort((a,b)=>b.score-a.score).map((v,j)=>'<button class="row" data-id="'+v.i+'" aria-pressed="'+(v.i===index)+'" style="'+color(v.score)+'"><em>'+(j+1)+'</em>'+flag(v.country)+'<span><b>'+v.name+'</b><small>'+v.country+'</small></span><strong>'+v.score+'%</strong></button>').join('')
 $('status').textContent=loading?'Checking cloud cover and geomagnetic activity…':(r.live?'• Forecast input available on marked nights. ':'')+(r.kp==null&&r.cloud==null?'No forecast for this night. Using assumed cloud cover and activity.':r.kp==null?'Using forecast clouds and typical activity.':r.cloud==null?'Using forecast Kp and assumed cloud cover.':'Using forecast clouds and Kp.')+' All percentages are approximate.'
}
function move(by){
 const d=new Date(selected),y=d.getUTCFullYear(),m=d.getUTCMonth()+by
 selected=Date.UTC(y,m,Math.min(d.getUTCDate(),new Date(Date.UTC(y,m+1,0)).getUTCDate()))
 render()
}
$('prev').onclick=()=>move(-1)
$('next').onclick=()=>move(1)
$('today').onclick=()=>{selected=today();render()}
$('place').onchange=e=>{index=+e.target.value;render()}
$('ranking').onclick=e=>{const b=e.target.closest('button');if(b){index=+b.dataset.id;render();if(innerWidth<=900)window.scrollTo(0,0)}}
$('grid').onclick=e=>{const b=e.target.closest('button');if(b){selected=+b.dataset.date;render();$('grid').querySelector('[aria-pressed=true]').focus({preventScroll:true})}}
$('info').onclick=()=>$('guide').showModal()
$('close').onclick=()=>$('guide').close()
async function get(url){
 const res=await fetch(url,{signal:AbortSignal.timeout(10000),cache:'no-store'})
 if(!res.ok)throw Error(res.status)
 return res.json()
}
async function refresh(){
 if(loading)return
 loading=true;render()
 const coords=k=>places.map(p=>p[k]).join(',')
 const weather=get('https://api.open-meteo.com/v1/forecast?latitude='+coords(2)+'&longitude='+coords(3)+'&hourly=cloud_cover&forecast_days=16&timeformat=unixtime').then(data=>data.map(({hourly:h})=>new Map(h.time.map((s,i)=>[s*1000,h.cloud_cover[i]]).filter(([,v])=>Number.isFinite(v)&&v>=0&&v<=100))))
 const space=get('https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json').then(data=>{
 const map=new Map()
 for(const row of data){
 const stamp=row.time_tag??row[0],value=row.kp??row.Kp??row[1]
 const t=Date.parse(String(stamp).replace(' ','T').replace(/Z?$/,'Z'))
 if(Number.isFinite(t)&&value!=null&&+value>=0&&+value<=9&&t>=Date.now()-3*hour)map.set(t,+value)
 }
 return map
 })
 const [w,s]=await Promise.allSettled([weather,space])
 clouds=w.value||[];activity=s.value||new Map()
 loading=false;render()
}
$('refresh').onclick=refresh
refresh()
