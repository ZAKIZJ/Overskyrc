const test=require('node:test');
const assert=require('node:assert/strict');
const {ask}=require('../scripts/advisor.cjs');
test('Only recommend an exact servo after the buyer specifies pitch AND rotation',()=>{
 const r=ask('I need the Blue Arrow micro servo with a 1mm plug. Which direction do I need?');
 assert.match(r.answer,/clockwise/i);assert(!r.items.some(i=>i.sku));
 const cw=ask('I need a Blue Arrow micro servo with a 1 mm plug and clockwise rotation.');
 assert.equal(cw.items[0].option,'with 1.0mm forward');
 assert.match(cw.image.url,/S17e766/);
 const conflict=ask('Blue Arrow micro servo 1.25mm counterclockwise');
 assert.match(conflict.answer,/1\.25.*1\.5 mm/);assert(!conflict.image);assert(!conflict.items.some(i=>i.sku));
 assert.match(ask('12000042114418412').answer,/photo.*1\.5 mm/);
 assert.equal(ask('Blue Arrow micro servo 1.5mm counterclockwise').items[0].option,'with 1.5mm reverse');
 for(const q of ['Blue Arrow micro servo 1mm forward or reverse','Blue Arrow micro servo 1mm 1.5mm forward','Blue Arrow servo 1mm not clockwise'])assert(!ask(q).items.some(i=>i.sku));
});
test('Limit troubleshooting and electrical notes to the specific option',()=>{
 const r=ask('My FlySky 2A receiver in the 1104 motor kit is flashing fast. How do I bind it?');
 assert.match(r.answer,/15 seconds/);assert.match(r.answer,/does not confirm/i);
 assert.doesNotMatch(ask('My receiver is flashing fast. How do I bind it?').answer,/15 seconds/);
 const gyro=ask('Can the 12A Spektrum gyro receiver run at 12A on 3S?');
 assert.match(gyro.answer,/5A.*3S/);assert.match(gyro.answer,/servo/i);assert(!gyro.items.some(i=>i.sku));
 const pack=ask('What comes with the 1504 2800KV motor kit with the speed controller and propeller?');
 assert.match(pack.answer,/mount/i);assert.match(pack.answer,/prop saver/i);
 assert.doesNotMatch(ask('What does the speed controller weigh?').answer,/4\.13/);
});
test('Cable length is grounded in the specific description, support notes do not leak links across languages',()=>{
 const y=ask('How long is the 1.25 mm Y cable for two servos?');
 assert.match(y.answer,/10\s?\+\s?5\s?cm/);
 assert.match(y.answer,/1\.5\s?g/);
 const zh=ask('舵机是三根线，能不能换成五线舵机？');
 assert.match(zh.answer,/控制板/);
 assert.doesNotMatch(JSON.stringify(zh),/aliexpress|Ofly/);
 assert.doesNotMatch(JSON.stringify(ask('How do I bind this receiver?')),/taobao/);
});
