const test=require('node:test');
const assert=require('node:assert/strict');
const {ask}=require('../scripts/advisor.cjs');
test('Converter photos distinguish the adapter cable ends from the board',()=>{
 const a=ask('Which end of the HDMI to AV converter goes to my Sony NEX camera?');
 assert.match(a.answer,/Mini HDMI male.*Mini HDMI female.*Micro HDMI/i);
 assert.match(a.image.url,/S947ec01/);assert(!a.items[0].sku);
 const b=ask('What are the dimensions of the RCD3013M converter?');
 assert.match(b.answer,/48.*15.*6\.13.*3\.6/);assert.match(b.image.url,/S1d6c/);
 assert(!ask('Does my camera have HDMI?').image);
 assert(!ask('索尼相机的 HDMI 转 AV 转换板尺寸多少？').image);
});
