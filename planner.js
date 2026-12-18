globalThis.launchSavedAtlas=function(arr,GEO,storeKey,summary){
'use strict';
const MC=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const SS=['Dec – Feb','Mar – May','Jun – Aug','Sep – Nov'];
const RANGE={local:[6,13,32],day:[6,55,130],road:[8,170,580]};
function fold(s){return String(s??'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
function unpack(arr){return arr.map(([title,country,region,city,zone,theme,lists,note,url,lat,lon,kind,check,isle,cl,area,metro,areaType,outline,district,cityRef,nearKm,areaSource],k)=>{
 const id=k+1, tags=lists?lists.split(' / '):[], fav=tags.some(t=>/^(favorite places|favorites|favourites|starred places)$/i.test(t)), review=tags.includes('Been to')||tags.includes('No thanks'), risk=['Possible overlap','Near-identical pins'].includes(check);
 return {title,country,region,city,zone,theme,lists,note,url,lat,lon,kind,check,isle,cl,area,metro,areaType,outline,district,cityRef,nearKm,areaSource,id,fav,tags,review,risk,weight:(fav?4:0)+(note?2:0)+(lists?1:0)-(review?6:0),words:fold([title,country,region,city,area,district,areaType==='local'?'outside metro':areaType==='metro'?'metropolitan area':'',zone,theme,lists,note,id].join(' '))};
})}
const seq=Array.from({length:12},(_,i)=>i);
function highscore(t,r,mode){
 if(mode==='dry')return 100-r*.32-Math.abs(t-21)*.001;
 const d=Math.abs(t-({mild:21,cool:15,warm:28}[mode]||21));
 return 100-2*d-3*Math.max(0,d-4)-.15*Math.min(300,r);
}
function ranking(z){return seq.slice().sort((a,b)=>z[b]-z[a]||a-b).slice(0,3)}
function climate(D,mode){
 for(const p of D){
  p.score=p.cl?seq.map(i=>highscore(p.cl[0][i]/10,p.cl[1][i],mode)):null;
  p.best=p.cl?ranking(p.score):[];
  p.season=p.cl?SS[Math.floor(((p.best[0]+1)%12)/3)]:'Climate unavailable'
 }
}
function aggregate(arr){
 const sc=seq.map(()=>0),hits=seq.map(()=>0),temp=seq.map(()=>0),rain=seq.map(()=>0);let avail=0,note=0,fav=0;
 for(const p of arr){
  if(p.fav)fav++;if(p.note)note++;
  if(!p.cl)continue;
  avail++;for(let i=0;i<12;i++){sc[i]+=p.score[i];temp[i]+=p.cl[0][i]/10;rain[i]+=p.cl[1][i]}
  for(const i of p.best)hits[i]++
 }
 if(avail)for(let i=0;i<12;i++){sc[i]/=avail;temp[i]/=avail;rain[i]/=avail}
 return {sc,temp,rain,hits,avail,note,fav,best:avail?ranking(sc):[]};
}
function when(p,k){
 if(k===''||k==null)return true;
 if(k==='unknown')return !p.cl;
 if(String(k).startsWith('s'))return p.season===SS[+k.slice(1)];
 return p.best.includes(+k);
}
function filterRows(all,s,skip=''){
 const terms=fold(s.q).split(' ').filter(Boolean);
 return all.filter(p=>(skip==='zone'||!s.zone||p.zone===s.zone)&&(skip==='country'||!s.country||p.country===s.country)&&(skip==='region'||!s.region||p.region===s.region)&&(skip==='metro'||!s.metro||p.metro===s.metro)&&(skip==='city'||!s.city||p.city===s.city)&&(skip==='theme'||!s.theme||p.theme===s.theme)&&(skip==='list'||!s.list||p.tags.includes(s.list))&&(!s.fav||p.fav)&&(!s.notes||p.note)&&(!s.hide||!p.review)&&(!s.dup||p.risk)&&(!s.pins||p.kind==='Pin')&&(skip==='time'||when(p,s.time))&&terms.every(t=>t==='gta'?p.outline==='GTA':p.words.includes(t)));
}
const rad=Math.PI/180,fmt=new Intl.NumberFormat('en-US'),fnum=v=>fmt.format(v),az=new Intl.Collator('en',{sensitivity:'base',numeric:true});
function straight(a,b){
 if(a.lat==null||b.lat==null)return null;
 const h=Math.sin((a.lat-b.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((a.lon-b.lon)*rad/2)**2;
 return 12742.0176*Math.asin(Math.sqrt(Math.min(1,h)))
}
function mileage(arr){
 let total=0;
 for(let i=1;i<arr.length;i++){const x=straight(arr[i-1],arr[i]);if(x===null)return null;total+=x}
 return total;
}
function optimize(arr,fixed=true){
 if(arr.length<3||arr.some(p=>p.lat==null))return arr.slice();
 let pool=arr.slice(),path=[pool.shift()];
 while(pool.length){
  let imin=0,min=Infinity;for(let i=0;i<pool.length;i++){const d=straight(path.at(-1),pool[i]);if(d<min){min=d;imin=i}}
  path.push(...pool.splice(imin,1))
 }
 for(let pass=0;pass<6;pass++){
  let changed=false;
  for(let i=fixed?1:0;i<path.length-1;i++)for(let j=i+1;j<path.length;j++){
   const l=path[i-1],u=path[i],v=path[j],r=path[j+1];
   if((l?straight(l,u)-straight(l,v):0)+(r?straight(v,r)-straight(u,r):0)>.01){
    path.splice(i,j-i+1,...path.slice(i,j+1).reverse());changed=true
   }
  }
  if(!changed)break
 }
 return mileage(path)<mileage(arr)?path:arr.slice();
}
function splitBy(rows,key){const m=new Map();for(const p of rows){const z=key(p);if(!m.has(z))m.set(z,[]);m.get(z).push(p)}return m}
function major(arr,field){return [...splitBy(arr,p=>p[field])].sort((a,b)=>b[1].length-a[1].length)[0]?.[0]||''}
const showCity=p=>p.city;
function routeName(arr){
 const v=showCity(arr[0]),e=showCity(arr.at(-1));
 if(v!==e)return v+' to '+e;
 const th=major(arr,'theme'),k=arr.filter(p=>p.theme===th).length;
 if(k>=arr.length*.6)return v+' · '+th;
 return v+' · '+arr[0].title;
}
function makeRoutes(rows,scale){
 const [cap,hop,budget]=RANGE[scale],available=new Map(rows.filter(p=>p.lat!=null).map(p=>[p.id,p])),result=[],singles=rows.filter(p=>p.lat==null);
 function keep(m){return m.length>=2&&mileage(m)<=budget&&m.every((p,i)=>i===0||straight(m[i-1],p)<=hop)}
 function add(a,t){
  result.push({key:'R'+a.map(x=>x.id).join('-'),name:t||routeName(a),custom:!!t,items:a,dist:mileage(a),stat:aggregate(a)});
  a.forEach(p=>available.delete(p.id))
 }
 const groups=splitBy([...available.values()],p=>p.country+'@'+(p.isle??'unknown'+p.id));
 for(const pool of groups.values()){
  pool.sort((a,b)=>b.weight-a.weight||a.id-b.id);
  for(const seed of pool){
   if(!available.has(seed.id))continue;
   let rr=[seed],used=0;
   available.delete(seed.id);
   while(rr.length<cap){
    let metric=Infinity,choice=null,dd=0,atStart=false;
    for(const p of pool){
     if(!available.has(p.id))continue;
     if(p.risk&&rr.some(o=>o.risk&&straight(o,p)<5))continue;
     const a=straight(rr[0],p),b=rr.length>1?straight(rr.at(-1),p):a;
     const d=Math.min(a,b);if(d>hop||used+d>budget)continue;
     const v=d+(p.theme===seed.theme?0:Math.min(hop*.10,7));
     if(v<metric){choice=p;dd=d;metric=v;atStart=a<b}
    }
    if(!choice)break;
    if(atStart)rr.unshift(choice);else rr.push(choice);used+=dd;available.delete(choice.id)
   }
   if(rr.length>1){const better=optimize(rr,false);add(keep(better)?better:rr)}
   else singles.push(seed)
  }
 }
 return {result,singles};
}
function queryPlace(x){
 if(x.kind==='Pin')return x.lat+','+x.lon;
 return [x.title,x.region!=='Region unspecified'?x.region:'',x.country!=='Check location'?x.country:''].filter(Boolean).join(', ').replaceAll('|',' ')
}
function legs(items){
 const a=[];let i=0;
 while(i<items.length-1){
  let step=Math.min(4,items.length-i-1),url,pts;
  do {
   pts=items.slice(i,i+step+1).map(queryPlace);
   url='https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(pts[0])+'&destination='+encodeURIComponent(pts.at(-1))+(step>1?'&waypoints='+encodeURIComponent(pts.slice(1,-1).join('|')):'');
   if(url.length<=2000||step===1)break;step--;
  }while(step>0);
  a.push({first:i+1,last:i+step+1,url});i+=step;
 }
 return a
}

const $=id=>document.getElementById(id);
const D=unpack(arr);
const icons={
 explore:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17',
 route:'M7 5h10a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h10M7 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm15 14a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
 cal:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4M7 14h3m4 0h2m-9 3h3',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6m0-10v.5',
 lens:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
 bag:'M9 6V3h6v3M5 6h14q2 0 2 2v11q0 2-2 2H5q-2 0-2-2V8q0-2 2-2ZM8 7v13m8-13v13',
 dl:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 right:'M9 5l7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',down:'M12 3v18m-7-7 7 7 7-7',up:'M12 21V3m-7 7 7-7 7 7',
 add:'M12 4v16M4 12h16',yes:'m4 12 5 5L20 6',close:'M5 5l14 14M5 19 19 5',
 fit:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 1v6m11 5h-6m-5 11v-6M1 12h6',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',smaller:'M9 3v6H3m12-6v6h6m0 6h-6v6m-6 0v-6H3',
 pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2Q3 12 12 22q9-10 0-20',
 landmark:'M2 8 12 3l10 5v1H2Zm3 4v6m5-6v6m4-6v6m5-6v6M3 21h18',
 tree:'M12 2 5 11h3L3 18h18l-5-7h3ZM12 18v4',
 city:'M2 21h20M4 21V4h9v17m0-12h7v12M7 8h2m-2 4h2m-2 4h2m7-3h1m-1 4h1',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 link:'M13 4h7v7M20 4l-9 9M9 5H4v15h15v-5',
 heart:'M12 21C-9 6 8-2 12 7c4-9 21-1 0 14Z',filter:'M3 6h6m4 0h8M3 18h12m4 0h2M9 3v6m6 6v6M3 12h2m4 0h12M5 9v6',
 swap:'M8 3v18m-5-5 5 5 4-4m4 4V3m-4 4 4-4 5 5'
};
function ic(k,s=18){return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const action=(a,v='')=>' data-act="'+a+'" data-v="'+esc(v)+'"';
function but(a,t,cls='',v='',label='',off=false){return '<button'+action(a,v)+' class="'+cls+'"'+(label?' title="'+esc(label)+'" aria-label="'+esc(label)+'"':'')+(off?' disabled':'')+'>'+t+'</button>'}
const ext=(url,txt,cls='')=>'<a class="'+cls+'" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+txt+'</a>';
const opt=(k,v,sel)=>'<option value="'+esc(k)+'"'+(sel===String(k)?' selected':'')+'>'+esc(v)+'</option>';
const field=(k,label,list,highlight=false)=>'<label class="field'+(highlight&&S[k]?' set':'')+'"><span>'+esc(label)+'</span><select data-field="'+k+'">'+list.map(o=>opt(o[0],o[1],S[k])).join('')+'</select></label>';
const check=(k,v)=>'<label class="check"><input type="checkbox" data-field="'+k+'" '+(S[k]?'checked':'')+'>'+esc(v)+'</label>';
const unique=arr=>[...new Set(arr)].sort(az.compare);
const plural=(n,s,b=s+'s')=>fnum(n)+' '+(n===1?s:b);
const places=n=>plural(n,'place'),km=n=>n==null?'Distance unavailable':n<.05?'<0.1 km':fnum(n<10?Math.round(n*10)/10:Math.round(n))+' km';
const joinText=arr=>[...new Set(arr.filter(Boolean))].join(' · ');
const where=p=>joinText([p.nearKm>2?'Near '+p.city:p.city,p.region==='Region unspecified'?'':p.region,p.country]);
const climateLabel=st=>st.avail?st.best.slice().sort((a,b)=>a-b).map(k=>MC[k]).join(', '):'No climate data';
const groups=[['country','Country / area'],['zone','World region'],['region','State / region'],['metro','Metropolitan area'],['city','Nearby city'],['theme','Theme'],['season','Peak season'],['place','Individual places']];
const headings={country:'Countries & areas',zone:'World regions',region:'States & regions',metro:'Metropolitan areas',city:'Nearby cities',theme:'Themes',season:'Peak seasons',place:'Places'};
const profiles=[['mild','Mild days · 21°C'],['cool','Cool days · 15°C'],['warm','Warm days · 28°C'],['dry','Driest months']];
const scaleLabels=[['local','Local outings'],['day','Day trips'],['road','Road trips']];
const fields={zone:'',country:'',region:'',metro:'',city:'',theme:'',list:'',q:'',time:'',peak:'',fav:false,notes:false,hide:false,dup:false,pins:false};
const S={...fields,profile:'mild',scale:'local',view:'explore',group:'country',sort:'count',order:'name',routeSort:'picks',show:'routes',calendar:'month',calSort:'year',focusId:0,rkey:''};
const lists=unique(D.flatMap(p=>p.tags));

const byID=id=>D[id-1];
let trip={name:'My trip',ids:[]},undoTrip,historyStates=[],lastBrowse='explore';
function parsedTrip(t){
 if(!t||typeof t.name!=='string'||!Array.isArray(t.ids)||t.ids.some(id=>!Number.isInteger(id)||!byID(id)))throw Error('Invalid itinerary');
 return {name:t.name.slice(0,88),ids:[...new Set(t.ids)]}
}
let rows=[],cards=[],routes={result:[],singles:[]},selectedRoute=null,displayed=[],activeStat,activeLabel='',activeItems=[],limit=55,calendarRows=[],rollType='',routeCache=null;
const parts=new Map();for(const [country,b,r] of GEO.land)if(!parts.has(country))parts.set(country,[b,r]);
const shapeCache=new Map();
function silhouette(name){
 if(!parts.has(name))return ic('globe',25);
 if(shapeCache.has(name))return shapeCache.get(name);
 if(parts.get(name)[1].length<6)return ic('globe',25);
 const [[w,s,e,n],ring]=parts.get(name),k=Math.max(.24,Math.cos((n+s)*rad/2)),f=38/Math.max((e-w)*k,n-s,.001);
 let prev=[-100,0],path='';
 for(const [u,v] of ring){let x=+(21+(u-(e+w)/2)*k*f).toFixed(1),y=+(21-(v-(n+s)/2)*f).toFixed(1);if(Math.abs(prev[0]-x)+Math.abs(prev[1]-y)>.55){path+=(path?'L':'M')+x+' '+y;prev=[x,y]}}
 const svg='<svg viewBox="0 0 42 42" width="36" height="36" aria-hidden="true"><path fill="currentColor" stroke="currentColor" stroke-width=".45" d="'+path+'Z"/></svg>';
 shapeCache.set(name,svg);return svg
}
function themeIcon(t){return /Park|Landscape|Coast/.test(t)?'tree':/Temple|Fort|Museum|Archaeology|Buildings/.test(t)?'landmark':/Towns/.test(t)?'city':'pin'}
function options(arr,key,top){
 const c=splitBy(arr,p=>p[key]);
 return [['',top],...[...c.keys()].sort(az.compare).map(a=>[a,a+' ('+fnum(c.get(a).length)+')'])];
}
const metroNames=new Map(D.map(p=>[p.metro,p.area]));
const statusLabels={metro:'Metro',local:'Outside metro',named:'By name',review:'Check location'};
const activeArea=()=>metroNames.get(S.metro)||'';
const areaLabel=mode=>'<span class="status '+mode+'">'+statusLabels[mode]+'</span>';
function metroOptions(rows){
 const bins=splitBy(rows,p=>p.metro);
 let html=opt('','All metro & local areas',S.metro);
 for(const [mode,name]of [['metro','Metropolitan areas'],['local','Outside metro'],['named','Local areas by name'],['review','Check location']]){
  const items=[...bins.values()].filter(a=>a[0].areaType===mode).sort((a,b)=>az.compare(a[0].area,b[0].area)||az.compare(a[0].region,b[0].region));
  if(!items.length)continue;
  html+='<optgroup label="'+name+'">'+items.map(arr=>{
   const p=arr[0],extra=!S.region&&mode==='local'&&p.region!=='Region unspecified'?' · '+p.region:'';
   return opt(p.metro,p.area+extra+' ('+fnum(arr.length)+')',S.metro)
  }).join('')+'</optgroup>';
 }
 return '<label class="field'+(S.metro?' set':'')+'"><span>Metropolitan area</span><select data-field="metro">'+html+'</select></label>';
}
function sidebar(){
 const a=S.zone?D.filter(p=>p.zone===S.zone):D,b=S.country?a.filter(p=>p.country===S.country):a,c=S.region?b.filter(p=>p.region===S.region):b;
 $('q').value=S.q;
 $('location').innerHTML=field('zone','World region',options(D,'zone','All world regions'),true)+field('country','Country or area',options(a,'country','All countries & areas'),true)+field('region','State, province or region',options(b,'region','All regions').map(([k,t])=>[k,t.replace('Region unspecified','Other locations')]),true)+((S.country||S.region||S.metro)?metroOptions(c):'')+field('city','Nearby city',options(S.metro?c.filter(p=>p.metro===S.metro):c,'city','All cities & localities'),true);
 $('options').innerHTML=field('theme','Theme',options(D,'theme','All themes'),true)+field('list','Saved list',[['','Any list'],...lists.map(k=>[k,k])],true);
 $('checks').innerHTML=(D.some(p=>p.fav)?check('fav','Favorites only'):'')+(D.some(p=>p.note)?check('notes','With my notes'):'')+(D.some(p=>p.review)?check('hide','Hide Been to & No thanks'):'')+check('pins','Coordinate pins only');
 $('weather').innerHTML=field('profile','Weather preference',profiles)+field('time','Travel month or peak season',[['','Any time'],...MN.map((v,i)=>[String(i),v]),...SS.map((v,i)=>['s'+i,'Peak in '+v]),['unknown','Climate unavailable']],true);
 if(S.peak)$('weather').innerHTML+=but('clearpeak','Peak in '+esc(S.peak)+' '+ic('close',13),'badge');
}
function nav(){
 $('tabs').innerHTML=[['explore','Explore','explore'],['routes','Routes','route'],['when','When to go','cal']].map(([a,b,c])=>but('tab',ic(c,19)+b,S.view===a?'current':'',a)).join('');
 $('tripButton').innerHTML=ic('bag',17)+'My trip <span>'+trip.ids.length+'</span>';
 $('tripButton').className=S.view==='trip'?'active':'';
 $('filterMobile').innerHTML=ic('filter',16)+'Filters'+(Object.keys(fields).filter(k=>S[k]).length?' · '+Object.keys(fields).filter(k=>S[k]).length:'');
}
function scoped(p,k){
 if(k==='region')return JSON.stringify([p.country,p.region]);
 if(k==='city')return JSON.stringify([p.country,p.city]);
 return p[k]
}
function groupCards(arr){
 const out=[];
 for(const a of splitBy(arr,p=>scoped(p,S.group)).values()){
  let p=a[0],name=p[S.group],sub='';
  if(S.group==='country')sub=unique(a.map(p=>p.zone)).join(' / ');
  if(S.group==='region'){sub=p.country;if(name==='Region unspecified')name='Other locations'}
  if(S.group==='metro'){
   name=p.area;
   const areas=unique(a.map(z=>z.region).filter(r=>r!=='Region unspecified'));
   const locations=uniqueTop(a.filter(z=>z.city!==name&&!['Regional reference','Area reference'].includes(z.cityRef)),'city');
   const caption=S.region?locations.join(', '):areas.length===1?areas[0]:areas.length>1?plural(areas.length,'region'):'';
   sub=joinText([caption,S.country?'':p.country]);
  }
  if(S.group==='city')sub=joinText([new Set(a.map(z=>z.region)).size===1&&p.region!=='Region unspecified'?p.region:'',p.country]);
  if(['theme','zone','season'].includes(S.group))sub=plural(new Set(a.map(p=>p.country)).size,'country / area','countries & areas');
  const stat=aggregate(a);
  const mode=S.group==='metro'?p.areaType:S.group==='city'&&a.every(r=>r.areaType===p.areaType)?p.areaType:'';
  out.push({name,sub,items:a,stat,mode});
 }
 const cmp=(a,b)=>az.compare(a.name,b.name)||az.compare(a.sub,b.sub);
 return out.sort((a,b)=>S.sort==='name'?cmp(a,b):S.sort==='rare'?a.items.length-b.items.length||cmp(a,b):S.sort==='peak'?(a.stat.best[0]??12)-(b.stat.best[0]??12)||cmp(a,b):(S.sort==='fav'?b.stat.fav-a.stat.fav:0)||b.items.length-a.items.length||cmp(a,b));
}
function sortPlaces(a){
 return a.slice().sort((p,q)=>S.order==='id'?p.id-q.id:(S.order==='fav'?+q.fav-+p.fav:S.order==='notes'?+!!q.note-+!!p.note:S.order==='peak'?(p.best[0]??12)-(q.best[0]??12):S.order==='country'?az.compare(p.country,q.country)||az.compare(p.region,q.region):S.order==='fit'?(q.score?.[Number(S.time)]??-999)-(p.score?.[Number(S.time)]??-999):0)||az.compare(p.title,q.title)||p.id-q.id)
}
const monthActive=()=>/^\d+$/.test(S.time);
function orderField(){if(S.order==='fit'&&!monthActive())S.order='name';return field('order','Sort by',[['name','Name A–Z'],['country','Country, region'],['fav','Favorites first'],['notes','Notes first'],['id','Original order'],['peak','Peak month'],...(monthActive()?[['fit','Best weather fit']]:[])])}
function sortedRoutes(){
 const key=S.scale+'#'+S.profile+'#'+rows.map(p=>p.id).join(',');
 if(!routeCache||routeCache.key!==key)routeCache={key,...makeRoutes(rows,S.scale)};
 let result=routeCache.result.slice(),singles=routeCache.singles;
 result.sort((a,b)=>S.routeSort==='picks'?0:(S.routeSort==='short'?a.dist-b.dist:S.routeSort==='long'?b.dist-a.dist:S.routeSort==='stops'?b.items.length-a.items.length:S.routeSort==='fav'?b.stat.fav-a.stat.fav:S.routeSort==='peak'?(a.stat.best[0]??12)-(b.stat.best[0]??12):S.routeSort==='country'?az.compare(a.items[0].country,b.items[0].country)||az.compare(a.items[0].region,b.items[0].region):0)||az.compare(a.name,b.name)||a.dist-b.dist);
 routes={result,singles};
}
function calendarCards(){
 const seasonal=S.calendar==='season',a=seasonal?SS:MN;
 let out=a.map((name,i)=>{
  let key=(seasonal?'s':'')+i,items=calendarRows.filter(p=>when(p,key)),sub=Array.from(splitBy(items,p=>p.country)).sort((a,b)=>b[1].length-a[1].length).slice(0,3).map(x=>x[0]).join(' · ');
  if(new Set(items.map(p=>p.country)).size===1)sub=uniqueTop(items,'region').join(' · ');
  return {name,key,items,sub,i}
 });
 if(S.calSort==='count')out.sort((a,b)=>b.items.length-a.items.length);
 const unknown=calendarRows.filter(p=>!p.cl);if(unknown.length)out.push({name:'Climate unavailable',key:'unknown',items:unknown,sub:'Keep these in view',i:-1});
 return out;
}
function uniqueTop(a,k){return Array.from(splitBy(a,p=>p[k])).sort((a,b)=>b[1].length-a[1].length).slice(0,3).map(x=>x[0])}
const tile=(k,cls='')=>'<span class="tile '+cls+'">'+k+'</span>';
const textTile=(title,sub,hint='')=>'<span class="txt"><strong>'+title+'</strong>'+(sub?'<span class="small">'+sub+'</span>':'')+(hint?'<span class="micro">'+hint+'</span>':'')+'</span>';
const qty=(n,s='place')=>'<span class="total">'+fnum(n)+'<small>'+s+(n===1?'':'s')+'</small></span>';
const right='<span class="chev">'+ic('right',16)+'</span>';
const item=(content,sel=false,cls='')=>'<div class="item '+(sel?'sel ':'')+cls+'">'+content+'</div>';
function tripToggle(p,full=false){
 const inTrip=trip.ids.includes(p.id),t=inTrip?'Remove from trip':'Add to trip';
 return but('toggle',ic(inTrip?'yes':'add',full?16:18)+(full?t:''),full?'btn':'round'+(inTrip?' on':''),p.id,t+' · '+p.title);
}
function drawCard(x,i){
 if(rollType==='group'){
  const logo=S.group==='country'?silhouette(x.name):ic(S.group==='zone'?'globe':S.group==='region'?'explore':['metro','city'].includes(S.group)?(x.mode==='local'?'tree':x.mode==='named'?'pin':x.mode==='review'?'info':'city'):S.group==='theme'?themeIcon(x.name):'sun',23);
  const fav=S.sort==='fav'?plural(x.stat.fav,'favorite'):'',hint=joinText([x.sub,fav]);
  const mode=x.mode,tag=mode&&(S.group==='metro'||mode!=='metro')?areaLabel(mode):'';
  return item(but('group',tile(logo,mode)+textTile(esc(x.name),tag+(hint&&tag?' ':'')+esc(hint),ic('cal',13)+' '+climateLabel(x.stat))+qty(x.items.length)+right,'itemMain',i),false,mode?'areaRow '+mode:'');
 }
 if(rollType==='route'){
  const p=x.items[0],reg=major(x.items,'region'),intro=joinText([S.country||S.routeSort==='country'?reg==='Region unspecified'?'':esc(reg):'',S.country?'':esc(p.country),esc(km(x.dist))+' direct']);
  return item(but('route',tile(ic('route',22),x.custom?'warm':'route')+textTile(esc(x.name),intro,climateLabel(x.stat))+qty(x.items.length,'stop')+right,'itemMain',i),x.key===S.rkey);
 }
 if(rollType==='cal'){
  const pct=100*x.items.length/(calendarRows.length||1);
  const logo=x.i<0?tile(ic('info',21)):S.calendar==='season'?tile(ic('sun',22),'warm'):'<span class="monthTile"><small>'+String(x.i+1).padStart(2,'0')+'</small><b>'+MC[x.i]+'</b></span>';
  return item(but('period',logo+textTile(esc(x.name),esc(x.sub)||'No matches','<span class="monthFill"><i style="width:'+pct+'%"></i></span>')+qty(x.items.length)+right,'itemMain',x.key,'',!x.items.length),S.time===x.key);
 }
 const p=x,t=rollType==='trip',icon=t?tile(i+1,'num'):tile(ic(themeIcon(p.theme),21),p.areaType!=='metro'?p.areaType:p.fav?'warm':'');
 let label=(p.fav?'<span class="heart">'+ic('heart',15)+'</span> ':'')+esc(p.title);
 let hint=t?(i?esc(km(straight(cards[i-1],p)))+' from previous':'Starting stop'):climateLabel({best:p.best,avail:p.cl})+(p.note?' · Has note':'');
 let buttons=t?'<div class="stopActions">'+but('moveup',ic('up',15),'round',i,'Move up',!i)+but('movedown',ic('down',15),'round',i,'Move down',i===cards.length-1)+but('toggle',ic('close',15),'round',p.id,'Remove stop')+'</div>':tripToggle(p);
 return item(but('place',icon+textTile(label,(p.areaType==='metro'||t?'':areaLabel(p.areaType)+' ')+esc(where(p)),hint),'itemMain',p.id)+buttons,S.focusId===p.id,t?'tripRow':'');
}
function drawRows(keep=false){
 if(hoverArea){hoverArea=null;requestMap()}
 const el=$('roll'),pos=keep?el.scrollTop:0;
 let content=cards.slice(0,limit).map(drawCard).join('');
 if(!cards.length||(!calendarRows.length&&rollType==='cal')){
  if(rollType==='place'&&S.view==='routes'&&routes.result.length&&!routes.singles.length){
   el.innerHTML='<div class="empty">'+ic('yes',34)+'<h3>Every stop has a route</h3>'+but('switchroutes','See routes','btn','routes')+'</div>';el.scrollTop=0;return;
  }
  let empty=rollType==='trip'?'Choose stops for your trip':rollType==='route'&&rows.length?'No routes at this range':'No matches';
  let desc=rollType==='trip'?'Add individual stops from Explore, or add a whole route. Your filters won’t remove stops from this list.':rollType==='route'&&rows.length?'Try a wider range or browse the remaining places.':'Try removing a filter or changing the search.';
  content='<div class="empty">'+ic(rollType==='trip'?'bag':'lens',35)+'<h3>'+empty+'</h3><p>'+desc+'</p>'+(rollType==='trip'?but('tab','Explore places','primary','explore'):rollType==='route'&&rows.length?but('singles','Show individual stops','btn'):but('reset','Clear filters','btn'))+'</div>';
 }
 if(cards.length>limit)content+=but('more','Show '+fnum(Math.min(55,cards.length-limit))+' more '+ic('down',15),'more');
 el.innerHTML=content;el.scrollTop=pos;
}
function heading(t,sub,tools,expl='',footer=''){
 const back=historyStates.length&&S.view!=='trip'?but('back',ic('back',15)+'Back','plain back'):'';
 const dl=but('export',ic('dl',20),'round','','Export '+(S.view==='trip'?'trip':'results'),!(S.view==='trip'?trip.ids.length:S.view==='when'?calendarRows.length:rows.length));
 $('bar').innerHTML=back+'<div class="rowflex"><h1>'+esc(t)+'</h1>'+dl+'</div><div class="sub">'+esc(sub)+'</div>'+(tools?'<div class="toolsrow">'+tools+'</div>':'')+(expl?'<div class="explain">'+expl+'</div>':'');
 $('actions').innerHTML=footer;
}
function listing(keep=false){
 rows=filterRows(D,S);if(S.peak)rows=rows.filter(p=>p.season===S.peak);
 selectedRoute=null;
 let line=joinText([S.city,activeArea(),S.region==='Region unspecified'?'':S.region,S.country,S.zone,S.theme,S.list,S.time?(monthActive()?MN[+S.time]:S.time==='unknown'?'Climate unavailable':SS[+S.time.slice(1)]):'',S.peak?'Peak in '+S.peak:'']);
 let total=places(rows.length);
 if(S.view==='explore'){
  let isPlace=S.group==='place';rollType=isPlace?'place':'group';
  cards=isPlace?sortPlaces(rows):groupCards(rows);
  let label=headings[S.group],count=isPlace?'':fnum(cards.length)+' '+(cards.length===1?'group':'groups');
  if(S.group==='country'&&cards.some(x=>x.name==='Check location'))count=plural(cards.find(x=>x.name==='Check location').items.length,'place')+' to locate';
  const sort=isPlace?orderField():field('sort','Sort by',[['count','Most places'],['name','Name A–Z'],['rare','Fewest places'],['fav','Most favorites'],['peak','Peak month']]);
  let explain=esc(line);
  if(S.group==='metro'&&cards.length){
   const n=cards.filter(x=>x.mode==='metro').length,l=cards.filter(x=>x.mode==='local').length;
   count=joinText([n?plural(n,'metro'):'',l?plural(l,'local area'):'',cards.length-n-l?fnum(cards.length-n-l)+' to check':'']);
  }
  if(S.metro&&S.region&&rows[0]?.areaType==='metro'){
   const across=filterRows(D,S,'region').filter(p=>!S.peak||p.season===S.peak);
   if(across.length>rows.length)explain+=' '+but('allmetro','See all '+places(across.length)+' across this metro','plain wholeArea');
  }
  heading(label,joinText([total,count]),field('group','Group by',groups)+sort,explain,(!isPlace?but('showplaces','List all matches','plain'):but('grouped',S.metro?'Group by nearby city':S.region?'Group by metro':S.country?'Group by region':'Group by country','plain'))+but('tab',ic('route',16)+'Build routes','plain','routes'));
  displayed=rows;
 }else if(S.view==='routes'){
  sortedRoutes();
  if(!keep&&!routes.result.length&&S.show==='routes'&&rows.length)S.show='singles';
  let list=S.show==='singles';rollType=list?'place':'route';
  cards=list?sortPlaces(routes.singles):routes.result;
  if(!list){selectedRoute=routes.result.find(r=>r.key===S.rkey)||routes.result[0]||null;S.rkey=selectedRoute?.key||''}
  let [cap,hop,budget]=RANGE[S.scale];
  const sort=list?orderField():field('routeSort','Sort routes',[['picks','Suggested'],['country','Country, region'],['short','Shortest first'],['long','Longest first'],['stops','Most stops'],['fav','Most favorites'],['peak','Peak month'],['alpha','Name A–Z']]);
  const show=but('switchroutes',plural(routes.result.length,'route'),'plain '+(!list?'chosen':''),'routes')+but('switchroutes',plural(routes.singles.length,'single stop'),'plain '+(list?'chosen':''),'singles');
  heading(list?'Individual stops':'Travel routes',joinText([total,line]),field('scale','Route range',scaleLabels)+sort,(list?'These places are outside the suggested routes.':cap+' stops max · Up to '+hop+' km per leg and '+budget+' km total, measured in straight lines.'),show);
  displayed=list?routes.singles:(selectedRoute?.items||[]);
 }else if(S.view==='when'){
  calendarRows=filterRows(D,S,'time');rollType='cal';cards=calendarCards();
  let desc=S.calendar==='month'?'Each place counts in its three highest-ranked months. Choose a month to explore those places.':'Each place counts once, in the season of its top month. Choose a season to see the places.';
  heading('When to go',joinText([places(calendarRows.length),S.city||activeArea()||S.region||S.country||S.zone||'All areas']),field('calendar','Compare',[['month','Months'],['season','Three-month seasons']])+field('calSort','Sort by',[['year','Calendar order'],['count','Most places']]),desc,but('about','How it works','plain')+'<span>All dates compared</span>');
  displayed=calendarRows;
 }else{
  rollType='trip';cards=trip.ids.map(byID);displayed=cards;
  let unavailable=cards.some(p=>p.lat==null);
  $('bar').innerHTML=but('tab',ic('back',16)+'Return to browsing','plain back',lastBrowse)+'<div class="rowflex"><input id="tripTitle" type="text" maxlength="88" aria-label="Trip name" placeholder="My trip" value="'+esc(trip.name)+'">'+but('export',ic('dl',20),'round','','Export trip',!cards.length)+'</div><div class="sub">'+plural(cards.length,'stop')+(cards.length>1?' · '+esc(km(mileage(cards)))+' direct':'')+'</div><div class="toolbar">'+but('shorten',ic('route',16)+'Shorten','btn','','Keep first stop and try a shorter order',cards.length<3||unavailable||cards.length>350)+but('reverse',ic('swap',16)+'Reverse','btn','','',cards.length<2)+but('clear','Clear','btn','','',!cards.length)+but('restore','Import','btn')+'</div><div class="explain">'+(unavailable?'A stop has no location. Reorder manually.':cards.length>350?'Shorten supports up to 350 stops.':'Shorten keeps the first stop fixed.')+' Filters apply while browsing.</div>';
  $('actions').innerHTML='<span>'+'This tab only'+'</span>'+but('export',ic('dl',16)+'Save trip','plain','','',!cards.length);
 }
 drawRows(keep);
}

let toastTimer;
function toast(t,undo=false){
 clearTimeout(toastTimer);$('toast').innerHTML=esc(t)+(undo?but('undo','Undo'):'');$('toast').hidden=false;
 toastTimer=setTimeout(()=>$('toast').hidden=true,undo?6700:3100);
}
function modal(title,html){
 const el=$('modal');el.innerHTML='<div class="rowflex"><h2 id="dialog-title">'+esc(title)+'</h2>'+but('close',ic('close'),'round','','Close')+'</div>'+html;el.setAttribute('aria-labelledby','dialog-title');
 if(!el.open)el.showModal();el.scrollTop=0;
}
function about(){
 const plotted=D.filter(p=>p.lat!=null).length;
 modal('About Saved Atlas','<p>'+esc(summary)+'</p>'+
 '<h3>Your lists stay in this tab</h3><p>The file and your trip are processed in browser memory. Download a trip backup to keep your plan. Restore it with the same lists in the same order. Use <b>New list</b> or refresh the page to clear the current session. External links open only when you select them.</p>'+
 '<h3>Import another list</h3><p>Open '+ext('https://takeout.google.com/','Google Takeout')+', choose <b>Deselect all</b>, then check <b>Saved</b>. Skip both Maps sections. Choose Next step and Create export. Download the ZIP or choose CSV files inside Takeout/Saved.</p>'+
 '<h3>Reading your map</h3><p>'+fnum(plotted)+' of '+places(D.length)+' have coordinates. Some points are estimates decoded from Maps links or the centre of a map view. Links without usable coordinates remain under Check location. Open the saved link to verify a place.</p>'+
 '<p>Choose a country, region, then a metropolitan or local area. You can switch to Nearby city at any time. Green marks indicate metro areas. Red outlines identify places outside metros. Blue-gray clusters combine both. We estimate towns within 35 km and use districts or regions for remote places.</p>'+
 '<p>Local results follow simplified boundaries. Canada uses 2021 census areas, with the Greater Toronto Area covering Toronto, Durham, Halton, Peel and York. The U.S. uses 2024 statistical areas. Elsewhere we estimate urban areas using GHS-FUA 2015.</p>'+
 '<h3>When to go</h3><p>Each place counts in its three strongest months and the season of its best month. Scores favor your selected daytime temperature and lower precipitation. Monthly estimates use the closest available NOAA CPC land cell within 80 km, averaged over 1991–2020. Weather varies within each half-degree cell, especially in mountains. No forecast or crowd data is included.</p>'+
 '<h3>Routes</h3><p>Routes group places by straight-line distance and similar themes. Check actual roads, travel times, ferries, borders and access. Selecting Directions sends the chosen stops to Google Maps.</p>'+
 '<p>'+ext('https://github.com/Khayoon/saved-atlas#data-and-credits','Data sources and credits')+'</p>');
}
const average=n=>Math.round(n);
function weatherText(a,i){
 return MN[i]+' · '+average(a.temp[i])+'°C avg high · '+average(a.rain[i])+' mm precipitation';
}
function chart(arr,label,detail=false){
 const a=aggregate(arr);activeStat=a;activeItems=arr;activeLabel=label;
 if(!a.avail)return '<div class="weatherbox"><h3>Monthly weather</h3><div class="hint">No local climate estimate for '+(arr.length===1?'this place.':'these places.')+'</div></div>';
 const main=arr.length===1?'Best months for this place':detail?'Best months for this route':'Places by travel month';
 const count=!detail&&arr.length>1,top=count?ranking(a.hits):a.best,scale=count?Math.max(...a.hits,1):Math.max(...a.sc)-Math.min(...a.sc)||1;
 const sample=a.avail===arr.length?'':(' · '+fnum(arr.length-a.avail)+' without data');
 const headline=top.filter(k=>!count||a.hits[k]).slice().sort((x,y)=>x-y).map(i=>MC[i]).join(', ');
 const profile=profiles.find(x=>x[0]===S.profile)[1],hint=count?'Each bar counts places with that month in their top three.':'Taller bars mean a better match. Labels show average highs in °C.';
 let body='<div class="weatherbox"><div class="rowflex"><h2>'+main+'</h2>'+but('climate',ic('cal',15)+'Monthly data','plain')+'</div><div class="hint">'+(count?'Most matches in ':'')+'<b>'+headline+'</b> · '+but('profile',profile,'plain profileLink')+sample+'</div><div class="chart">';
 for(const i of seq){
  const size=count?a.hits[i]/scale:(a.sc[i]-Math.min(...a.sc))/scale,txt=weatherText(a,i)+(count?' · '+places(a.hits[i]):'');
  const marker=String(i)===S.time?' marked':'';
  const val=count?(a.hits[i]>999?(a.hits[i]/1000).toFixed(1)+'k':fnum(a.hits[i])):average(a.temp[i])+'°';
  body+='<button class="mcol'+(top.includes(i)?' best':'')+marker+'"'+action(count?'period':'climate',i)+' data-hint="'+esc(txt)+'" title="'+esc(txt)+'" aria-label="'+esc((count?'Explore ':'Details for ')+txt)+'"'+(count&&!a.hits[i]?' disabled':'')+'><span class="value">'+val+'</span><span class="rod" style="height:'+Math.round((count?2:6)+size*51)+'px"></span><span class="ml">'+MC[i]+'</span></button>';
 }
 return body+'</div><div class="wxpreview" data-default="'+esc(hint)+'">'+hint+'</div></div>';
}
function climateTable(){
 const a=activeStat;if(!a?.avail)return;
 let t='<p><b>'+esc(activeLabel)+'</b> · '+places(a.avail)+' with data.</p><p>Green rows show the highest average weather scores. Matches count how many places rank that month in their top three.</p><table><thead><tr><th>Month</th><th>Avg high</th><th>Precip.</th><th>Matches</th></tr></thead><tbody>';
 for(const i of seq)t+='<tr class="'+(a.best.includes(i)?'good':'')+'"><td>'+MN[i]+'</td><td>'+a.temp[i].toFixed(1)+'°C</td><td>'+average(a.rain[i])+' mm</td><td>'+fnum(a.hits[i])+'</td></tr>';
 modal('Monthly climate',t+'</tbody></table><p>'+esc(profiles.find(p=>p[0]===S.profile)[1])+' · '+ext('https://psl.noaa.gov/data/gridded/data.cpc.globaltemp.html','NOAA CPC, 1991–2020')+'</p>'+but('about','How months are ranked','plain'));
}
function areaDetail(p){
 const aboutCity=p.nearKm!=null?'About '+km(p.nearKm)+' from '+p.city+' in a straight line':p.cityRef==='City reference'?'':p.cityRef;
 const note=joinText([p.areaSource,p.district!==p.area&&p.district!==p.city?p.district:'',aboutCity]);
 return '<div class="areaDetail">'+areaLabel(p.areaType)+(p.areaType==='review'?'':' <strong>'+esc(p.area)+'</strong>')+'<div class="small">'+esc(note)+'</div></div>';
}
function placeDetail(p){
 let badges=[p.theme,...p.tags].map(k=>'<span class="badge">'+esc(k)+'</span>').join('');
 if(p.check)badges+='<span class="badge orange">'+esc(p.check)+'</span>';
 const source=p.kind==='Pin'?'Coordinates in your export':p.kind==='Link estimate'?'Approximate position from Maps link':p.kind==='Map view'?'Map centre only. Verify in Maps.':'This link has no usable coordinates. Check it in Maps.';
 return '<div class="toptext"><h2>'+esc(p.title)+'</h2>'+but('unfocus',ic('close'),'round','','Close place')+'</div><div class="sub">'+esc(where(p))+'</div>'+areaDetail(p)+'<div class="tags">'+badges+'</div>'+
 (p.note?'<div class="quoted">'+esc(p.note)+'</div>':'')+
 '<div class="ctas">'+ext(p.url,'Open in Maps '+ic('link',15),'primary')+tripToggle(p,true)+'</div>'+
 '<div class="small">#'+p.id+' · '+source+'</div><div class="divider"></div>'+chart([p],p.title,true);
}
function pathway(a,t){
 if(!a.length)return '<h2>Build a trip</h2><p class="hint">Choose a country, find a route and add the stops you like. Your route and weather comparison will appear here.</p>';
 const isTrip=S.view==='trip',inTrip=a.every(p=>trip.ids.includes(p.id));
 const regions=unique(a.map(p=>p.region).filter(x=>x!=='Region unspecified')),countries=unique(a.map(p=>p.country));
 let summary=joinText([regions.length===1?regions[0]:'',countries.length===1?countries[0]:plural(countries.length,'country','countries'),plural(a.length,'stop'),a.length>1?km(mileage(a))+' direct':'']);
 let html='<div class="toptext"><h2>'+esc(t)+'</h2>'+but('tripMD',ic('dl',19),'round','','Download this itinerary')+'</div><p class="sub">'+esc(summary)+'</p>';
 if(!isTrip)html+='<div class="ctas">'+(inTrip?but('trip',ic('yes',16)+'See in My trip','primary'):but('addroute',ic('add',16)+'Add route to trip','primary'))+but('routeReverse',ic('swap',15)+'Reverse','btn')+'</div>';
 if(a.length>1)html+='<p class="hint">Lines show approximate distances. Confirm the names and route in Maps.</p><div class="ctas">'+legs(a).map(o=>ext(o.url,'Directions '+o.first+'–'+o.last+' '+ic('link',14),'dirlink')).join('')+'</div>';
 if(!isTrip)html+='<ol class="itinerary">'+a.map((p,i)=>'<li><span class="dotNum">'+(i+1)+'</span><div class="txt">'+but('place',esc(p.title),'plain stoplink',p.id)+'<div class="small">'+esc(joinText([showCity(p),i?km(straight(a[i-1],p))+' from previous':'Start']))+' · '+ext(p.url,'Maps '+ic('link',12))+'</div></div>'+tripToggle(p)+'</li>').join('')+'</ol>';
 return html+'<div class="divider"></div>'+chart(a,t,true);
}
function inspect(keep=false){
 const el=$('inspector'),scroll=keep?el.scrollTop:0;
 let p=byID(S.focusId),path=S.view==='trip'||!!selectedRoute,arr=displayed;
 let label=S.city||activeArea()||S.region||S.country||S.zone||S.theme||S.list||'Matching places';
 el.className=p||path?'detail':'';
 if(p)el.innerHTML=placeDetail(p);
 else if(path)el.innerHTML=pathway(arr,S.view==='trip'?trip.name||'My trip':selectedRoute.name);
 else if(arr.length)el.innerHTML=chart(arr,label)+'<div class="footrow"><span class="small">'+fnum(arr.filter(x=>x.fav).length)+' favorites · '+fnum(arr.filter(x=>x.note).length)+' with notes</span>'+but('tab',S.view==='when'?'Explore places '+ic('right',14):'Compare seasons '+ic('right',14),'plain',S.view==='when'?'explore':'when')+'</div>';
 else el.innerHTML='<h2>No places in view</h2><p class="hint">Try another filter or clear your search.</p>';
 el.scrollTop=scroll;
 const mapArr=p&&!path?[p]:arr;
 applyMap(mapArr,path,p,keep);
}
function render(keep=false,side=true){
 if(side)sidebar();
 nav();listing(keep);inspect(keep);
}
function openCluster(items){
 let a=items.slice().sort((p,q)=>az.compare(p.title,q.title));
 modal(places(a.length)+' in this area',a.map(p=>but('pick',ic('pin',17)+textTile(esc(p.title),esc(where(p))),'ctaItem',p.id)).join(''));
}
function download(filename,content,mime){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type:mime+';charset=utf-8'}));
 a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),6000);
}
const safeFilename=s=>s.replace(/[^\p{N}\p{L} _-]+/gu,'').trim().slice(0,70)||'Travel';
const CSV=rows=>'\uFEFF'+rows.map(row=>row.map(c=>{
 let v=String(c??'');if(typeof c==='string'&&/^[\s\x00-\x1F]*[=+@-]/.test(c))v="'"+v;
 return '"'+v.replaceAll('"','""')+'"'
}).join(',')).join('\r\n');
function record(p,g='',i='',step=''){
 return [g,i,step,p.id,p.title,p.zone,p.country,p.region,p.city,p.area,statusLabels[p.areaType],p.district,p.cityRef,p.nearKm??'',p.areaSource,p.theme,p.lists,p.note,...[0,1,2].map(i=>MN[p.best[i]]||''),p.season,profiles.find(k=>k[0]===S.profile)[1],p.kind,p.check,p.url]
}
function csvExport(){
 let records=[['Group or route','Stop','Direct km from previous','ID','Place','World region','Country or area','Region','Nearby city','Metropolitan or local area','Area type','District or county','City reference','Distance to locality (km)','Area reference','Theme','Other lists','My note','Best month','2nd month','3rd month','Peak season','Preference','Location basis','Check','Original Maps link']];
 function addRoute(a,title){a.forEach((p,i)=>{let d=i?straight(a[i-1],p):null;records.push(record(p,title,i+1,d===null?'':+d.toFixed(2)))})}
 if(rollType==='trip')addRoute(cards,trip.name);
 else if(S.view==='routes'){routes.result.forEach((r,i)=>addRoute(r.items,(i+1)+' · '+r.name));sortPlaces(routes.singles).forEach(p=>records.push(record(p,'Single stop')))}
 else if(rollType==='group')for(const g of cards)for(const p of g.items)records.push(record(p,g.name));
 else if(rollType==='cal')for(const p of calendarRows)records.push(record(p,p.season));
 else for(const p of cards)records.push(record(p));
 download((S.view==='trip'?safeFilename(trip.name):'Saved-atlas-'+S.view)+'.csv',CSV(records),'text/csv');
}
function md(v){return String(v).replace(/([\\\x60*_#\[\]<>~|!])/g,'\\$1').replace(/\r?\n/g,' ')}
function tripMarkdown(){
 let a=displayed,t=S.view==='trip'?trip.name||'My trip':selectedRoute.name;
 let lines=['# '+md(t),'',plural(a.length,'stop')+' · '+km(mileage(a))+' in straight lines','',
 'Suggested months for '+profiles.find(k=>k[0]===S.profile)[1].toLowerCase()+' — '+climateLabel(aggregate(a)),'',
 'Distances and locations are approximate. Check each saved link, access and route before traveling.',''];
 a.forEach((p,i)=>{
  lines.push('## '+(i+1)+'. ['+md(p.title)+'](<'+p.url+'>)','',md(where(p))+' · '+md(p.area)+' ('+md(statusLabels[p.areaType])+') · '+md(p.theme)+(i?' · '+km(straight(a[i-1],p))+' from previous':''),'',
 'Weather months — '+climateLabel({avail:p.cl,best:p.best})+(p.check?' · '+md(p.check):''),'');
 if(p.note)lines.push('> '+md(p.note),'');
 });
 if(a.length>1)lines.push('## Directions','','Google Maps uses names or pins. Confirm the matches.','',...legs(a).map(d=>'- [Stops '+d.first+'–'+d.last+']('+d.url+')'),'');
 lines.push('Historical climate from [NOAA CPC](https://psl.noaa.gov/data/gridded/data.cpc.globaltemp.html), 1991–2020. Weather estimates exclude crowds, prices and current conditions.');
 download(safeFilename(t)+'.md',lines.join('\n'),'text/markdown');
}
function exportDialog(){
 let route=S.view==='trip'||selectedRoute,n=S.view==='trip'?trip.ids.length:S.view==='when'?calendarRows.length:rows.length;
 modal('Save a copy','<p>Files include your original Maps links and any personal notes.</p>'+
 but('csv',ic('dl')+textTile('Spreadsheet · CSV',places(n)+(S.view==='routes'?' · All matching routes and individual stops':S.view==='when'?' · One row per place with all three months':' · One row per place')),'ctaItem')+
 (route?but('tripMD',ic('route')+textTile('Itinerary · Markdown',esc((S.view==='trip'?trip.name:selectedRoute.name)||'My trip')+' · '+plural(displayed.length,'stop')),'ctaItem'):'')+
 (S.view==='trip'?but('backup',ic('bag')+textTile('Trip backup · JSON','Restore the stop order after importing the same lists again.'),'ctaItem'):''));
}

const canvas=$('world'),ctx=canvas.getContext('2d'),mb=$('mapbox');
let W=0,H=0,z=1,midX=0,midY=0,ratio=1,worldZoom=1,marks=[],points=[],pathPoints=[],isPath=false,mapSel=null,mapToken='',mapNeedsFit=true,pending=0,drag=null;
const project=lat=>1.25*Math.asinh(Math.tan(Math.min(89.99,Math.max(-89.99,lat))*.8*rad))/rad;
const inverse=y=>Math.atan(Math.sinh(y*rad*.8))/(rad*.8);
const screenX=lon=>(lon-midX)*z+W/2,screenY=lat=>(midY-project(lat))*z*ratio+H/2;
const centerPoint=p=>[screenX(p.lon),screenY(p.lat)];
const pointKey=p=>p.id;
function applyMap(a,path,sel,keep){
 $('mapTip').hidden=true;hoverArea=null;
 const tok=(path?'Y':'N')+a.map(pointKey).join('-');
 isPath=path;pathPoints=a;points=a.filter(p=>p.lat!=null);mapSel=sel;
 let cover=points.length===a.length?plural(a.length,path?'stop':'place'):(fnum(points.length)+' of '+fnum(a.length)+' mapped');
 $('mapTag').innerHTML=ic(path?'route':'pin',15)+(path&&a.length>1&&points.length===a.length?cover+' · '+esc(km(mileage(a)))+' direct':cover);
 $('mapKey').innerHTML='<i></i>'+(path?'Suggested order':'Places')+'<span class="sep">/</span>'+(points.length&&points.every(p=>p.kind==='Pin')?'Saved pins':'Approximate locations');
 if(tok!==mapToken||!keep)mapNeedsFit=true;
 mapToken=tok;requestMap();
}
function fitMap(a=points){
 if(!W||!H){mapNeedsFit=true;return}
 let xs=a.map(p=>p.lon),ys=a.map(p=>project(p.lat));
 if(S.metro&&a===points&&S.view==='explore'&&!mapSel&&!S.city&&a.length&&a[0].outline){
  const rings=GEO.metroAreas[a[0].outline]||[];
  let bb=rings.map(r=>r[0]);
  if(bb.length){
   const xmin=Math.min(...bb.map(b=>b[0])),xmax=Math.max(...bb.map(b=>b[2])),ymin=Math.min(...bb.map(b=>b[1])),ymax=Math.max(...bb.map(b=>b[3]));
   if(xmax-xmin<15&&ymax-ymin<12){xs.push(xmin,xmax);ys.push(project(ymin),project(ymax))}
  }
 }
 let xlo=Math.min(...xs),xhi=Math.max(...xs),ylo=Math.min(...ys),yhi=Math.max(...ys);
 worldZoom=Math.min((W-12)/360,(H-18)/241);
 const mx=xhi-xlo,my=yhi-ylo;
 if(!a.length||mx>248||my>172){
  z=worldZoom;midX=0;midY=5;ratio=1;
 }else{
  midX=(xhi+xlo)/2;midY=(ylo+yhi)/2;
  const lat=inverse(midY);
  ratio=(mx>90||my>55)?1:Math.min(3,Math.cos(.8*lat*rad)/Math.max(.18,Math.cos(lat*rad)));
  const wd=Math.max(84,W-(isPath?146:113)),ht=Math.max(50,H-(isPath?127:111));
  z=Math.min(wd/Math.max(.001,mx),ht/(ratio*Math.max(.001,my)),a.length===1?Math.min(330,W/1.6):30000);
  z=Math.max(worldZoom*.92,z);midX+=9/z;midY-=5/(z*ratio);
 }
 mapNeedsFit=false;requestMap();
}
function requestMap(){if(!pending)pending=requestAnimationFrame(()=>{pending=0;paint()})}
function zoomMap(f,x=W/2,y=H/2){
 const zz=Math.min(70000,Math.max(worldZoom*.83,z*f));
 midX+=(x-W/2)*(1/z-1/zz);midY-=(y-H/2)*(1/z-1/zz)/ratio;z=zz;
 clampMap();$('mapTip').hidden=true;requestMap();
}
function clampMap(){midX=Math.min(180,Math.max(-180,midX));midY=Math.min(127,Math.max(-127,midY))}
function expandMap(force){
 const full=mb.classList.toggle('full',force===undefined?!mb.classList.contains('full'):force);
 document.querySelector('[data-act=expand]').innerHTML=ic(full?'smaller':'full',17);mapNeedsFit=true;requestMap()
}
function geoPath(b,r){
 const x0=screenX(b[0]),x1=screenX(b[2]),y0=screenY(b[3]),y1=screenY(b[1]);
 if(x0>W||x1<0||y0>H||y1<0||(x1-x0<.5&&y1-y0<.5))return false;
 ctx.beginPath();let xa=-1e8,ya=-1e8;
 for(const [u,v] of r){
  let x=screenX(u),y=screenY(v);
  if(Math.abs(x-xa)+Math.abs(y-ya)<.66)continue;
  ctx.lineTo(x,y);xa=x;ya=y;
 }
 ctx.closePath();return true;
}
function line(x,y,a,b){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()}
function circle(x,y,r,fill,border,w=1){
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
 if(border){ctx.strokeStyle=border;ctx.lineWidth=w;ctx.stroke()}
}
function label(x,y,v,size,color,weight=500,outline=false){
 ctx.font=weight+' '+size+'px "Segoe UI", Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 if(outline){ctx.strokeStyle='#fffefa';ctx.lineWidth=3.2;ctx.lineJoin='round';ctx.strokeText(v,x,y)}
 ctx.fillStyle=color;ctx.fillText(v,x,y);
}
function grid(){
 let spacing=[.001,.002,.005,.01,.02,.05,.1,.2,.5,1,2,5,10,15,30,45,90].find(d=>d*z>=46)||90;
 ctx.strokeStyle='#43888714';ctx.lineWidth=.8;
 for(let i=Math.ceil((midX-W/2/z)/spacing)*spacing;i<=midX+W/2/z;i+=spacing){let x=screenX(i);line(x,0,x,H)}
 for(let i=0;i<90;i+=spacing){let y=screenY(i);if(y<0)break;if(y<H)line(0,y,W,y)}
 for(let i=-spacing;i>-90;i-=spacing){let y=screenY(i);if(y>H)break;if(y>0)line(0,y,W,y)}
}
let hoverArea=null;
const browsingMetro=()=>S.view==='explore'&&S.group==='metro'&&!S.focusId;
const areaColors=()=>S.view==='explore'&&!!(browsingMetro()||S.metro||S.city||S.group==='city'||mapSel);
function mapLegend(){
 if(!areaColors())return;
 const local=points.some(p=>p.areaType==='local'),metro=points.some(p=>p.areaType==='metro'),mixed=marks.some(m=>m.mixed);
 const text=[metro?'<i></i>Metro':'',local?'<span class="outsideDot"></span>Outside metro':'',mixed?'<span class="mixDot"></span>Mixed':''].filter(Boolean).join('');
 if(text)$('mapKey').innerHTML=text+'<span class="sep">/</span>'+(points.every(p=>p.kind==='Pin')?'Saved pins':mixed?'Approx.':'Approximate');
}
function highlightArea(e){
 const btn=e?.target?.closest?.('[data-act="group"]');
 const current=btn&&browsingMetro()?cards[+btn.dataset.v]?.items[0]?.metro:null;
 if(current!==hoverArea){hoverArea=current;requestMap()}
}
$('roll').addEventListener('pointermove',e=>{if(e.pointerType!=='touch')highlightArea(e)});
$('roll').addEventListener('focusin',highlightArea);
for(const type of ['pointerleave','focusout','scroll'])$('roll').addEventListener(type,()=>highlightArea());
function paintAreas(){
 if(isPath||!points.length)return;
 const metroFocus=!!S.metro||!!mapSel;
 if(!metroFocus&&!browsingMetro())return;
 if(!metroFocus&&!hoverArea&&z<5)return;
 const ids=new Set(points.filter(p=>p.outline&&(!hoverArea||p.metro===hoverArea)).map(p=>p.outline));
 const focus=metroFocus||hoverArea;
 ctx.save();
 ctx.lineWidth=focus?1.55:1.1;ctx.strokeStyle=focus?'#1a7968':'#398b7999';
 ctx.fillStyle=focus?'#3d9a732e':'#3d9a731a';ctx.lineJoin='round';
 for(const id of ids)for(const [b,r]of GEO.metroAreas[id]||[])if(geoPath(b,r)){ctx.fill();ctx.stroke()}
 ctx.restore()
}
function basemap(){
 ctx.fillStyle='#daebeb';ctx.fillRect(0,0,W,H);
 const cc=new Set(points.map(p=>p.country));
 for(const [name,b,r] of GEO.land)if(geoPath(b,r)){
  ctx.fillStyle=cc.size<14&&cc.has(name)?'#e6eddb':'#f7f6ea';ctx.fill();
  ctx.lineWidth=z<5?.62:1.05;ctx.strokeStyle='#afc9bf';ctx.stroke()
 }
 if(z>4){
  ctx.strokeStyle='#b6c8b67e';ctx.lineWidth=.76;
  for(const name of cc)for(const [b,r] of GEO.bounds[name]||[])if(geoPath(b,r))ctx.stroke()
 }
 paintAreas();
 for(const [b,r] of GEO.lakes)if(geoPath(b,r)){
  ctx.fillStyle='#daebeb';ctx.fill();ctx.strokeStyle='#aecac4';ctx.lineWidth=.56;ctx.stroke()
 }
 grid();
 if(z<6){
  for(const [x,y,n] of [[-146,6,'P A C I F I C'],[-146,-4,'O C E A N'],[-35,-15,'A T L A N T I C'],[-35,-24,'O C E A N'],[75,-23,'I N D I A N'],[75,-32,'O C E A N']]){
   let a=screenX(x),b=screenY(y);if(a<42||b<40||a>W-42||b>H-37)continue;
   label(a,b,n,Math.min(10,7+z),'#779d9d',500)
  }
 }
}
function clusterPoints(source=points){
 const out=[],gridMap=new Map(),size=41;
 function key(a,b){return a+'~'+b}
 for(const p of source){
  const [x,y]=centerPoint(p);if(x< -12||y< -12||x>W+12||y>H+12)continue;
  let gx=Math.floor(x/size),gy=Math.floor(y/size),near=null,dmin=32;
  for(let i=gx-1;i<=gx+1;i++)for(let j=gy-1;j<=gy+1;j++){
   let bin=gridMap.get(key(i,j));if(!bin)continue;
   for(const q of bin){let d=Math.hypot(q.x-x,q.y-y);if(d<dmin){dmin=d;near=q}}
  }
  if(near){
   let n=near.a.length;near.x=(near.x*n+x)/(n+1);near.y=(near.y*n+y)/(n+1);near.a.push(p)
  }else{
   let q={x,y,a:[p]};out.push(q);let k=key(gx,gy);if(!gridMap.has(k))gridMap.set(k,[]);gridMap.get(k).push(q)
  }
 }
 const radius=q=>q.a.length===1?4.8:Math.min(22,9+Math.log10(q.a.length)*3.45);
 for(let pass=0;pass<4;pass++){
  let changed=false;
  for(let i=0;i<out.length;i++){
   const q=out[i];
   for(let j=i+1;j<out.length;j++){
    const v=out[j];
    if(Math.abs(v.x-q.x)>55||Math.hypot(v.x-q.x,v.y-q.y)>radius(q)+radius(v)+3)continue;
    let f=v.a.length/(q.a.length+v.a.length);q.x+=(v.x-q.x)*f;q.y+=(v.y-q.y)*f;q.a.push(...v.a);out.splice(j,1);j--;changed=true;
   }
  }
  if(!changed)break
 }
 for(const q of out)q.r=radius(q);
 return out.sort((a,b)=>a.a.length-b.a.length)
}
function annotate(arr){
 const boxes=arr.map(o=>[o.x-o.r-3,o.y-o.r-3,o.x+o.r+3,o.y+o.r+3]);
 boxes.push([0,0,W*.52,49],[W-58,0,W,170],[0,H-36,W,H]);
 if(!$('contextMap').hidden)boxes.push([W-140,H-120,W,H]);
 const used=new Set();
 const labels=isPath?arr:arr.slice().reverse();
 let n=0;
 for(const o of labels){
  if(n>16)break;
  let txt='';
  if(isPath||points.length===1)txt=o.a[0].title;
  else if(browsingMetro()&&z>=6&&o.a.every(p=>p.metro===o.a[0].metro))txt=o.a[0].area.replace(/ metro$/,'').replace('Greater Toronto Area (GTA)','GTA');
  else if(z>=28||(z>=8&&points.every(p=>p.country===points[0].country)))txt=major(o.a,'city');
  else if(z>=5)txt=major(o.a,'country');
  if(!txt||used.has(txt)||/unspecified/.test(txt))continue;
  if(txt.length>29)txt=txt.slice(0,27)+'…';
  ctx.font='600 11px "Segoe UI", Arial, sans-serif';
  const width=ctx.measureText(txt).width/2+4,m=o.r+11;
  for(const [x,y] of [[o.x,o.y+m],[o.x,o.y-m],[o.x+width+o.r+2,o.y],[o.x-width-o.r-2,o.y]]){
   if(x-width<3||y<12||x+width>W-3||y>H-13)continue;
   if(boxes.some(([l,t,r,b])=>l<x+width&&x-width<r&&t<y+8&&b>y-8))continue;
   label(x,y,txt,11,'#36584e',600,true);boxes.push([x-width,y-9,x+width,y+9]);used.add(txt);n++;break
  }
 }
}
function drawDots(){
 const scopedPins=hoverArea&&browsingMetro()?points.filter(p=>p.metro===hoverArea):null;
 if(scopedPins){
  for(const p of points)if(p.metro!==hoverArea){const [x,y]=centerPoint(p);if(x>=0&&x<W&&y>=0&&y<H)circle(x,y,3.1,'#748d8866','#ffffffaa',.8)}
 }
 marks=clusterPoints(scopedPins||points);
 for(const q of marks){
  let {x,y,r,a}=q,k=a.length;
  const accent=hoverArea&&a.some(p=>p.metro===hoverArea);
  const local=areaColors()&&a.every(p=>p.areaType==='local');
  q.mixed=areaColors()&&!local&&a.some(p=>p.areaType==='local');
  if(accent){circle(x,y,r+6,'#eff8ee',local?'#bd6558':'#126655',2.4)}
  if(local){circle(x,y,r+(k>1?0:.7),'#fffaf6','#bf6859',1.8);if(k>1)label(x,y,String(k),11.5,'#98473b',650)}
  else if(q.mixed){circle(x,y,r+3,'#56687823');circle(x,y,r,'#53687c','#fff',1.7);label(x,y,String(k),k>999?11:11.5,'white',650)}
  else if(k>1){circle(x,y,r+3,'#0c776e1c');circle(x,y,r,k>180?'#0c4e49':k>22?'#116556':'#27806d','#fff',1.65);label(x,y,String(k),k>999?11:11.5,'white',650)}
  else{circle(x,y,8,'#166a5925');circle(x,y,5.2,'#17816b','#fff',1.65)}
 }
 mapLegend();contextMap();annotate(marks)
}
function drawPath(){
 const r=points.length>80?6:points.length>12?10:12;
 let coords=pathPoints.map((p,i)=>{if(p.lat==null)return null;let [x,y]=centerPoint(p);return{x,y,r,a:[p],n:i+1}});
 const located=coords.filter(Boolean);
 if(located.length>1){
  const xs=located.map(o=>o.x),ys=located.map(o=>o.y),span=Math.hypot(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));
  if(span<46&&z<21000){
   const x=xs.reduce((a,b)=>a+b,0)/xs.length,y=ys.reduce((a,b)=>a+b,0)/ys.length;
   const txt=major(points,'city');
   const radius=points.length>99?20:15;
   marks=[{x,y,r:radius,a:points,zoomRoute:true}];
   circle(x,y,radius+4,'#0b644e1c');circle(x,y,radius,'#105c51','white',2);
   label(x,y,points.length+'',12,'white',650);label(x,y+radius+12,txt,12,'#36584e',600,true);
   $('contextMap').hidden=true;
   $('mapKey').innerHTML='<i></i> Select the marker to see stops';
   return;
  }
 }
 $('mapKey').innerHTML='<i></i>Suggested order<span class="sep">/</span>'+(points.length&&points.every(p=>p.kind==='Pin')?'Saved pins':'Approximate locations');
 marks=[];
 for(const o of coords){
  if(!o||o.x< -30||o.y< -30||o.x>W+30||o.y>H+30)continue;
  let cx=o.x,cy=o.y;
  if(points.length<150)for(let j=0;j<45&&marks.some(q=>Math.hypot(q.x-o.x,q.y-o.y)<r*2+2);j++){
   const a=Math.PI*2*j/9,off=(r*2+3)*(1+Math.floor(j/9));o.x=cx+Math.cos(a)*off;o.y=cy+Math.sin(a)*off;
  }
  if(cx!==o.x||cy!==o.y){ctx.strokeStyle='#748e80';ctx.lineWidth=.8;line(cx,cy,o.x,o.y)}
  marks.push(o);
 }
 for(const [color,width,dash] of [['#fff',5,[]],['#c06730',2.4,[6,4]]]){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);
  for(let i=1;i<coords.length;i++){
   const a=coords[i-1],b=coords[i];if(!a||!b||Math.abs(a.a[0].lon-b.a[0].lon)>180)continue;line(a.x,a.y,b.x,b.y)
  }
 }
 ctx.setLineDash([]);
 for(const o of marks){
  const active=o.a[0]===mapSel;
  circle(o.x,o.y,r,active?'#bd5824':'#125d50','#fff',2);
  if(r>6)label(o.x,o.y,o.n+'',11,'white',650)
 }
 contextMap();if(points.length<60)annotate(marks);
}
let miniToken='',miniFocus=null;
function contextMap(){
 const button=$('contextMap');
 if(z<92||H<277||W<445||!points.length||points.length>200||marks.some(q=>q.x>W-145&&q.y>H-121)){
  button.hidden=true;return
 }
 const c=major(points,'country'),x=points.reduce((v,p)=>v+p.lon,0)/points.length,y=points.reduce((v,p)=>v+p.lat,0)/points.length;
 const token=c+x.toFixed(3)+'/'+y.toFixed(3);
 button.hidden=false;
 if(miniToken===token)return;
 miniToken=token;miniFocus={x,y};
 const m=$('mini');m.width=224;m.height=148;
 const cx=m.getContext('2d'),sx=7*Math.max(.33,Math.cos(y*rad)),sy=7;
 cx.scale(2,2);cx.fillStyle='#d6e8e8';cx.fillRect(0,0,112,74);
 function trace([lo,bot,hi,top],ring,fill,border){
  if((lo-x)*sx>57||(x-hi)*sx>57||(bot-y)*sy>38||(y-top)*sy>38)return;
  cx.beginPath();
  for(const [a,b] of ring)cx.lineTo(56+(a-x)*sx,37-(b-y)*sy);
  cx.closePath();cx.fillStyle=fill;cx.fill();cx.lineWidth=.55;cx.strokeStyle=border;cx.stroke();
 }
 for(const [cc,b,r] of GEO.land)trace(b,r,c===cc?'#b3d4bc':'#faf8ee','#91b8af');
 for(const [b,r] of GEO.lakes)trace(b,r,'#d6e8e8','#96bdbc');
 cx.beginPath();cx.arc(56,37,4.1,0,Math.PI*2);cx.fillStyle='#c75a23';cx.fill();cx.strokeStyle='white';cx.lineWidth=1.5;cx.stroke();
 $('miniName').textContent=c;
}
function showContext(){
 if(!miniFocus)return;const {x,y}=miniFocus;
 midX=x;midY=project(y);
 ratio=Math.min(3,Math.cos(.8*y*rad)/Math.max(.18,Math.cos(y*rad)));
 z=Math.min(60,Math.min(W/16,H/11)*Math.max(.33,Math.cos(y*rad)));
 requestMap();toast('Use Fit places to return to your stops.');
}
function paint(){
 const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1);
 if(!w||!h)return;
 if(w!==W||h!==H||Math.round(w*dpr)!==canvas.width){
  W=w;H=h;canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);mapNeedsFit=true
 }
 ctx.setTransform(dpr,0,0,dpr,0,0);
 if(mapNeedsFit)fitMap();
 ctx.save();basemap();$('contextMap').hidden=true;
 if(isPath)drawPath();else drawDots();
 if(!points.length){label(W/2,H/2,'No mapped places in this selection',14,'#2b615d',600,true)}
 ctx.restore();
 const span=65*111.2*Math.cos(inverse(midY)*rad)/z;
 $('mapNote').textContent=W<391?'':z>75?'Local overview':(span>2000?'World overview':'Regional overview');
}
function mouseXY(e){const r=canvas.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
function hit(x,y){return marks.findLast(o=>Math.hypot(o.x-x,o.y-y)<=o.r+5)}
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0||drag)return;
 const [x,y]=mouseXY(e);canvas.setPointerCapture(e.pointerId);drag={x,y,x0:midX,y0:midY,id:e.pointerId,moved:false};$('mapTip').hidden=true;
});
canvas.addEventListener('pointermove',e=>{
 const [x,y]=mouseXY(e);
 if(drag&&drag.id===e.pointerId){
  const dx=x-drag.x,dy=y-drag.y;
  if(Math.hypot(dx,dy)>4)drag.moved=true;
  if(drag.moved){midX=drag.x0-dx/z;midY=drag.y0+dy/z/ratio;clampMap();requestMap()}
  return
 }
 const m=hit(x,y),tip=$('mapTip');tip.hidden=!m;canvas.style.cursor=m?'pointer':'grab';
 if(m){
  let a=m.a;
  const singleArea=browsingMetro()&&a.every(p=>p.metro===a[0].metro);
  tip.textContent=singleArea?joinText([a[0].area,places(a.length),a[0].areaType==='local'?'Outside metro':'']):m.zoomRoute?'Fit route · '+plural(a.length,'stop'):a.length===1?a[0].title:m.mixed?places(a.length)+' · '+a.filter(p=>p.areaType==='metro').length+' metro, '+a.filter(p=>p.areaType==='local').length+' outside':places(a.length)+' · '+uniqueTop(a,browsingMetro()?'area':'country').join(', ');
  tip.style.left=Math.max(6,Math.min(x+14,W-tip.offsetWidth-7))+'px';tip.style.top=Math.max(7,Math.min(y+16,H-tip.offsetHeight-8))+'px';
 }
});
canvas.addEventListener('pointerleave',()=>$('mapTip').hidden=true);
canvas.addEventListener('pointercancel',()=>{drag=null});
canvas.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const moved=drag.moved;drag=null;if(moved)return;
 const [x,y]=mouseXY(e),m=hit(x,y);if(!m)return;$('mapTip').hidden=true;
 if(m.zoomRoute){fitMap();return}
 if(browsingMetro()&&m.a.every(p=>p.metro===m.a[0].metro)){
  const item=cards.find(g=>g.items[0].metro===m.a[0].metro);
  if(item){if(mb.classList.contains('full'))expandMap(false);phoneMap(false);groupClick(item);return}
 }
 if(m.a.length===1){if(mb.classList.contains('full'))expandMap(false);selectPlace(m.a[0].id);return}
 if(m.a.length<=8||z>=24000){openCluster(m.a);return}
 const z0=z;fitMap(m.a);if(z<z0*1.15){z=z0;zoomMap(2.4)}
});
canvas.addEventListener('wheel',e=>{e.preventDefault();zoomMap(Math.exp(-Math.max(-350,Math.min(350,e.deltaY))*.0025),...mouseXY(e))},{passive:false});
new ResizeObserver(requestMap).observe(canvas);

