const test=require('node:test');
const assert=require('node:assert/strict');
const {ask}=require('../scripts/advisor.cjs');
const links=q=>ask(q).items.filter(i=>i.url.includes('aliexpress.com/item/'));
test('Distinguish local delivery restrictions from missing stock and verify the CCW fan',()=>{
  for(const sku of ['12000017218124187','12000017218124189']){
    const r=ask(sku);
    assert.equal(r.items[0].sku,sku);
    assert.match(r.answer,/could not verify.*destination/i);
    assert.doesNotMatch(r.answer,/restock/i);
  }
  assert.equal(links('M30LED CCW 1 piece')[0]?.option,'M30LED CCW 1 piece / No plug');
});
test('Ofly resolves the non-default Nano JST connector and preserves buyer language',()=>{
 const [i]=links('Nano JST 1.0 male to female');
 assert.equal(i.option,'1.0 male to female');
 assert.match(i.url,/1005002639049410\.html/);
 assert.match(i.url,/12000021515753502/);
 assert.equal(links('我想购买 D1302 舵机 JR 插头').length,0);
});
test('exact options keep protocol, suffix and connector distinct',()=>{
 for(const [q,id,opt] of [['AFRC D1302 JR','1005001963269407','with JR plug'],['MXR62 FrSky D8','1005006250807910','FrSky D8'],['RX42E SR3X FlySky 2A','1005005380000426','FlySky 2A'],['FR7018T FrSky D16','1005005636858517','FrSky D16'],['RX45-ELRS 5 pieces','1005013826853831','RX45-ELRS 5 pieces']]){
 const found=links(q);assert.equal(found.length,1,q);assert.equal(found[0].option,opt,q);assert(found[0].url.includes(id));
 }
 for(const q of ['D1302','D1302 FUTABA','D1302 not JR','D1302 JR or 1.25mm','FR7018T-X','RX42E','SH1.5mm','1005003626509492 2 motors 2 props','PA030120','MXR62 FrSky D16','MXR62 access token','RX45-ELRS 3 pieces'])assert(!links(q).some(i=>i.option),q);
});
test('every Ofly SKU remains a string, resolves back to the right product and has an exact link',()=>{
 const db=require('../assets/ofly.json');
 assert.equal(Object.keys(db).length,183);
 const seen=new Set();
 for(const [id,p] of Object.entries(db))for(const [sku,label] of Object.entries(p.variants)){
  assert.match(sku,/^12\d{15}$/);assert(!seen.has(sku));seen.add(sku);
  const [i]=links(id+' '+sku);
  if(p.unavailable?.includes(sku)){
    assert.equal(i,undefined);
    assert.match(ask(id+' '+sku).answer,/unavailable/i);
    continue;
  }
  assert.equal(i.option,label);
  const u=new URL(i.url);
  assert.equal(u.origin+u.pathname,'https://www.aliexpress.com/item/'+id+'.html');
  assert.equal(JSON.parse(u.searchParams.get('pdp_ext_f')).sku_id,sku);
  assert.equal(u.searchParams.get('pdp_npi').split('!')[10],sku);
  assert(!JSON.stringify(ask(sku)).includes('taobao.com'));
 }
 assert.equal(seen.size,888);
 assert.equal(links('1005001963269407 12000021515753502').length,0);
});
test('No different protocol is substituted for an unavailable option',()=>{
 const r=ask('1005006319224618 Spektrum DSMX DSM2');
 assert.match(r.answer,/unavailable/i);
 assert(!JSON.stringify(r).includes('aliexpress.com/item/'));
 assert(!JSON.stringify(r).includes('FlySky 2A'));
});
test('Match exact buyer labels, including No plug, without guessing between duplicate names',()=>{
 const catalog=require('../assets/ofly.json');
 for(const [id,p] of Object.entries(catalog))for(const [sku,label] of Object.entries(p.variants)){
  const result=ask(id+' '+label,'en');
  if(p.unavailable?.includes(sku))assert.equal(result.state,'unavailable',id+' '+label);
  else if(Object.values(p.variants).filter(x=>x===label).length>1)assert(!result.items.some(x=>x.sku),id+' '+label);
  else assert.equal(result.items[0]?.sku,sku,id+' '+label);
 }
 assert.equal(links('D1302 no JR').length,0);
 assert.equal(links('12000044856555857')[0]?.option,'850mAh7.4V 1 piece / 35C / US Plug');
 assert.equal(links('12000044856227207')[0]?.option,'600mAh7.4V 1 piece / 25C / US Plug');
 assert.equal(links('1005012751044013 M30LED CW 1 piece')[0]?.option,'M30LED  CW 1 piece / No plug');
 assert(!links('1005012751044013 M30LED CW 1 piece / JR').some(i=>i.sku));
});
test('The portable Skill directory agrees with the runtime options and omits unavailable deep links',()=>{
 const fs=require('node:fs'),path=require('node:path');
 const doc=fs.readFileSync(path.join(__dirname,'../references/ofly.md'),'utf8').replace(/\r\n/g,'\n');
 assert(doc===require('../scripts/ofly-directory.cjs')());
 assert(!doc.includes('%2212000036746139945%22'));
});
