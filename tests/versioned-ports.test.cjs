const test=require('node:test');
const assert=require('node:assert/strict');
const {ask}=require('../scripts/advisor.cjs');
test('Port diagram needs the correct board and version',()=>{
 const a=ask('Where is the aileron port on my RX42 V2.30 receiver?');
 assert.match(a.answer,/Port 1 AIL.*Port 2 ELE/); assert.equal(a.items[0].id,'1005001553662273');
 for(const q of ['Where is the aileron port on my RX42E V2.30?','RX42 receiver port diagram','RX42 V2.31 rudder port'])assert.doesNotMatch(ask(q).answer,/Port 1 AIL/);
});
test('Compare transmitter throttle and ESC plug options without guessing a bundle',()=>{
 const a=ask('Which mode of the X6 transmitter has left hand throttle?');
 assert.match(a.answer,/Mode 2.*left/);assert(!a.items[0].sku);
 assert.match(ask('Which XP12A red JST plug goes to the motor?').answer,/banana.*JR motor/);
});
