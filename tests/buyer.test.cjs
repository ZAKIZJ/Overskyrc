const {ask}=require('../scripts/advisor.cjs');
const test=require('node:test');
const assert=require('node:assert/strict');
test('A first-time buyer can choose a plug without a part number',()=>{
 for (const q of ['我想给轻型固定翼配个1.7克微型舵机，插头怎么选？','1.7 克超微型低压数码舵机选什么插头？','想买个1.7克微型舵机，给个链接']) {
  const r=ask(q);assert.equal(r.state,'clarify');assert.match(r.answer,/接口.*照片/);assert.doesNotMatch(r.answer,/PA030120|SKU|型号|商品号/);assert.equal(r.items.length,0);
 }
 for (const [q,sku] of [['想买1.7克超微型低压数码舵机，带1毫米插头的','4310984877304'],['1.7 克超微型低压数码舵机，要1.25毫米插头的','1.25mm']]) {
  const r=ask(q);assert.equal(r.items.length,1);assert.equal(r.items[0].options.length,1);
  assert((r.items[0].url+r.items[0].options[0].label).includes(sku));
  assert.doesNotMatch(r.answer,/PA030120|SKU|标准插头/);
  assert.match(r.answer,/先登录/);
 }
});
test('English buyers can use the title, plug and lead type',()=>{
 for (const [q,id,option] of [
  ['I need a 1.7g low voltage digital servo with a 1.25 mm plug.','1005001963269407','with 1.25mm plug'],
  ['Do you have a 1.7 gram micro servo with a Futaba plug?','1005001543464105','with Futaba plug'],
  ['Can I get a 1 mm 3-pin male-to-female extension cable for my receiver?','1005002639049410','1.0 male to female'],
  ['I need a 1.25 mm Y cable for my micro receiver.','1005005092298667','1.25mm Y cable'],
  ['I need a 1 mm male to male cable for my receiver.','1005002639049410','1.0 male to male']
 ]){const r=ask(q);assert.equal(r.items[0]?.id,id,q);assert.equal(r.items[0].option,option);assert(!JSON.stringify(r).includes('taobao'));}
});
test('Ambiguous requests get a plain follow-up instead of a guess',()=>{
 const r=ask('Which plug should I choose for a 1.7g micro servo?');
 assert.match(r.answer,/photo/i);assert.doesNotMatch(r.answer,/SKU|model|suffix/i);
 for(const q of ['I need a 1.7g servo with a 1.25mm plug','I need a 1.7g low voltage servo for 5V with a 1.25 mm plug','I need a 1.7g servo with a Futaba plug or a 1 mm plug','I need a 1 mm to 1.25 mm male to female cable','I need a 1.25 mm Y cable 20cm long','I need a 1.7g servo arm with a Futaba plug'])assert(!ask(q).items.some(i=>i.sku),q);
});
