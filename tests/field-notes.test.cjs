const test=require('node:test');
const assert=require('node:assert/strict');
const {ask}=require('../scripts/advisor.cjs');
test('The high voltage metal gear chart is tied to the pictured servo',()=>{
 const r=ask('What does the Blue Arrow high voltage metal gear servo weigh including the signal wire?');
 assert.match(r.answer,/4\.8 g.*1\.82/);
 assert.match(r.image.url,/S0eccb.*png$/);
 assert(!ask('What does the Blue Arrow servo weigh?').image);
});
test('Car receiver antenna advice is revision specific',()=>{
 for(const q of ['Where is the antenna on my RXC42-A3?', 'Does this tiny FlySky car receiver have an external antenna?']){
  const r=ask(q); assert.match(r.answer,/RXC52-A3.*internal antenna.*confirm/i); assert(!r.items.length);
 }
 for(const q of ['RXC42-A2 car receiver antenna','AR52 X FlySky antenna','RXC87 FlySky car receiver antenna'])assert.doesNotMatch(ask(q).answer,/RXC52/);
});
test('Weight pictures are samples and do not imply the selected option',()=>{
 for(const [q,w] of [['How heavy is the five channel micro receiver for electromagnetic servos?',/0\.41 g/],['How much does the 2.2g micro servo with 360 degree travel weigh?',/2\.77 g/]]){
  const r=ask(q);assert.match(r.answer,w);assert.match(r.answer,/sample/i);assert.ok(r.image.url);assert(!r.items.some(x=>x.sku));
 }
 assert(!ask('How heavy is a 2.2g battery?').image);
});
test('Duplicate prop colors and shared cover do not establish a variant',()=>{
 const r=ask('Which color comes with the 8520 brushed motors and 75mm props?');
 assert.match(r.answer,/red.*black/i);assert(!r.items.some(x=>x.sku));
 assert.match(ask('Does the AR3201 V2 cover photo show the DSM version?').answer,/FlySky.*DSM/);
 assert.match(ask('1005009278210148 description').answer,/7CH.*6CH/i);
});
