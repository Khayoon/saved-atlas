'use strict';
// All test lists are generated in memory.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {deflateRawSync} = require('node:zlib');
const {readFileSync,statSync} = require('node:fs');
const {join} = require('node:path');

const shuffleDeck=require('./gallery.js');
const galleryPage=readFileSync(join(__dirname,'index.html'),'utf8');
function imagesIn(id){
  const block=galleryPage.split('<template id="'+id+'">')[1].split('</template>')[0];
  return Array.from(block.matchAll(/<img [^>]+>/g),([tag],id)=>({
    id,...Object.fromEntries(Array.from(tag.matchAll(/(?:data-)?([a-z-]+)="([^"]*)"/g),m=>[m[1],m[2]]))
  }));
}
const catalog=imagesIn('destinations');
test('Each destination has a credited photo and the correct preview and full map',()=>{
  const expected={
    'southern-europe':'positano taormina',
    'canada':'lake-louise vancouver',
    'east-asia':'kyoto wuzhen',
    'south-america':'machu-picchu iguazu',
    'west-asia':'wadi-rum cyprus petra',
    'northern-europe':'reine skogafoss nyhavn',
    'greece':'oia athens',
    'united-kingdom':'tower-bridge glenfinnan edinburgh',
    'southeast-asia':'ha-long angkor wat-arun batu',
    'western-europe':'mont-saint-michel bruges brussels',
    'germany':'neuschwanstein rothenburg',
    'north-africa':'chefchaouen',
    'australia-new-zealand':'milford uluru',
    'colombia-guyana':'cocora guatape',
    'united-states':'antelope bryce monument yosemite yellowstone golden-gate',
    'switzerland-austria':'hallstatt matterhorn salzburg',
    'france':'gordes carcassonne colmar louvre',
    'italy':'rome florence cinque-terre portofino milan',
    'spain':'alhambra segovia',
    'portugal':'belem',
    'turkey':'istanbul ephesus',
    'south-caucasus':'armenia mestia',
    'iran':'persepolis',
    'central-asia':'bukhara',
    'tunisia':'el-jem',
    'egypt-libya':'saqqara',
    'singapore':'singapore',
    'japan':'tokyo osaka',
    'southern-africa':'cape'
  };
  const maps=imagesIn('regionMaps');
  const files=new Set();
  for(const sheet of maps){
    assert.equal(sheet.src,'gallery/'+sheet.region+'-preview.png');
    assert.equal(sheet.full,'gallery/'+sheet.region+'.png');
    assert.ok(sheet.map&&sheet.count&&sheet.alt);
    files.add(sheet.src);files.add(sheet.full);
    const names=catalog.filter(p=>p.region===sheet.region).map(p=>p.src);
    assert.deepEqual(names.sort(),expected[sheet.region].split(' ').map(k=>'gallery/'+k+'.jpg').sort());
  }
  for(const photo of catalog){
    assert.ok(photo.name&&photo.title&&photo.alt&&photo.credit&&photo.country&&photo.continent);
    assert.ok(photo.source.startsWith('https://commons.wikimedia.org/wiki/File:'));
    assert.ok(photo['license-url'].startsWith('https://creativecommons.org/'));
    assert.ok(maps.some(s=>s.region===photo.region));
    files.add(photo.src);
  }
  assert.equal(catalog.length,66);
  assert.equal(maps.length,29);
  assert.equal(files.size,124);
  for(const file of files)assert.ok(statSync(join(__dirname,file)).size>0,file);
});
test('Shuffling shows every destination once, keeps maps distinct and excludes the last opening trio',()=>{
  let seed=1345;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const openers=new Set();
  let previous=[];
  for(let turn=0;turn<500;turn++){
    const order=shuffleDeck(catalog,previous,random);
    assert.equal(new Set(order).size,catalog.length);
    assert.equal(order.length,catalog.length);
    assert.ok(order.slice(0,3).every(p=>!previous.includes(p.id)));
    openers.add(order[0].id);
    previous=order.slice(0,3).map(p=>p.id);
    for(let n=0;n<order.length;n+=3){
      const triple=order.slice(n,n+3);
      assert.equal(new Set(triple.map(p=>p.region)).size,3);
      assert.equal(new Set(triple.map(p=>p.country)).size,3);
      assert.ok(new Set(triple.map(p=>p.continent)).size>1);
    }
  }
  assert.ok(openers.size>60);
});

globalThis.window = globalThis;
for (const script of ['import','geocode','terrain','climate']) require('./' + script + '.js');
const header = 'Title,Note,URL,Tags,Comment\r\n';
const link='https://www.google.com/maps/search/43.66,-79.39';
const csv = header + '"West, park","With a ""quote""\nand newline","'+link+'",,\r\n' +
  'Check this,,https://maps.app.goo.gl/short,,\r\n' +
  'Other,,https://example.org,,\r\n';

function zip(files) {
  const chunks=[], directory=[];
  let offset=0;
  for(const [path,content] of Object.entries(files)){
    const bytes=Buffer.from(content),name=Buffer.from(path),data=deflateRawSync(bytes);
    const local=Buffer.alloc(30),record=Buffer.alloc(46);
    local.writeUInt32LE(0x04034b50);
    local.writeUInt16LE(20,4);
    local.writeUInt16LE(8,8);
    local.writeUInt32LE(SavedReader.crc32(bytes),14);
    local.writeUInt32LE(data.length,18);
    local.writeUInt32LE(bytes.length,22);
    local.writeUInt16LE(name.length,26);
    record.writeUInt32LE(0x02014b50);
    local.copy(record,6,4,30);
    record.writeUInt32LE(offset,42);
    chunks.push(local,name,data);
    directory.push(record,name);
    offset+=local.length+name.length+data.length;
  }
  const end=Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(directory.length/2,8);
  end.writeUInt16LE(directory.length/2,10);
  end.writeUInt32LE(Buffer.concat(directory).length,12);
  end.writeUInt32LE(offset,16);
  return new File([...chunks,...directory,end],'test.zip');
}
test('Maps-only archives point people back to Saved',async()=>{
  await assert.rejects(SavedReader.entries([zip({'Takeout/Maps/Saved Places.json':'{}','Takeout/Maps (your places)/Places.csv':csv})]),/Saved.*skip both Maps/i);
});
test('direct CSV keeps quotes, notes and unlocated links',async()=>{
  const files=await SavedReader.entries([new File(['\ufeff'+csv],'List.csv')]);
  const {items,skipped}=await SavedReader.selected(files);
  assert.equal(items.length,2);
  assert.equal(items[0].title,'West, park');
  assert.equal(items[0].note,'With a "quote"\nand newline');
  assert.equal(items[1].lat,null);
  assert.equal(skipped,1);
});
test('Saved ZIP combines lists and ignores other exports',async()=>{
  const archive=zip({'Takeout/Maps/Saved Places.csv':csv,'Takeout/Saved/Walks.csv':csv,
    'Takeout/Saved/Want to go.csv':header+'Walk,Also here,"'+link+'",,\n','Takeout/Other/Data.csv':csv});
  const files=await SavedReader.entries([archive]);
  assert.deepEqual(files.map(f=>f.name),['Walks','Want to go']);
  const {items,dupes}=await SavedReader.selected(files);
  assert.equal(items.length,2);assert.equal(dupes,1);
  assert.equal(items[0].label,'Walks / Want to go');
  assert.match(items[0].note,/Also here/);
});
test('rejects non-Maps links and malformed inputs',async()=>{
  for(const bad of ['javascript:alert(1)','https://www.google.com@invalid.example/maps','https://google.com.example/maps'])
    assert.equal(SavedReader.mapsLink(bad),'');
  await assert.rejects(SavedReader.entries([new File(['broken'],'bad.zip')]),/incomplete/i);
  assert.throws(()=>SavedReader.parse('Title,URL\n"oops'),/Incomplete CSV/);
  assert.equal(SavedReader.parse('A;B\n"x;y";"hi"')[1][0],'x;y');
});
test('metro areas and climate use the local world data',async()=>{
  const {place}=await SavedGeography.prepare();
  for(const [lat,lon,name] of [[43.66,-79.39,'Greater Toronto Area (GTA)'],[43.31,-79.8,'Greater Toronto Area (GTA)'],[43.25,-79.86,'Hamilton metro'],[40.75,-73.99,'New York City metro'],[35.68,139.76,'Greater Tokyo'],[48.85,2.32,'Greater Paris'],[-33.856,151.2,'Greater Sydney']]){
    const p=place({lat,lon,title:'Park',url:'',label:'Test',note:'',kind:'Pin'});
    assert.equal(p[15],name);assert.equal(p[17],'metro');assert.equal(p[14][0].length,12);
  }
  assert.equal(place({lat:null,lon:null,title:'Short link'})[1],'Check location');
});