let searchTimer;
function phoneMap(show){
 $('app').classList.toggle('mapmode',!!show);
 document.querySelector('[data-act=showmap]').classList.toggle('active',!!show);
 document.querySelector('[data-act=showlist]').classList.toggle('active',!show);
 requestMap();
}
function deselect(){S.focusId=0;S.rkey='';limit=55}
function pushState(){historyStates.push({...S,ys:$('roll').scrollTop,pages:limit});if(historyStates.length>45)historyStates.shift()}
function changeView(name){
 if(S.view!=='trip'&&name==='trip')lastBrowse=S.view;
 if(name!=='trip'&&S.view!=='trip'&&S.view!==name)historyStates=[];
 S.view=name;deselect();S.show='routes';phoneMap(false);render(false,false);
}
function geographicStep(){
  return S.city||S.metro?'place':S.region?'metro':S.country?'region':'country'
}
function setFilter(k,v){
 const old=S[k];
 if(S.view==='trip'&&k!=='profile')S.view=lastBrowse==='trip'?'explore':lastBrowse;
 S[k]=v;
 if(k==='profile'){
  climate(D,S.profile);
  if(S.view==='trip'||(!S.time&&S.group!=='season'&&S.sort!=='peak'&&S.order!=='peak'&&S.routeSort!=='peak')){
   historyStates=historyStates.map(h=>({...h,profile:v}));
   render(true);return;
  }
 }
 if(k==='zone')S.country='';
 if(k==='zone'||k==='country')S.region='';
 if(['zone','country','region'].includes(k))S.metro='';
 if(['zone','country','region','metro'].includes(k))S.city='';
 if(k==='time'||k==='group'&&v==='season')S.peak='';
 if(['zone','country','region','metro','city'].includes(k))S.group=geographicStep();
 if(k==='metro'&&!v)S.group='metro';
 if(k==='q'&&v)S.group='place';
 if(k==='q'&&!v&&old)S.group=geographicStep();
 if(k==='time'&&v&&S.view==='when')S.view='explore';
 if(k==='time'&&v&&S.group==='season')S.group=geographicStep();
 if(['order','sort','routeSort','show','scale','calendar','calSort','group'].includes(k)){}else historyStates=[];
 if(S.view==='routes'&&k!=='order'&&k!=='show')S.show='routes';
 deselect();phoneMap(false);render(false,k!=='q');
}
function groupClick(x){
 pushState();const p=x.items[0];
 switch(S.group){
  case 'zone':S.zone=p.zone;S.group='country';break;
  case 'country':S.country=p.country;S.group=p.country==='Check location'?'place':S.region||x.items.every(z=>z.region==='Region unspecified')?'metro':'region';break;
  case 'region':S.country=p.country;S.region=p.region;S.group='metro';break;
  case 'metro':S.country=p.country;S.metro=p.metro;S.group='place';break;
  case 'city':S.country=p.country;S.region=new Set(x.items.map(k=>k.region)).size===1?p.region:'';S.city=p.city;S.group='place';break;
  case 'theme':S.theme=p.theme;S.group=S.country?'place':'country';break;
  case 'season':if(monthActive())S.peak=p.season;else S.time=p.cl?'s'+SS.indexOf(p.season):'unknown';S.group=S.country?'place':'country';break;
 }
 deselect();render();
}
function selectPlace(id){
 S.focusId=+id;phoneMap(true);drawRows(true);inspect();
}
function changeTrip(ids,msg,newName=trip.name){
 undoTrip={...trip,ids:trip.ids.slice()};
 trip={name:newName,ids:[...new Set(ids)]};
 if(S.view==='trip'&&!trip.ids.includes(S.focusId))S.focusId=0;
 nav();if(S.view==='trip')listing(true);else drawRows(true);
 inspect(true);toast(msg,true);
}
function removeOrAdd(id){
 const adding=!trip.ids.includes(id);
 changeTrip(adding?[...trip.ids,id]:trip.ids.filter(i=>i!==id),adding?'Added to My trip':'Removed from My trip');
}
function readBackup(){
 const input=document.createElement('input');input.type='file';input.accept='.json,application/json';
 input.onchange=async()=>{
  try{
   const f=input.files[0];if(!f)return;
   if(f.size>1000000)throw Error();
   const raw=JSON.parse(await f.text());if(raw.atlas!==storeKey)throw Error();
   const t=parsedTrip(raw);
   if(trip.ids.length&&!confirm('Replace your current trip with '+plural(t.ids.length,'stop')+'?'))return;
   changeTrip(t.ids,'Trip restored',t.name);
  }catch(e){toast('Choose a JSON backup from this atlas.')}
 };
 input.click()
}
function commitSearch(){
 clearTimeout(searchTimer);if(S.q!==$('q').value)setFilter('q',$('q').value)
}
$('q').addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(commitSearch,195)});
$('q').addEventListener('keydown',e=>{if(e.key==='Enter'){commitSearch();$('sidebar').classList.remove('open')}});
document.addEventListener('input',e=>{if(e.target.id==='tripTitle'){trip.name=e.target.value;inspect(true)}});
document.addEventListener('change',e=>{
 let k=e.target.dataset?.field;if(!k)return;
 const v=e.target.type==='checkbox'?e.target.checked:e.target.value;
 if($('q').value!==S.q)commitSearch();
 setFilter(k,v);
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('modal').open){
  if(mb.classList.contains('full'))expandMap(false);
  else if($('sidebar').classList.contains('open'))$('sidebar').classList.remove('open');
  else if(S.focusId){S.focusId=0;drawRows(true);inspect()}
 }
});
for(const t of ['mouseover','focusin','mouseout','focusout'])$('inspector').addEventListener(t,e=>{
 let col=e.target.closest('.mcol'),el=$('inspector').querySelector('.wxpreview');if(col&&el)el.textContent=t.endsWith('out')?el.dataset.default:col.dataset.hint
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
 const a=b.dataset.act,v=b.dataset.v,i=+v;
 if(!['more','undo'].includes(a))$('toast').hidden=true;
 if(!['about','climate','export','close','pick'].includes(a)&&$('modal').open)$('modal').close();
 switch(a){
  case 'newList':
   if(!trip.ids.length||confirm('Clear this list and trip? Download a backup first if you want to keep the trip.'))location.reload();break;
  case 'filters':$('sidebar').classList.add('open');break;
  case 'closefilters':$('sidebar').classList.remove('open');commitSearch();break;
  case 'showmap':phoneMap(true);break;
  case 'showlist':phoneMap(false);break;
  case 'plus':zoomMap(1.7);break;
  case 'minus':zoomMap(1/1.7);break;
  case 'expand':expandMap();break;
  case 'fit':fitMap();break;
  case 'context':showContext();break;
  case 'about':about();break;
  case 'profile':modal('Weather preference','<p>Choose the conditions you prefer. This updates the month rankings for every place.</p>'+profiles.map(([name,t])=>but('preference',ic(name===S.profile?'yes':'sun',18)+t,'ctaItem',name)).join('')+'<p>'+but('about','How months are ranked','plain')+'</p>');break;
  case 'preference':setFilter('profile',v);break;
  case 'climate':climateTable();break;
  case 'close':$('modal').close();break;
  case 'more':limit+=55;drawRows(true);break;
  case 'reset':
   clearTimeout(searchTimer);Object.assign(S,fields,{group:'country',sort:'count',order:'name',scale:'local',routeSort:'picks',show:'routes',profile:'mild',view:'explore',calendar:'month',calSort:'year'});
   historyStates=[];climate(D,S.profile);deselect();phoneMap(false);render();break;
  case 'back':{
   if(!historyStates.length)break;
   const {ys,pages,...s}=historyStates.pop();Object.assign(S,s);limit=pages;climate(D,S.profile);render();$('roll').scrollTop=ys;break;
  }
  case 'tab':changeView(v);break;
  case 'trip':changeView('trip');break;
  case 'showplaces':pushState();setFilter('group','place');break;
  case 'grouped':pushState();setFilter('group',S.metro?'city':S.region?'metro':S.country?'region':'country');break;
  case 'allmetro':pushState();S.region='';S.group='place';deselect();render();break;
  case 'group':groupClick(cards[i]);break;
  case 'place':selectPlace(i);break;
  case 'pick':$('modal').close();if(mb.classList.contains('full'))expandMap(false);selectPlace(i);break;
  case 'unfocus':S.focusId=0;drawRows(true);inspect();break;
  case 'period':
   pushState();S.peak='';S.time=v;S.view='explore';S.group=geographicStep();deselect();phoneMap(false);render();break;
  case 'clearpeak':setFilter('peak','');break;
  case 'singles':setFilter('show','singles');break;
  case 'switchroutes':setFilter('show',v);break;
  case 'route':
   selectedRoute=cards[i];S.rkey=selectedRoute.key;S.focusId=0;displayed=selectedRoute.items;phoneMap(true);drawRows(true);inspect();break;
  case 'routeReverse':
   selectedRoute.items=selectedRoute.items.slice().reverse();displayed=selectedRoute.items;
   if(!selectedRoute.custom)selectedRoute.name=routeName(displayed);
   drawRows(true);inspect();break;
  case 'toggle':removeOrAdd(i);break;
  case 'addroute':{
   let ids=selectedRoute.items.map(p=>p.id).filter(id=>!trip.ids.includes(id));changeTrip([...trip.ids,...ids],plural(ids.length,'stop')+' added to My trip');break;
  }
  case 'moveup':case 'movedown':{
   const ids=trip.ids.slice(),j=i+(a==='moveup'?-1:1);
   if(j<0||j>=ids.length)break;
   [ids[i],ids[j]]=[ids[j],ids[i]];changeTrip(ids,'Stop moved');break;
  }
  case 'reverse':changeTrip(trip.ids.slice().reverse(),'Trip reversed');break;
  case 'shorten':{
   const out=optimize(cards),delta=mileage(cards)-mileage(out);
   if(delta<.01)toast('No shorter order found with this starting stop.');
   else changeTrip(out.map(p=>p.id),'About '+km(delta)+' shorter in straight lines');break;
  }
  case 'clear':if(confirm('Clear all stops from this trip?'))changeTrip([],'Trip cleared','My trip');break;
  case 'undo':
   if(undoTrip){trip=undoTrip;undoTrip=null;S.focusId=0;render(true,false);toast('Change undone')}break;
  case 'export':exportDialog();break;
  case 'csv':csvExport();break;
  case 'tripMD':tripMarkdown();break;
  case 'restore':readBackup();break;
  case 'backup':download(safeFilename(trip.name)+'-backup.json',JSON.stringify({atlas:storeKey,...trip}),'application/json');break;
 }
});
$('aboutButton').innerHTML=ic('info',21);$('lens').innerHTML=ic('lens',17);
document.querySelector('[data-act=fit]').innerHTML=ic('fit',18);document.querySelector('[data-act=expand]').innerHTML=ic('full',17);
$('summary').textContent=summary;
 phoneMap(false);climate(D,S.profile);render();
};
