const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const version = require('../package.json').version;
// Generate real PNG icons with a small, deterministic cactus mark.
function crc(buf) {
  let c = 0xffffffff;
  for (const b of buf) { c ^= b; for (let i=0;i<8;i++) c = (c >>> 1) ^ ((c & 1) ? 0xedb88320 : 0); }
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const name = Buffer.from(type), len=Buffer.alloc(4), check=Buffer.alloc(4);
  len.writeUInt32BE(data.length); check.writeUInt32BE(crc(Buffer.concat([name,data])));
  return Buffer.concat([len,name,data,check]);
}
function icon(size) {
  const header=Buffer.alloc(13); header.writeUInt32BE(size,0); header.writeUInt32BE(size,4); header[8]=8; header[9]=6;
  const raw=Buffer.alloc(size*(size*4+1));
  const segments=[[.5,.78,.5,.20],[.5,.49,.29,.49],[.29,.49,.29,.32],[.5,.62,.71,.62],[.71,.62,.71,.40]];
  function dist(x,y,[a,b,c,d]){const t=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2)));return Math.hypot(x-a-t*(c-a),y-b-t*(d-b));}
  for(let y=0;y<size;y++) for(let x=0;x<size;x++){
    const u=(x+.5)/size,v=(y+.5)/size;
    const inside=Math.hypot(Math.max(0,Math.abs(u-.5)-.34),Math.max(0,Math.abs(v-.5)-.34))<=.14;
    const mark=segments.some(s=>dist(u,v,s)<.052);
    const pixel=mark?[147,217,170,255]:[26,66,45,inside?255:0];
    raw.set(pixel,y*(size*4+1)+1+x*4);
  }
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
}
fs.rmSync(output,{recursive:true,force:true});
for(const browser of ['chrome','firefox']){
  const dir=path.join(output,browser); fs.mkdirSync(path.join(dir,'icons'),{recursive:true});
  for(const file of ['core.js','content.js','popup.js','popup.html','popup.css']) fs.copyFileSync(path.join(root,'src',file),path.join(dir,file));
  const icons={16:'icons/icon16.png',48:'icons/icon48.png',128:'icons/icon128.png'};
  for(const size of [16,48,128]) fs.writeFileSync(path.join(dir,icons[size]),icon(size));
  const manifest={manifest_version:3,name:'Saguaro',version,description:'Instagram auto-scroll and auto-like with explicit session controls.',permissions:['activeTab'],host_permissions:['https://www.instagram.com/*'],action:{default_popup:'popup.html',default_title:'Saguaro',default_icon:icons},icons,content_scripts:[{matches:['https://www.instagram.com/*'],js:['core.js','content.js'],run_at:'document_idle'}]};
  if(browser==='firefox') manifest.browser_specific_settings={gecko:{id:'saguaro-auto-liker@example.com',strict_min_version:'140.0',data_collection_permissions:{required:['none']}}};
  fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
  console.log('Built '+dir);
}
