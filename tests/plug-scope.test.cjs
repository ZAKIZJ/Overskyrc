const test=require('node:test');
const assert=require('node:assert/strict');
const {ask}=require('../scripts/advisor.cjs');
test('A plug pitch on its own cannot choose a motor controller',()=>{
 const q=ask('Which 1.25mm plug on the MX-5A micro ESC is for the battery?');
 assert.match(q.answer,/2.pin.*battery.*3.pin.*receiver/i);assert(!q.items.some(x=>x.sku));
 const r=ask('MX-5A ESC with 1mm receiver plug and 1.25mm battery plug');
 assert.equal(r.items[0].option,'ESC with 1mm 1.25mm');assert.match(r.image.url,/Sf0af/);
 assert(!ask('MX-5A two-way ESC 1mm receiver and 1.25mm battery').image);
});
test('When the motor picture contradicts itself the assistant does not guess',()=>{
 const r=ask('What connector comes on the 1106 4000KV motor with 180g thrust?');
 assert.match(r.answer,/2\.0 mm.*1\.5 mm/);assert(!r.image);assert(!r.items.some(x=>x.sku));
});
