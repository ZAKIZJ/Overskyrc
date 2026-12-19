const test=require('node:test');
const assert=require('node:assert/strict');
const {ask}=require('../scripts/advisor.cjs');
test('Troubleshooting uses the actual pack rather than a multi-protocol title',()=>{
 const q=ask('My mini receiver will not bind to my Spektrum radio. The packet says FrSky D16 ACCST.');
 assert.match(q.answer,/label.*D16 ACCST.*DSM/i);assert(!q.items.some(i=>i.sku));
 assert.doesNotMatch(ask('My Spektrum receiver will not bind').answer,/D16 ACCST/);
 assert.doesNotMatch(ask('我的接收机对不上频怎么办？').answer,/AliExpress/);
});
test('Identify a bench test as limited evidence',()=>{
 const q=ask('1005004511720442 reviews');
 assert.match(q.answer,/TX16S.*bench|bench.*TX16S/i);
 assert.match(q.answer,/gyro.*not|not.*gyro/i);
});
