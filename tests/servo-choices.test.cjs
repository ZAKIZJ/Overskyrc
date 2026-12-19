const test=require('node:test');
const assert=require('node:assert/strict');
const {ask}=require('../scripts/advisor.cjs');
test('Do not use continuous rotation for position or guess a mounting dimension',()=>{
 const a=ask('I need a 9g digital servo with 270 degrees and JR plug');
 assert.equal(a.items[0].option,'270 with JR plug');
 assert.match(ask('Can a 9g 360 degree JR digital servo hold an angle?').answer,/continuous/i);
 assert(!ask('Can a 9g 360 degree JR digital servo hold an angle?').items.some(i=>i.sku));
 assert.match(ask('How big is the DM-S0090D servo?').answer,/22.9.*21.8.*32/);
 assert.match(ask('Any reviews of the 9g digital servo?').answer,/camera/);
});
test('Show only the correct direction for a ZH lead',()=>{
 for(const [ends,opt] of [['female to JR male','Standard JR Male'],['male to Futaba female','Futaba Type Female']]){
 const r=ask('I need the 4 pack of ZH 1.5mm '+ends+' adapters');
 assert.equal(r.items[0].option,opt);assert(r.image.url);assert.match(r.answer,/10 cm/);
 }
 assert(!ask('ZH 1.5mm adapter to JR or Futaba?').items.some(i=>i.sku));
});
test('Only associate specific seller remedies with the ordered version',()=>{
 const a=ask('The motor on my 8520 Spektrum DSM brushed kit will not unlock, but the servos work');
 assert.match(a.answer,/THR.*endpoint/);assert(!a.items.some(i=>i.sku));
 assert.doesNotMatch(ask('The motor on my 8520 FlySky kit will not unlock').answer,/red LED/);
 const r=ask('Is the signal expander on the 2g 260 degree servo a servo?');assert.match(r.answer,/accessory/i);assert(!r.items.some(i=>i.sku));
});
