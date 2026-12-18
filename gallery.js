'use strict';
// The photos and map sheets appear in the same order. No import data is used here.
(()=>{
 const $=id=>document.getElementById(id);
 const photos=Array.from(document.querySelectorAll('.scenes .scene'));
 const maps=Array.from(document.querySelectorAll('.mapSamples .sheet'));
 const dialog=$('galleryDialog'),frame=$('zoomFrame'),zoom=$('zoomArt'),art=$('largeArt');
 let current=0,region=false,zoomed=false,drag=null,suppressClick=false;
 function creditLink(url,name){
  const a=document.createElement('a');
  a.href=url;a.rel='noopener noreferrer';a.target='_blank';a.textContent=name;
  return a
 }
 function magnify(on,origin){
  const rect=art.getBoundingClientRect();
  const frac=axis=>origin?.detail?Math.max(0,Math.min(1,axis==='x'?(origin.clientX-rect.left)/rect.width:(origin.clientY-rect.top)/rect.height)):.5;
  const x=frac('x'),y=frac('y');
  zoomed=on;
  if(region)$('galleryCredit').textContent=on?'Drag to move · Select to zoom out':'Sample map · Select to zoom in';
  zoom.classList.toggle('magnified',on);
  zoom.setAttribute('aria-label',on?'Zoom out':'Zoom in');
  frame.scrollLeft=on?x*frame.scrollWidth-frame.clientWidth/2:0;
  frame.scrollTop=on?y*frame.scrollHeight-frame.clientHeight/2:0
 }
 function show(i,map){
  current=(i+photos.length)%photos.length;region=map;
  const entry=region?maps[current]:photos[current],d=entry.dataset,img=entry.querySelector('img');
  const credits=$('galleryCredit');
  credits.replaceChildren();
  if(!region){
   const cc0=d.license.startsWith('CC0');
   const license=cc0?'https://creativecommons.org/publicdomain/zero/1.0/':'https://creativecommons.org/licenses/by-sa/4.0/';
   credits.append(creditLink(d.source,d.credit),' · ',creditLink(license,d.license),' · Wikimedia Commons')
  }
  $('galleryTitle').textContent=d.title;
  $('galleryIndex').textContent=(current+1)+' / '+photos.length;
  $('viewPhoto').setAttribute('aria-pressed',String(!region));
  $('viewRegion').setAttribute('aria-pressed',String(region));
  $('viewPhoto').title='Show '+photos[current].dataset.title;
  $('viewRegion').title='Show the '+maps[current].dataset.title+' map';
  magnify(false);suppressClick=false;
  art.alt=img.alt;art.src=d.full||img.src;
  if(!dialog.open)dialog.showModal();
 }
 photos.forEach((node,i)=>node.onclick=()=>show(i,false));
 maps.forEach((node,i)=>node.onclick=()=>show(i,true));
 $('viewPhoto').onclick=()=>show(current,false);
 $('viewRegion').onclick=()=>show(current,true);
 $('prevView').onclick=()=>show(current-1,region);
 $('nextView').onclick=()=>show(current+1,region);
 $('closeView').onclick=()=>dialog.close();
 dialog.onclose=()=>{drag=null;art.removeAttribute('src')};
 dialog.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='+'||e.key==='='||e.key==='-'||e.key==='0'){
   e.preventDefault();magnify(e.key==='+'||e.key==='=');return
  }
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  if(zoomed&&frame.contains(e.target))return;
  e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1),region)
 });
 zoom.onclick=e=>{
  if(suppressClick&&e.detail){suppressClick=false;return}
  magnify(!zoomed,e)
 };
 zoom.onpointerdown=e=>{
  suppressClick=false;
  if(!zoomed||e.pointerType!=='mouse'||e.button!==0)return;
  drag={x:e.clientX,y:e.clientY,left:frame.scrollLeft,top:frame.scrollTop};
  zoom.setPointerCapture(e.pointerId)
 };
 zoom.onpointermove=e=>{
  if(!drag)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.abs(dx)+Math.abs(dy)>4)suppressClick=true;
  if(suppressClick){frame.scrollLeft=drag.left-dx;frame.scrollTop=drag.top-dy}
 };
 zoom.onlostpointercapture=zoom.onpointercancel=zoom.onpointerup=()=>{drag=null};
 dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 })
})();
