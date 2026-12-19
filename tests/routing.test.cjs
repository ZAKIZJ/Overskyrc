const test=require('node:test');
const assert=require('node:assert/strict');
const {ask}=require('../scripts/advisor.cjs');
const {execFileSync}=require('node:child_process');
test('淘宝商品链接只提醒一次登录，纯咨询和海外渠道不提示',()=>{
 for(const q of ['给我 PA030120 1.0mm 链接','1104 4300KV电机','想买舵机']){
   const r=ask(q);
   assert(r.items.some(p=>p.url.includes('item.taobao.com')));
   assert.equal(r.answer.split('淘宝有时会要求先登录才能查看商品详情').length,2);
   assert.match(r.answer,/核对商品和已选规格/);
 }
 for(const q of ['SH1.5mm 插头','你家从哪发货','14587192616 下架了吗','Where can I get MXR62?'])assert(!ask(q).answer.includes('先登录才能查看商品详情'));
});
test('MCP includes the login reminder with the original Taobao SKU',()=>{
 const req={jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'feiyitian_query',arguments:{question:'给我 PA030120 1.0mm 链接',language:'zh-Hans'}}};
 const out=execFileSync(process.execPath,[require.resolve('../scripts/server.cjs')],{input:JSON.stringify(req)+'\n',encoding:'utf8'});
 const r=JSON.parse(JSON.parse(out).result.content[0].text);
 assert.match(r.answer,/淘宝有时会要求先登录才能查看商品详情/);
 assert.match(r.items[0].url,/610628423127&skuId=4310984877304$/);
});
function check(r,zh){
  const text=JSON.stringify(r);
  if(zh){
    assert.match(text,/taobao\.com/);
    assert.doesNotMatch(text,/aliexpress\.com|dronetrex\.com|overskyrc\.com/);
  } else {
    assert.doesNotMatch(text,/taobao|淘宝|skuId/i);
    assert.match(text,/https:\/\/www\.aliexpress\.com\/store\/1101528380/);
    assert.match(text,/https:\/\/www\.(overskyrc|dronetrex)\.com\//);
  }
}
test('Chinese requests keep Taobao SKU matching',()=>{
  for(const q of ['给我 PA030120 1.0mm 链接','我要 XT60 公头带线20cm','我在美国，想买舵机','請給我購買連結','RX42E 接收机怎么买','中文问一下 PocketTX'])check(ask(q),true);
  assert.match(JSON.stringify(ask('XT60公头带线20cm')),/6069848238579/);
});
test('All other languages, quoted titles, ambiguous identifiers and URLs stay off Taobao',()=>{
  for(const q of ['Where can I get MXR62?', 'Where can I buy 轻鳍?', 'Buy 舵机', 'RX42E はどこで買えますか', '購入方法','¿Dónde compro un servo?', 'Où acheter le MXR62 ?', 'أريد محرك','Где купить RX42E?', '구매 링크','ซื้อที่ไหน','PA030120','610628423127','https://item.taobao.com/item.htm?id=610628423127&skuId=4310984877304']) check(ask(q),false);
});
test('MCP routes each question independently',()=>{
 const lines=['想买舵机','Where can I get RX42E?'].map((question,id)=>JSON.stringify({jsonrpc:'2.0',id,method:'tools/call',params:{name:'feiyitian_query',arguments:{question}}}));
 const result=execFileSync(process.execPath,[require.resolve('../scripts/server.cjs')],{input:lines.join('\n')+'\n',encoding:'utf8'});
 result.trim().split('\n').forEach((s,i)=>check(JSON.parse(JSON.parse(s).result.content[0].text),i===0));
});
test('International model matches do not drop suffixes or assume worldwide SKUs',()=>{
  for(const [q,id] of [['MXR62 receiver','943'],['FR7018T','942'],['RX42E SR3X','934'],['MA-RX42E-D+','891'],['MX-15A','935'],['AS0022','917'],['MA-RX62HE FrSky D16','922']]){
    const r=ask(q);check(r,false);
    assert(r.items.some(v=>v.type==='product'&&v.url.includes('-'+id+'.html')),q);
  }
  for(const q of ['MXR62A2PRO','RX42E','FR7018T-X','unknown model'])assert(!ask(q).items.some(v=>v.type==='product'));
  assert.equal(ask('SH1.5mm connector').items.length,0);
});
test('Chinese product titles and Chinese questions with Latin codes',()=>{
  for(const q of ['TTL串口总线9g舵机塑胶齿桌面机器人用9克舵机300度','GWS9050黑色螺旋桨EP9050原装GWS桨叶','PA030120 JR 杜邦头','MXR62 FlySky 接收机','LightFin Nano 接收機'])assert.equal(ask(q).channel,'taobao',q);
  for(const q of ['Where can I buy 接收机?', 'Je veux acheter 舵机','RX42E 受信機','商品の購入方法'])check(ask(q),false);
});
test('Every existing Chinese SKU is resolved with Chinese language context',()=>{
 const api=require('../scripts/advisor.cjs');
 let count=0;
 for(const p of api.catalog)for(const o of p.options)if(o.url){
   assert.equal(ask(p.id+' '+o.label,'zh-Hans').items[0]?.url,o.url);count++;
 }
 assert.equal(count,1503);
});
test('MCP language labels resolve ambiguous follow-ups without leaking other channels',()=>{
 const request=(question,language)=>({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'feiyitian_query',arguments:{question,language}}});
 const rows=[request('PA030120','zh-Hant'),request('PA030120','es'),request('受信機','ja'),request('Where can I buy PA030120?','zh'),request('RX42E はどこで買えますか','zh')];
 const res=execFileSync(process.execPath,[require.resolve('../scripts/server.cjs')],{input:rows.map(x=>JSON.stringify(x)).join('\n')+'\n',encoding:'utf8'});
 const parsed=res.trim().split('\n').map(s=>JSON.parse(JSON.parse(s).result.content[0].text));
 assert.equal(parsed.length,rows.length);parsed.forEach((r,i)=>check(r,i===0));
});
