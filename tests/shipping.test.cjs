const test=require('node:test');
const assert=require('node:assert/strict');
const {ask}=require('../scripts/advisor.cjs');
test('A buyer asking for a delivery estimate does not get an invented dispatch date',()=>{
 assert.match(ask('How long does it take to ship?').answer,/dispatch/i);
 assert.doesNotMatch(ask('速卖通无忧物流标准是几天到？').answer,/Seller/);
 assert.match(ask('How soon can I get delivery of the battery pack?').answer,/Seller/);
});
test('Ofly shipping estimates distinguish a battery from its accessories',()=>{
 for(const q of ['How do you ship a servo?','How long does delivery take for the battery charger?','How much is shipping on a battery connector?','AliExpress shipping time for a receiver without batteries?']){
  const a=ask(q).answer;assert.match(a,/AliExpress Standard Shipping/);assert.doesNotMatch(a,/Seller.s Shipping/);assert.match(a,/13.19 days/);assert.match(a,/checkout/);assert.doesNotMatch(a,/25\.71/);
 }
 for(const q of ['How will a LiPo battery be shipped on AliExpress?', 'How do you ship LiPo batteries?','How long for delivery of a 380mAh pack?','Can you ship the plane with a battery included?']){
  const a=ask(q).answer;assert.match(a,/Seller.s Shipping/);assert.doesNotMatch(a,/Standard Shipping/);assert.match(a,/estimated.*13.19 days/i);
 }
 assert.match(ask('What are your shipping options?').answer,/Standard Shipping.*Seller.s Shipping/);
});
test('Ofly estimates do not become a promise for other stores or orders',()=>{
 for(const q of ['淘宝买电池几天到？','Where is my shipment?','MXR62 delivery from Dronetrex?','How quickly does your independent website ship?','Do you offer a battery charger?','order status and shipping','Can I connect the battery to my receiver?'])assert.doesNotMatch(ask(q).answer,/13.19/);
 const zh=ask('速卖通的电池一般走什么物流，多久送达？');assert.match(zh.answer,/Seller.s Shipping.*13.19/);assert.doesNotMatch(JSON.stringify(zh),/aliexpress\.com/i);
 for(const q of ['速卖通舵机运费多少？','速卖通无忧物流标准是几天到？','速卖通一般走什么物流？']){
  assert.match(ask(q).answer,/AliExpress Standard Shipping.*结算/);
  assert.doesNotMatch(ask(q).answer,/无忧物流/);
 }
 assert.match(ask('How do you ship a battery and a servo together?').answer,/mixed|together|separate/i);
});
