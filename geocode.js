'use strict';
globalThis.SavedGeography=(()=>{
async function decompress(s){
 const buf=Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 return SavedReader.inflate(new Blob([buf]),'gzip',32*1024*1024)
}
function climateAt(bytes,lat,lon){
 if(!bytes)return null;
 const x=Math.floor((lon+180)*2),y=Math.floor((90-lat)*2),cos=Math.cos(lat*Math.PI/180);
 let best=80,ix=-1;
 for(let j=Math.max(0,y-2);j<=Math.min(y+2,359);j++)for(let i=x-4;i<=x+4;i++){
  const offset=(j*720+(i+720)%720)*24;
  if(!bytes[offset])continue;
  const km=111.195*Math.hypot(89.75-j*.5-lat,cos*(-179.75+i*.5-lon));
  if(km<best){best=km;ix=offset}
 }
 if(ix<0)return null;
 const t=[],p=[];
 for(let j=0;j<12;j++){t.push(bytes[ix+2*j]*5-700);p.push(Math.round((bytes[ix+2*j+1]/6)**2))}
 return [t,p,Math.round(best)]
}
const toRad=Math.PI/180;
function expand(deltas){
 const pts=[];let x=0,y=0;
 for(let j=0;j<deltas.length;j+=2)pts.push([(x+=deltas[j])/10000,(y+=deltas[j+1])/10000]);
 return pts
}
const tile=(x,y)=>Math.floor((x+180)/2)+256*Math.floor((y+90)/2);
function indexPolys(entries){
 const buckets=new Map();
 for(const v of entries){
  const [minX,minY,maxX,maxY]=v[1];v[2]=expand(v[2]);
  for(let x=Math.floor((minX+179.85)/2);x<=Math.floor((maxX+180.15)/2);x++)
   for(let y=Math.floor((minY+89.9)/2);y<=Math.floor((maxY+90.1)/2);y++){
    const code=x+256*y;if(!buckets.has(code))buckets.set(code,[]);buckets.get(code).push(v)
   }
 }
 return (k,x,y,tolerance=0)=>{
  let best=tolerance*tolerance,found=null,cos=Math.max(.12,Math.cos(y*toRad));
  for(const record of buckets.get(tile(x,y))||[]){
   if(k&&k!==record[0])continue;
   const [,b,points]=record;
   if(x<b[0]-.15||x>b[2]+.15||y<b[1]-.1||y>b[3]+.1)continue;
   let inside=false;
   for(let i=0,j=points.length-1;i<points.length;j=i++){
    const a=points[i],c=points[j];
    if((a[1]>y)!==(c[1]>y)&&x<(c[0]-a[0])*(y-a[1])/(c[1]-a[1])+a[0])inside=!inside;
    if(tolerance){
     const u=(a[0]-x)*cos,v=a[1]-y,dx=(c[0]-a[0])*cos,dy=c[1]-a[1],q=Math.min(1,Math.max(0,-(u*dx+v*dy)/(dx*dx+dy*dy||1)));
     const d=((u+q*dx)**2+(v+q*dy)**2)*12364.3;if(d<best){best=d;found=record}
    }
   }
   if(inside)return record
  }
  return found
 }
}
function cityLookup(towns){
 const bins=new Map();
 for(const [iso,list]of Object.entries(towns))for(const t of list){
  const k=iso+':'+tile(t[1],t[0]);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(t)
 }
 return (iso,x,y)=>{
  let best=1e5,out=null;const cos=Math.cos(y*toRad),home=tile(x,y);
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)
   for(const [lat,lon,name,pop]of bins.get(iso+':'+(home+a+b*256))||[]){
    const km=111.195*Math.hypot(lat-y,(lon-x)*cos);if(km>35)continue;
    const rank=km-(km<10?Math.log10(Math.max(1,pop))*.68:0);
    if(rank<best){best=rank;out=[name,Math.round(km*10)/10]}
   }
  return out
 }
}
const themes=[
 ['Museums & galleries',/museum|museo|musée|museu|galer[ií]a|gallery|exhibition|博物館|美術館|متحف/iu],
 ['Archaeology & ruins',/archae|archeo|ancient|ruins?|arché|excavation|necropolis|acropolis|遺跡|أثري/iu],
 ['Temples & churches',/temple|shrine|church|chapel|cathedral|basilic|mosque|monastery|abbey|synagogue|église|iglesia|duomo|masjid|cami[is]|神社|寺|مسجد/iu],
 ['Forts & monuments',/castle|château|\bfort|palace|monument|memorial|statue|citadel|tower|palazzo|castelo|قلعة/iu],
 ['Coast & water',/beach|plage|playa|praia|island|seaside|harbou?r|lighthouse|pier|waterfront|lake |marina|coast|海岸/iu],
 ['Parks & landscapes',/park|garden|mount|waterfall|trail|canyon|forest|botanic|valley|lookout|hike|reserve|river|falls|viewpoint|parque|parkway|jardin|公園/iu],
 ['Food & drink',/coffee|caf[eé]|restaurant|eatery|kitchen|bistro|bakery|\bbar\b|tavern|pizza|ramen|food|brew|winery|restaurante|مطعم/iu],
 ['Stay & transport',/hotel|hostel|resort|airport|station|terminal|lodge|motel|gare |駅/iu],
 ['Towns & streets',/square|market|road|street|avenue|bridge|plaza|piazza|quartier|old town|downtown|mall|town|village/iu]
];
function init(data,wx){
 const findLand=indexPolys(data.land),findState=indexPolys(data.states),findDistrict=indexPolys(data.districts),findZone=indexPolys(data.zones),town=cityLookup(data.towns);
 const geo={land:[],bounds:Object.create(null),lakes:[],metroAreas:Object.create(null)};
 for(const [id,b,r]of data.land)geo.land.push([data.nation[id][0],b,r]);
 for(const [id,b,r]of data.states)if(data.nation[id])(geo.bounds[data.nation[id][0]]??=[]).push([b,r]);
 for(const [b,d]of data.lakes)geo.lakes.push([b,expand(d)]);
 for(const [,b,r,,code,typ]of data.zones)if(typ==='metro')(geo.metroAreas[code]??=[]).push([b,r]);
 const nation=data.nation;
 function place(p){
  const {url,title,note,label,lat:y,lon:x,kind}=p,theme=themes.find(([,re])=>re.test(title))?.[0]||'Other places';
  const prefix=[title,'Check location','Region unspecified','Check location','Unresolved',theme,label,note,url,y,x,kind,'',null,null];
  const land=y==null?null:findLand(null,x,y,7);
  if(!land){
   prefix[12]=y==null?'Location unavailable':'Check location';
   return [...prefix,'Check location','check','review','','','Check original Maps link',null,y==null?'No coordinates in link':'Away from a mapped land area']
  }
  const id=land[0],[country,iso,zone]=nation[id],division=findDistrict(id,x,y,2),region=division?.[4]||findState(id,x,y,4)?.[3]||'Region unspecified';
  const district=division?.[3]||'',urban=findZone(id,x,y,['CAN','USA'].includes(id)?0.3:1.5);
  const gtaTown=urban?.[4]==='GTA'?findState('GTA',x,y,.5)?.[3]:null;
  const near=gtaTown?null:town(iso,x,y);
  const fallback=district||(region!=='Region unspecified'?region:country);
  const city=gtaTown||near?.[0]||fallback;
  const metro=urban?.[5]==='metro',display=urban?.[3]||district||(near?city+' area':fallback);
  const key=id+'|'+(urban?urban[4]:region+'|'+display),outline=metro?urban[4]:'';
  const basis=outline==='GTA'?'Greater Toronto Area · five census divisions':id==='CAN'?'Statistics Canada · 2021':id==='USA'?'U.S. Census · 2024':metro?'Estimated urban area · GHS-FUA 2015':'Local geographic reference';
  return [title,country,region,city,zone,theme,label,note,url,y,x,kind,kind==='Map view'?'Check map centre':'',id+'-'+land[3],climateAt(wx,y,x),display,key,metro?'metro':'local',outline,district,gtaTown?'Local municipality':near?'Nearby locality':'Regional reference',near?.[1]??null,basis]
 }
 return {geo,place}
}
async function prepare(){
 if(!globalThis.terrain)throw Error('The map data did not load. Check the connection and reload the page.');
 const [shapeBytes,weather]=await Promise.all([decompress(globalThis.terrain),globalThis.climateGrid?decompress(globalThis.climateGrid):null]);
 const out=init(JSON.parse(new TextDecoder().decode(shapeBytes)),weather);
 globalThis.terrain=globalThis.climateGrid=null;
 return out
}
return {prepare,init}
})();
