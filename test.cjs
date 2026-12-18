'use strict';
// All test lists are generated in memory.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {deflateRawSync} = require('node:zlib');
const {readFileSync,statSync} = require('node:fs');
const {join} = require('node:path');

test('Each slideshow photo has its own matching map preview and full-size map',()=>{
  const html=readFileSync(join(__dirname,'index.html'),'utf8');
  const files=[...html.matchAll(/(?:data-full|src)="gallery\/([^"]+)"/g)].map(match=>match[1]);
  const photos=files.filter(file=>file.endsWith('.jpg'));
  const previews=files.filter(file=>file.endsWith('-preview.png'));
  const maps=files.filter(file=>file.endsWith('.png')&&!file.endsWith('-preview.png'));
  const pairs=[
    ['positano','southern-europe'],['lake-louise','canada'],['kyoto','east-asia'],
    ['machu-picchu','south-america'],['wadi-rum','west-asia'],['reine','northern-europe'],
    ['oia','greece'],['tower-bridge','united-kingdom'],['ha-long','southeast-asia'],
    ['mont-saint-michel','western-europe'],['neuschwanstein','germany'],['chefchaouen','north-africa']
  ];
  assert.deepEqual(photos,pairs.map(([photo])=>photo+'.jpg'));
  assert.deepEqual(previews,pairs.map(([,map])=>map+'-preview.png'));
  assert.deepEqual(maps,pairs.map(([,map])=>map+'.png'));
  for(const file of files) assert.ok(statSync(join(__dirname,'gallery',file)).size>0,file);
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
