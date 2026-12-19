const test=require('node:test');
const assert=require('node:assert/strict');
const {ask}=require('../scripts/advisor.cjs');
test('Match the selected connector photo instead of the video cover',()=>{
 const r=ask('Can I see the 1.27mm 2 pin male round plug?');
 assert.equal(r.items[0].option,'2P male 5pcs');
 assert.match(r.image.url,/H42252/);
 assert.match(r.answer,/2P/i);
 assert(!ask('Is this 1.27mm 2 or 3 pin male plug?').image);
 assert(!ask('1.27mm 2 pin male or female plug').image);
 assert(!ask('1.27mm 两针公插有图片吗？').image);
});
test('Preserve conflicting labels as a warning, never infer gender',()=>{
 const q=ask('Which 1.25mm to JR female adapter in the 4 piece set?');
 assert.match(q.answer,/photo.*male/i);assert(!q.items.some(i=>i.sku));
 assert.match(ask('1005013636089110 12000061796274145').answer,/photo.*male/i);
 assert.match(ask('Can you crimp 26AWG on a ZH1.5 connector?').answer,/28AWG.*confirm/i);
});
test('Image links are indexed by product and verified option, with no private fields',()=>{
 const db=require('../assets/ofly.json');
 for(const [id,photos] of Object.entries(require('../assets/diagrams.json'))){
  assert(db[id]);for(const row of photos){
   if(row.option)assert(Object.values(db[id].variants).includes(row.option));
   if(row.url)assert.match(row.url,/^https:\/\/ae-pic-a1\.aliexpress-media\.com\/kf\/[A-Za-z0-9_.]+(?:\?has_lang=1&ver=1_960x960q75\.jpg_)?\.(?:avif|png)$/);
  }
 }
});
