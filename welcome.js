'use strict';
(()=>{
const $=id=>document.getElementById(id),pick=$('importFiles'),zone=$('dropzone'),error=$('fileError');
const ready=new Promise(resolve=>{if(document.readyState==='complete')resolve();else document.addEventListener('DOMContentLoaded',resolve,{once:true})});
let entries=[],busy=false,geoPromise=null;
function panel(id,msg=''){
 for(const k of ['pickPanel','working','selection'])$(k).hidden=k!==id;
 busy=id==='working';error.hidden=!msg;error.textContent=msg;
 $('sampleBtn').disabled=busy;
}
function working(stage,detail=''){
 $('stage').textContent=stage;$('detail').textContent=detail;panel('working')
}
const pause=()=>new Promise(resolve=>setTimeout(resolve,0));
async function guarded(work){
 if(busy)return;
 try{await work()}
 catch(e){
  let message=e.message;
  if(!message||e instanceof TypeError||e instanceof RangeError||e instanceof DOMException)message='Unable to open that file. Extract the Takeout ZIP and choose a CSV in Saved, or try the sample in a current browser.';
  panel(entries.length>1?'selection':'pickPanel',message);
  error.scrollIntoView({block:'nearest'})
 }
}
function choose(){
 const chosen=[...$('listChoices').querySelectorAll('input:checked')].map(e=>entries[Number(e.value)]);
 $('selectionCount').textContent=chosen.length+' of '+entries.length;
 $('continueBtn').disabled=!chosen.length;
 return chosen
}
function select(files){
 return guarded(async()=>{
  entries=[];working('Looking for Saved…','Reading the file directory in your browser.');
  entries=await SavedReader.entries(files);
  if(entries.length===1)return open(entries);
  const preferred=entries.filter(e=>/^want to go$/i.test(e.name.trim()));
  const frag=document.createDocumentFragment();$('listChoices').replaceChildren();
  entries.forEach((e,i)=>{
   const label=document.createElement('label'),box=document.createElement('input');
   box.type='checkbox';box.value=i;box.checked=preferred.length?preferred.includes(e):e.length>0;
   label.append(box,document.createTextNode(e.name||'Saved list'));frag.append(label)
  });
  $('listChoices').append(frag);choose();panel('selection');
  const first=$('listChoices').querySelector(':checked');if(first)$('listChoices').scrollTop=first.offsetTop-$('listChoices').firstElementChild.offsetTop;
  $('continueBtn').focus({preventScroll:true})
 })
}
async function open(selected,sample=false){
 working('Reading your lists…','Checking for Google Maps links.');
 await pause();
 const {items,skipped,dupes}=await SavedReader.selected(selected);
 working('Building your atlas…','Locating '+items.length.toLocaleString('en-US')+' places on this device.');
 await ready;await pause();
 if(!geoPromise)geoPromise=SavedGeography.prepare().catch(e=>{geoPromise=null;throw e});
 const {geo,place}=await geoPromise;
 const rows=[];
 for(let i=0;i<items.length;i++){
  rows.push(place(items[i]));
  if(i%300===299){$('detail').textContent='Mapped '+(i+1).toLocaleString('en-US')+' of '+items.length.toLocaleString('en-US');await pause()}
 }
 const bytes=new TextEncoder().encode(JSON.stringify(rows.map(r=>r[8])));
 const key=crypto.subtle?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join(''):String(SavedReader.crc32(bytes));
 const missing=rows.filter(r=>r[1]==='Check location').length;
 const stats=[missing?missing+' to check':'',skipped?skipped+(skipped===1?' non-place row skipped':' non-place rows skipped'):'',dupes?dupes+(dupes===1?' duplicate link merged':' duplicate links merged'):''];
 const count=rows.length.toLocaleString('en-US')+(rows.length===1?' place':' places');
 const text=[sample?'Sample places':selected.length===1?selected[0].name:selected.length+' lists',count,...stats].filter(Boolean).join(' · ');
 $('home').hidden=true;$('workspace').hidden=false;document.body.classList.remove('welcome');window.scrollTo(0,0);
 try{
  launchSavedAtlas(rows,geo,'saved-atlas-v1-'+key,text)
 }catch(e){
  $('workspace').hidden=true;$('home').hidden=false;document.body.classList.add('welcome');
  throw Error('The atlas could not start. Refresh this page and try a smaller CSV.')
 }
 document.title=sample?'Sample · Saved Atlas':'Your places · Saved Atlas';
 entries=[];$('listChoices').replaceChildren();pick.value='';
 $('newList').setAttribute('aria-label','New list');
 $('bar').setAttribute('tabindex','-1');$('bar').focus({preventScroll:true});
 const message=[sample?'Sample atlas':count,...stats].filter(Boolean).join(' · ');
 $('toast').textContent=message;$('toast').hidden=false;
 setTimeout(()=>{if($('toast').textContent===message)$('toast').hidden=true},4300)
}
$('browse').onclick=()=>pick.click();
pick.onchange=()=>{const files=Array.from(pick.files||[]);pick.value='';if(files.length)select(files)};
$('listChoices').onchange=choose;
for(const id of ['selectAll','selectNone'])$(id).onclick=()=>{
 for(const c of $('listChoices').querySelectorAll('input'))c.checked=id==='selectAll';choose()
};
$('continueBtn').onclick=()=>guarded(()=>open(choose()));
document.querySelector('.startOver').onclick=()=>{entries=[];$('listChoices').replaceChildren();panel('pickPanel');$('browse').focus()};
for(const [b,d]of [['privacyBtn','privacyDialog'],['helpBtn','helpDialog']])$(b).onclick=()=>$(d).showModal();
for(const btn of document.querySelectorAll('.closeInfo'))btn.onclick=()=>btn.closest('dialog').close();
window.addEventListener('dragover',e=>{e.preventDefault();if(!busy)zone.classList.add('drag')});
window.addEventListener('dragleave',e=>{if(!e.relatedTarget)zone.classList.remove('drag')});
window.addEventListener('drop',e=>{e.preventDefault();zone.classList.remove('drag');if(!busy&&e.dataTransfer.files.length)select([...e.dataTransfer.files])});
// Illustrative map points only. No imported lists are bundled.
$('sampleBtn').onclick=()=>guarded(()=>{
 const sample=[
  ['Riverside walk',38.706,-9.138],['Hilltop lookout',38.714,-9.133],['Coffee stop',38.71,-9.144],['Botanical garden',38.718,-9.15],['Castle in the hills',38.798,-9.39],
  ['Market square',41.149,-8.61],['Bridge walk',41.14,-8.61],['Gallery visit',41.15,-8.624],
  ['Lakeside park',43.638,-79.395],['Museum morning',43.667,-79.394],['Evening market',43.649,-79.372],['Garden trail',43.329,-79.80],['Forest trail',48.18,-85.76],
  ['Garden by the river',35.014,135.773],['Temple walk',34.995,135.785],['Tea house',35.002,135.776],
  ['Harbour lookout',-33.856,151.215],['City park',-33.87,151.212]
 ];
 const csv='Title,Note,URL,Tags,Comment\n'+sample.map(([t,a,b])=>t+',Illustrative sample,"https://www.google.com/maps/search/?api=1&query='+a+','+b+'",,').join('\n');
 return open([{name:'Sample places',read:async()=>csv,length:csv.length}],true)
});
})();
