'use strict';
// Input stays in this tab. The ZIP reader never writes archive paths to disk.
globalThis.SavedReader=(()=>{
const utf=new TextDecoder('utf-8'), MB=1024*1024, perFile=32*MB, maxTotal=64*MB, maxPlaces=50000;
const wrongExport='Choose Saved in Google Takeout and skip both Maps sections. Import the ZIP or a CSV from Takeout/Saved.';
const wrongList='No Google Maps places were found. Try a different list in the Saved folder, such as Want to go.csv.';
const fail=message=>{throw new Error(message)};
const coord=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x)<=90&&Math.abs(y)<=180;
const strip=x=>String(x||'').trim().replace(/^\ufeff/,'');
function parse(text){
 text=text.replace(/^\ufeff/,'');
 const head=text.split(/[\r\n]/,1)[0],d=[',',';','\t'].sort((a,b)=>head.split(b).length-head.split(a).length)[0];
 const result=[];let quoted=false,val='',row=[];
 function field(){row.push(val);val='';if(row.length>250)fail('This file has too many columns. '+wrongExport)}
 function end(){field();if(row.some(x=>x.trim()))result.push(row);row=[];if(result.length>maxPlaces*2+1)fail('Choose a smaller list or split it into more than one CSV.')}
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){
   if(c==='"'){if(text[i+1]==='"'){val+='"';i++}else quoted=false}
   else val+=c;
  }else if(c==='"'&&!val.length)quoted=true;
  else if(c===d)field();
  else if(c==='\r'||c==='\n'){end();if(c==='\r'&&text[i+1]==='\n')i++}
  else val+=c;
  if(val.length>256*1024)fail('A CSV entry is unusually long. Please check the file.');
 }
 if(quoted)fail('Incomplete CSV. A quoted field is missing its closing quote.');
 if(val||row.length)end();
 return result
}
function mapsLink(s){
 if(!s||s.length>16384)return '';
 try{
  const u=new URL(s),h=u.hostname;
  if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.port)return '';
  const google=/^(?:(?:www|maps)\.)?google\.(?:com|[a-z]{2}|(?:co|com)\.[a-z]{2})$/.test(h);
  if(!(google&&(h.startsWith('maps.')||/^\/maps(?:\/|$)/i.test(u.pathname))||h==='maps.app.goo.gl'||h==='goo.gl'&&/^\/maps\//.test(u.pathname)))return '';
  u.protocol='https:';return u.href
 }catch{return ''}
}
// Recover a location estimate from the S2 part of a Maps feature identifier.
function featurePoint(hex){
 const s=BigInt(hex),face=Number(s>>61n);
 if(face>5||s<1n||(s&1n)===0n)return null;
 let orient=face&1,x=0,y=0;
 const order=[[0,1,3,2],[0,2,3,1],[3,2,0,1],[3,1,0,2]];
 for(let i=29;i>=0;i--){
  const t=Number((s>>BigInt(i*2+1))&3n),v=order[orient][t];
  x=x*2+(v>>1);y=y*2+(v&1);orient^=[1,0,0,3][t]
 }
 const f=q=>{const a=(q+.5)/1073741824;return a>=.5?(4*a*a-1)/3:(1-4*(1-a)**2)/3};
 const u=f(x),v=f(y),[a,b,c]=[[1,u,v],[-u,1,v],[-u,-v,1],[-1,-v,-u],[v,-1,-u],[v,u,-1]][face];
 return [Math.atan2(c,Math.hypot(a,b))*180/Math.PI,Math.atan2(b,a)*180/Math.PI,'Link estimate']
}
function locate(url){
 let s=url;
 try{s=decodeURIComponent(s)}catch{}
 const direct=s.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/i)||s.match(/(?:[?&](?:q|query|destination|ll)=|\/(?:search|place)\/)(?:loc:)?\s*(-?\d+(?:\.\d+)?)\s*,[ +]*(-?\d+(?:\.\d+)?)(?=$|[/,&#?! ])/i);
 if(direct&&coord(+direct[1],+direct[2]))return [+direct[1],+direct[2],'Pin'];
 const m=s.match(/(0x[a-f\d]{8,16}):0x[a-f\d]+/i);
 if(m){const f=featurePoint(m[1]);if(f&&coord(f[0],f[1]))return f}
 const a=s.match(/\/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
 if(a&&coord(+a[1],+a[2]))return [+a[1],+a[2],'Map view'];
 return [null,null,'Unlocated']
}
function readCSV(text,label){
 const lines=parse(text),cols=(lines.shift()||[]).map(x=>strip(x).toLowerCase().replace(/[\s_.-]/g,''));
 const idx=(...names)=>cols.findIndex(x=>names.includes(x));
 let url=idx('url','mapsurl','googlemapsurl','link','lien','enlace'),ti=idx('title','name','place','placename','titre','titulo','título','titel'),ni=idx('note','notes','description','nota','notiz'),ci=idx('comment','comments'),tag=idx('tags'),lat=idx('lat','latitude'),lon=idx('longitude','lng','lon','long');
 if(url<0)url=cols.findIndex((_,i)=>lines.slice(0,25).some(r=>mapsLink(strip(r[i]))));
 if(url<0&&(lat<0||lon<0))return {items:[],skipped:lines.length,recognized:false};
 if(ti<0&&url===2)ti=0;
 if(ni<0&&url===2)ni=1;
 let skipped=0;const items=[];
 for(const row of lines){
  const q=strip(row[lat]),p=strip(row[lon]),pin=q!==''&&p!==''&&coord(Number(q),Number(p));
  const link=mapsLink(strip(row[url]))||(pin?'https://www.google.com/maps/search/?api=1&query='+Number(q)+','+Number(p):'');
  if(!link){skipped++;continue}
  const [a,b,kind]=pin?[Number(q),Number(p),'Pin']:locate(link);
  let title=strip(row[ti]);if(!title){try{title=decodeURIComponent(link.match(/\/place\/([^/?#]+)/)?.[1]||'').replace(/\+/g,' ')}catch{}}
  const note=[strip(row[ni]),strip(row[ci]),strip(row[tag])].filter(Boolean).join('\n');
  items.push({title:title||(a==null?'Saved link':a.toFixed(5)+', '+b.toFixed(5)),url:link,note,lat:a,lon:b,kind,label})
 }
 return {items,skipped,recognized:true}
}
const crcTable=Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function crc32(bytes){let n=0xffffffff;for(let i=0;i<bytes.length;i++)n=crcTable[(n^bytes[i])&255]^(n>>>8);return (n^0xffffffff)>>>0}
async function inflate(blob,kind,max){
 let stream;
 try{stream=blob.stream().pipeThrough(new DecompressionStream(kind)).getReader()}
 catch{fail('This browser cannot unpack the file. Try a current browser or extract the ZIP and choose the CSV from Saved.')}
 const parts=[];let size=0;
 for(;;){
  const {done,value}=await stream.read();if(done)break;
  if((size+=value.byteLength)>max){await stream.cancel();fail('The compressed data is larger than expected. Try a smaller CSV.')}
  parts.push(value);
 }
 const out=new Uint8Array(size);let i=0;for(const chunk of parts){out.set(chunk,i);i+=chunk.length}return out
}
async function catalog(file){
 const view=async(offset,len)=>new DataView(await file.slice(offset,offset+len).arrayBuffer());
 const tail=await view(Math.max(0,file.size-65557),65557);
 const u16=(v,i)=>v.getUint16(i,true),u32=(v,i)=>v.getUint32(i,true);
 let end=tail.byteLength-22;
 for(;end>=0;end--)if(u32(tail,end)===0x06054b50&&end+22+u16(tail,end+20)===tail.byteLength)break;
 if(end<0)fail('That ZIP appears to be incomplete. Download it again or select a CSV from Saved.');
 const count=u16(tail,end+10),size=u32(tail,end+12),offset=u32(tail,end+16);
 if(count>20000||size>16*MB||offset+size>file.size||u16(tail,end+4)!==0)fail('Extract the ZIP and choose the specific CSV files in Takeout/Saved.');
 const listing=await view(offset,size),saved=[],loose=[];let at=0;
 for(let i=0;i<count;i++){
  if(at+46>size||u32(listing,at)!==0x02014b50)fail('Unable to read the ZIP directory. Please choose a CSV instead.');
  const n=u16(listing,at+28),next=at+46+n+u16(listing,at+30)+u16(listing,at+32);
  if(next>size)fail('Incomplete ZIP directory.');
  const filename=utf.decode(new Uint8Array(listing.buffer,at+46,n)).replace(/\\/g,'/');
  const method=u16(listing,at+10),crc=u32(listing,at+16),comp=u32(listing,at+20),length=u32(listing,at+24),local=u32(listing,at+42),encrypted=u16(listing,at+8)&1;
  at=next;
  if(!/\.csv$/i.test(filename)||/(__MACOSX|(?:^|\/)\.)/.test(filename))continue;
  const belongs=/(?:^|\/)Saved\/[^/]+\.csv$/i.test(filename);
  if(!belongs&&filename.includes('/'))continue;
  const name=filename.split('/').pop().slice(0,-4);
  const read=async()=>{
   if(encrypted||![0,8].includes(method)||length>perFile||comp>perFile)fail('Please extract the ZIP and open a smaller, unencrypted Saved CSV.');
   const head=await view(local,30);if(head.byteLength!==30||u32(head,0)!==0x04034b50)fail('Invalid ZIP entry.');
   const begin=local+30+u16(head,26)+u16(head,28);
   if(begin+comp>offset)fail('Invalid ZIP entry size.');
   const blob=file.slice(begin,begin+comp);
   const bytes=method===0?new Uint8Array(await blob.arrayBuffer()):await inflate(blob,'deflate-raw',length);
   if(bytes.length!==length||crc32(bytes)!==crc)fail('A CSV in the ZIP could not be verified. Download the export again.');
   return utf.decode(bytes)
  };
  (belongs?saved:loose).push({name,length,read})
 }
 return saved.length?saved:loose
}
async function entries(files){
 const out=[];
 for(const f of files){
  if(/\.zip$/i.test(f.name))out.push(...await catalog(f));
  else if(/\.csv$/i.test(f.name))out.push({name:f.name.slice(0,-4),length:f.size,read:async()=>utf.decode(await f.arrayBuffer())});
 }
 if(!out.length)fail(wrongExport);
 return out
}
async function selected(entries){
 if(entries.reduce((n,e)=>n+e.length,0)>maxTotal||entries.some(e=>e.length>perFile))fail('Select fewer lists or split large CSVs. Each CSV can be up to 32 MB, with 64 MB total.');
 let skipped=0,dupes=0,found=false;const grouped=new Map();
 for(const file of entries){
  const label=strip(file.name).replaceAll(' / ',' · ')||'Saved places';
  const result=readCSV(await file.read(),label);skipped+=result.skipped;found||=result.recognized;
  for(const p of result.items){
   if(grouped.has(p.url)){
    const old=grouped.get(p.url);old.labels.add(label);
    if(p.note&&!old.notes.has(p.note))old.notes.add(p.note);
    if(old.lat==null&&p.lat!=null)Object.assign(old,{lat:p.lat,lon:p.lon,kind:p.kind});
    dupes++;continue
   }
   grouped.set(p.url,{...p,labels:new Set([label]),notes:new Set(p.note?[p.note]:[])});
   if(grouped.size>maxPlaces)fail('Please select fewer lists at a time. The limit is 50,000 distinct places.')
  }
 }
 if(!grouped.size)fail(found?wrongList:wrongExport);
 return {items:Array.from(grouped.values(),p=>({...p,note:[...p.notes].join('\n'),label:[...p.labels].join(' / ')})),skipped,dupes}
}
return {entries,selected,parse,readCSV,mapsLink,locate,inflate,wrongExport,crc32}
})();
