const test=require('node:test');
const assert=require('node:assert/strict');
const {ask}=require('../scripts/advisor.cjs');
test('Photo is shared but the buyer must select a telemetry version explicitly',()=>{
 const a=ask('Does the RX42E-D Spektrum receiver with PH2.0 have telemetry?');
 assert(!a.items.some(i=>i.sku));assert.match(a.answer,/same photo/i);
 const b=ask('I want the RX42E-D receiver with telemetry and a PH2.0 power plug');
 assert.equal(b.items[0].option,'RX telem plugs PH2');assert.match(b.answer,/2\.0 mm.*motor/i);
 assert(!ask('I want the RX42E-D with telemetry and PH2.0 or 1.25mm').items.some(i=>i.sku));
});
test('Red JST description cannot override the photographed XT30 bundle',()=>{
 const a=ask('Which battery plug comes on the MX-12A ESC with JR 2.0mm XT30?');
 assert.match(a.answer,/XT30 male/);assert.match(a.image.url,/S6dc14/);assert.equal(a.items[0].option,'with JR 2.0mm XT30');
 assert(!ask('MX-12A ESC with JR 2.0mm XT30 or JST?').items.some(i=>i.sku));
 assert(!ask('Which battery plug comes on the MX-12A ESC?').image);
});
