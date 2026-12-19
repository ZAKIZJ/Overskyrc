const test=require('node:test');
const assert=require('node:assert/strict');
const {ask}=require('../scripts/advisor.cjs');
test('A single relevant image is optional, with an independent text answer',()=>{
 const q=ask('How do I tell clockwise from counterclockwise on the BL30 ducted fan?');
 assert.match(q.answer,/left.*CW.*right.*CCW/i);
 assert.match(q.image.url,/^https:\/\/ae-pic-a1\.aliexpress-media\.com\/kf\/S7aed/);
 assert.equal(q.items[0].id,'1005006282752781');
 assert(!q.items[0].sku);
 assert(!ask('How heavy is the BL30 fan?').image);
 assert.match(ask('What size opening for my BL30 ducted fan?').answer,/35.*32.*34.*opening/i);
 for(const q of ['BL30涵道正反转怎么分？','Can I use any 30mm EDF?','Which way does my BL30 motor by itself turn?','How to compare BL30 with another 30mm fan?'])assert(!ask(q).image);
});
test('Plug choice and support stay scoped to the right product',()=>{
 const q=ask('Which 3A micro brushless ESC has a 1.0mm receiver plug and a battery plug?');
 assert.match(q.answer,/plugs1.*plugs2.*1.25/i);
 assert(!q.items.some(i=>i.sku));
 assert.match(ask('Is the spare port on my AR52 X FlySky 2A receiver for telemetry?').answer,/spare.*telemetry/i);
 assert.doesNotMatch(ask('Is the port on my unrelated receiver for telemetry?').answer,/spare/i);
});
test('Only public compact seller notes and secondary AI hints are distributed',()=>{
 const data=require('../assets/details.json');
 for(const [id,r] of Object.entries(data)){
  assert(require('../assets/ofly.json')[id]);
  assert(r.description && r.description.length<480);
  assert.doesNotMatch(JSON.stringify(r),/@|https?:|\d{10,}/);
 }
 assert.match(data['1005002099400253'].description,/9 mm/);
 assert.match(data['1005002099400253'].aiCaution,/D03013/);
});
