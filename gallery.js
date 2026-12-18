'use strict';
// Use each photo and its two map sizes as a single record. Nothing here reads an imported list.
(()=>{
 const $=id=>document.getElementById(id);
 const gallery=document.querySelector('.gallery'),scenes=gallery.querySelector('.scenes'),shelf=gallery.querySelector('.mapSamples');
 const photos=Array.from(scenes.querySelectorAll('.scene')),maps=Array.from(shelf.querySelectorAll('.sheet'));
 const size=photos.length,interval=6000;
 const dialog=$('galleryDialog'),frame=$('zoomFrame'),zoom=$('zoomArt'),art=$('largeArt');
 const cards=photos.map((node,i)=>{
  const shot=node.querySelector('img'),sheet=maps[i],thumb=sheet.querySelector('img');
  return {...node.dataset,name:node.querySelector('b').textContent,subtitle:node.querySelector('.photoLabel span').textContent,
   src:shot.getAttribute('src'),alt:shot.alt,map:sheet.dataset.title,full:sheet.dataset.full,
   preview:thumb.getAttribute('src'),mapAlt:thumb.alt,count:thumb.alt.match(/[\d,]+/)[0]}
 });
 for(const item of $('moreDestinations').content.querySelectorAll('article')){
  const [shot,thumb]=item.querySelectorAll('img');
  cards.push({...item.dataset,...thumb.dataset,src:shot.getAttribute('src'),alt:shot.alt,
   preview:thumb.getAttribute('src'),mapAlt:thumb.alt})
 }
 const total=cards.length/size,motion=matchMedia('(prefers-reduced-motion: reduce)');
 const toggle=$('toggleRotation'),number=$('setNumber');
 let group=0,requested=0,timer,preload,version=0,playing=!motion.matches;
 let current=0,region=false,zoomed=false,drag=null,suppressClick=false;
 const wrap=i=>(i+total)%total;
 const loading=new Map();
 function prepare(i){
  if(!loading.has(i)){
   // Fetch only the photos and small previews. Full-size maps wait for a click.
   const urls=cards.slice(i*size,i*size+size).flatMap(p=>[p.src,p.preview]);
   const ready=Promise.all(urls.map(async url=>{
    const img=new Image();img.decoding='async';img.src=url;
    try{await img.decode()}catch{if(!img.naturalWidth)throw Error('Gallery image unavailable')}
    return img
   })).catch(()=>{loading.delete(i);return null});
   loading.set(i,ready)
  }
  return loading.get(i)
 }
 function swapImage(button,image){
  button.querySelector('img[aria-hidden]')?.remove();
  const old=button.querySelector('img');
  if(motion.matches||!old.animate){old.replaceWith(image);return}
  // Leave the decoded image in place over its replacement. Keep only one caption.
  old.setAttribute('aria-hidden','true');
  old.before(image);
  const fade=old.animate([{opacity:1},{opacity:0}],{duration:460,easing:'ease-in-out',fill:'forwards'});
  fade.onfinish=fade.oncancel=()=>old.remove()
  button.querySelector('.photoLabel,.mapLabel').animate(
   [{opacity:0},{opacity:0,offset:.42},{opacity:1}],{duration:520})
 }
 function paint(i,images){
  if(group===i)return;
  for(let slot=0;slot<size;slot++){
   const entry=cards[i*size+slot],photo=photos[slot],sheet=maps[slot];
   const shot=images[slot*2],thumb=images[slot*2+1];
   shot.alt=entry.alt;thumb.alt=entry.mapAlt;
   shot.dataset.title=entry.title;
   thumb.dataset.map=entry.map;
   swapImage(photo,shot);
   photo.querySelector('b').textContent=entry.name;
   photo.querySelector('.photoLabel span').lastChild.nodeValue=entry.subtitle;
   photo.setAttribute('aria-label','Enlarge photo of '+entry.title);
   photo.dataset.title=entry.title;photo.dataset.source=entry.source;
   photo.dataset.credit=entry.credit;photo.dataset.license=entry.license;
   swapImage(sheet,thumb);
   sheet.querySelector('.mapLabel').firstChild.nodeValue=entry.map;
   sheet.setAttribute('aria-label','Enlarge sample map of '+entry.map+', '+entry.count+' places');
   sheet.dataset.title=entry.map;sheet.dataset.full=entry.full;
   photo.classList.toggle('longName',entry.name.length>11)
  }
  group=i;
  for(const k of loading.keys())if(k!==i)loading.delete(k);
  number.textContent=(i+1)+' / '+total
 }
 function stopTimers(){
  version++;clearTimeout(timer);clearTimeout(preload)
 }
 function available(){
  return !document.hidden&&!$('home').hidden&&!document.querySelector('dialog[open]')&&$('pickPanel').hidden===false
 }
 function idle(){
  return available()&&!gallery.querySelector('.scene:focus-visible,.sheet:focus-visible,.scene:active,.sheet:active')
 }
 function schedule(){
  stopTimers();requested=group;
  if(!playing||!idle())return;
  preload=setTimeout(()=>{if(playing&&idle())prepare(wrap(group+1))},1000);
  timer=setTimeout(()=>change(1,true),interval)
 }
 async function change(step,auto=false){
  stopTimers();
  const stamp=version;
  if(auto&&(!playing||!idle()))return;
  // A failed image should skip a whole set, keeping photos paired with maps.
  for(let attempt=1;attempt<total;attempt++){
   requested=wrap(requested+step);
   const next=requested;
   if(next===group)break;
   const images=await prepare(next);
   if(stamp!==version)return;
   if(!available()||(auto&&(!playing||!idle())))break;
   if(images){paint(next,images);break}
  }
  schedule()
 }
 function play(value){
  playing=value;
  const label=playing?'Pause':'Play';
  toggle.querySelector('span').textContent=label;
  toggle.title=label+' slideshow';toggle.setAttribute('aria-label',toggle.title);
  toggle.classList.toggle('stopped',!playing);
  schedule()
 }
 toggle.onclick=()=>play(!playing);
 $('previousSet').onclick=()=>change(-1);
 $('nextSet').onclick=()=>change(1);
 document.addEventListener('visibilitychange',schedule);
 window.addEventListener('pagehide',stopTimers);
 window.addEventListener('pageshow',schedule);
 motion.addEventListener('change',()=>play(!motion.matches));
 const observer=new MutationObserver(schedule);
 for(const el of [$('home'),$('pickPanel'),...document.querySelectorAll('#home dialog')])
  observer.observe(el,{attributes:true,attributeFilter:['open','hidden']});
 for(const button of [...photos,...maps]){
  button.addEventListener('focus',()=>{if(button.matches(':focus-visible'))schedule()});
  button.addEventListener('blur',()=>queueMicrotask(schedule));
  button.addEventListener('pointerdown',event=>{
   stopTimers();
   // A drag can finish outside the card, including when scrolling on a phone.
   const release=e=>{
    if(e.pointerId!==event.pointerId)return;
    window.removeEventListener('pointerup',release,true);
    window.removeEventListener('pointercancel',release,true);
    const stamp=version;
    requestAnimationFrame(()=>{if(stamp===version)schedule()})
   };
   window.addEventListener('pointerup',release,true);
   window.addEventListener('pointercancel',release,true)
  })
 }
 play(playing);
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
  stopTimers();
  current=(i+cards.length)%cards.length;region=map;
  const d=cards[current];
  const credits=$('galleryCredit');
  credits.replaceChildren();
  if(!region){
   const license={'CC BY-SA 4.0':'https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 3.0':'https://creativecommons.org/licenses/by-sa/3.0/','CC BY 4.0':'https://creativecommons.org/licenses/by/4.0/','CC0 1.0':'https://creativecommons.org/publicdomain/zero/1.0/'}[d.license];
   credits.append(creditLink(d.authorUrl||d.source,d.credit),' · ',creditLink(license,d.license),' · ',creditLink(d.source,'Wikimedia Commons'))
  }
  $('galleryTitle').textContent=region?d.map:d.title;
  $('galleryIndex').textContent=(current+1)+' / '+cards.length;
  $('viewPhoto').setAttribute('aria-pressed',String(!region));
  $('viewRegion').setAttribute('aria-pressed',String(region));
  $('viewPhoto').title='Show '+d.title;
  $('viewRegion').title='Show the '+d.map+' map';
  magnify(false);suppressClick=false;
  art.alt=region?d.mapAlt:d.alt;art.src=region?d.full:d.src;
  if(!dialog.open)dialog.showModal();
 }
 photos.forEach((node,i)=>node.onclick=()=>show(group*size+i,false));
 maps.forEach((node,i)=>node.onclick=()=>show(group*size+i,true));
 $('viewPhoto').onclick=()=>show(current,false);
 $('viewRegion').onclick=()=>show(current,true);
 $('prevView').onclick=()=>show(current-1,region);
 $('nextView').onclick=()=>show(current+1,region);
 $('closeView').onclick=()=>dialog.close();
 dialog.onclose=()=>{drag=null;art.removeAttribute('src');schedule()};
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
