const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const cp=require('node:child_process');
const root=path.resolve(__dirname,'..');
test('build packages contain every manifest and popup asset',()=>{
 cp.execFileSync(process.execPath,[path.join(root,'scripts/build.cjs')]);
 for(const browser of ['chrome','firefox']){
  const dir=path.join(root,'dist',browser),manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json')));
  const assets=[manifest.action.default_popup,...Object.values(manifest.icons),...manifest.content_scripts.flatMap(x=>x.js)];
  const html=fs.readFileSync(path.join(dir,manifest.action.default_popup),'utf8');
  assets.push(...Array.from(html.matchAll(/(?:src|href)="([^":]+\.(?:js|css|png))"/g),m=>m[1]));
  for(const asset of assets) assert.ok(fs.existsSync(path.join(dir,asset)),asset);
  for(const asset of ['core.js','content.js','popup.js']) cp.execFileSync(process.execPath,['--check',path.join(dir,asset)]);
  assert.equal(manifest.manifest_version,3);
 }
});
