const test=require('node:test');
const assert=require('node:assert/strict');
const {ask}=require('../scripts/advisor.cjs');
test('A sold out video transmitter never points to the frame kit',()=>{
 for(const q of ['Do you have the video transmitter with OSD on the F3 EVO page?', '12000032389669801']){
  const r=ask(q);assert.equal(r.state,'unavailable');assert(!r.items.some(i=>i.sku));assert(!r.image);
 }
 const r=ask('What comes with the F3 EVO frame motors props kit?');
 assert.equal(r.items[0].option,'Frame motors props');assert.match(r.answer,/camera mount/);assert.match(r.image.url,/S05b2/);
});
test('Linear servo needs a side and plug, and the right photo',()=>{
 for(const [side,code] of [['left','H3d01ee'],['right','H707a6'],['pair','H3fb0d3']]){
  const r=ask('Show me the '+side+' 1.5g linear servo with 9mm travel and a 1.25mm plug');
  assert.match(r.image.url,new RegExp(code));assert.match(r.items[0].option.toLowerCase(),new RegExp(side));
 }
 for(const q of ['9mm travel linear servo left or right?', '9mm travel linear servo left 1.25mm or JR','9mm linear servo 1.25mm left not right','9mm linear servo with no plug','D03013 9mm linear servo 1.25mm left','9mm linear servo for 1.25mm left with 1mm plug'])assert(!ask(q).items.some(i=>i.sku),q);
});
test('Confirm charger contents and distinguish buyer questions from seller evidence',()=>{
 const r=ask('Does the WLtoys four-way charger with PH2.0 come with adapters?');
 assert.equal(r.items[0].option,'4in1 charger PH2');assert.match(r.answer,/four adapter leads/);
 assert.match(ask('What battery connector fits my AR3201G-A2?').answer,/capacity.*connector/i);
 assert.match(ask('Which is the battery plug on the 1504 2800KV motor kit with a speed controller?').answer,/JST.*battery.*BEC/i);
});
