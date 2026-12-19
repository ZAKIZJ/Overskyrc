'use strict';
const catalog=require('../assets/ofly.json');
const clean=s=>s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
function variantURL(id,sku){
 if(!Object.hasOwn(catalog,id)||!Object.hasOwn(catalog[id].variants,sku))throw Error('Unknown Ofly item and variant');
 return 'https://www.aliexpress.com/item/'+id+'.html?pdp_ext_f='+encodeURIComponent(JSON.stringify({sku_id:sku}))+'&pdp_npi=4%40dis%21USD'+'%21'.repeat(9)+sku+'%21sh';
}
const entries=Object.entries(catalog).map(([id,{title,variants}])=>({id,title,variants:Object.entries(variants)}));
const bySKU=new Map(entries.flatMap(p=>p.variants.map(([sku])=>[sku,p])));
function product(p,sku){
 const option=sku?catalog[p.id].variants[sku]:null;
 const blocked=catalog[p.id].unavailable||[];
 if(sku&&blocked.includes(sku))return {unavailable:true,option};
 const choices=p.variants.filter(([s])=>!blocked.includes(s)).map(([,s])=>s);
 if(!choices.length)return {unavailable:true,option:p.title};
 const short=p.title.length>74?p.title.slice(0,75).replace(/\s+\S*$/,'')+'…':p.title;
 return {type:sku?'variant':'listing',displayTitle:'Ofly RC Store · '+short+(option?' · '+option:''),id:p.id,
   ...(catalog[p.id].regionLimited?.includes(sku)?{regionLimited:true}:{}),
   url:sku?variantURL(p.id,sku):'https://www.aliexpress.com/item/'+p.id+'.html',
   ...(sku?{sku,option}:{options:[...new Set(choices)]})};
}
// Keep each title-based shortcut narrow. Weight alone does not identify a servo.
function buyerChoice(q){
 const servo=/\b1\.7\s*(?:g|grams?)\b/.test(q)&&/\bservos?\b/.test(q);
 const cable=/\b(cable|lead|extension|wire|splitter)\b/.test(q);
 if(!servo&&!cable)return;
 const pitches=[...q.matchAll(/\b(\d+(?:\.\d+)?)\s*mm\b/g)].map(m=>Number(m[1]));
 const plugs=[...q.matchAll(/\b(jr|futaba|dupont)\b/g)].map(m=>m[1]);
 const follow=servo?"What does the servo socket on your receiver look like? A close-up photo of the socket and the old plug or the pin spacing would help.":"What plug is on each end, and what is the pin spacing? A photo of both ends would help.";
 const clarify={clarify:follow};
 if(/\b(not|no|without|except|or|avoid|arm|horn|gear|board|adapter|reverse|reversed|pair|pack|bundle|combo|kit|instead|rather|don't|sh|zh)\b|\d\s*(?:cm|inches|volts?|v|s|pcs|pieces|packs?|mm long)\b/.test(q))return clarify;
 const pick=(id,label)=>{
  const p=entries.find(x=>x.id===id);
  const options=p.variants.filter(([,name])=>clean(name)===label);
  return options.length===1?product(p,options[0][0]):clarify;
 };
 if(servo){
  if(cable||pitches.length+plugs.length!==1||/servo[s]\b|\b(?:two|three|four|five)\b/.test(q))return clarify;
  const low=/\blow[ -]?voltage\b/.test(q);
  if(plugs[0]==='futaba'&&!low)return pick('1005001543464105','with futaba plug');
  if(!low)return clarify;
  if(plugs[0])return plugs[0]==='futaba'?clarify:pick('1005001963269407','with jr plug');
  if([1,1.25,1.5].includes(pitches[0]))return pick('1005001963269407','with '+(pitches[0]===1?'1.0':pitches[0])+'mm plug');
  return clarify;
 }
 if(pitches.length!==1||plugs.length||/\b(?!3)\d+[ -]?(?:pin|p|wire)s?\b/.test(q))return clarify;
 if(/\b(?:y|splitter)\b/.test(q)&&!/\b(?:male|female)\b/.test(q)){
  if(pitches[0]===1.25)return pick('1005005092298667','1.25mm y cable');
  if(pitches[0]===1)return pick('1005002639049410','1.0 y cable');
 }
 const ends=q.match(/\bmale[ -]to[ -](female|male)\b/);
 if(ends&&pitches[0]===1&&!/\b(?:y|splitter)\b/.test(q))return pick('1005002639049410','1.0 male to '+ends[1]);
 return clarify;
}
function findOfly(input){
 const q=clean(input);
 const codes=q.match(/\b\d{12,20}\b/g)||[];
 const ids=codes.map(x=>bySKU.get(x)||entries.find(p=>p.id===x));
 if(ids.some(x=>!x||x!==ids[0]))return [];
 const sku=codes.find(x=>bySKU.has(x));
 if(sku&&codes.every(x=>x===sku||x===ids[0].id)&&!q.replace(/\b\d{12,20}\b/g,'').replace(/\b(?:ofly|sku|id|item|aliexpress)\b|[\s:#,]/g,''))return [product(ids[0],sku)];
 if(sku)return [];
 // "No plug" and "VTX no OSD" are actual options. Only allow a full match.
 const negative=/\b(?:not|except|without|instead|avoid|exclude|or|versus|vs|don't|no|nicht|sans|sin)\b/.test(q);
 const bare=q.replace(/^(?:where can i (?:buy|get|order)|i (?:need|want)|please|buy|show me|quiero|acheter|comprar|kaufen)\s+/,'').replace(/[?!.。]+$/,'').trim();
 const alias=[['nano jst','1005002639049410'],['rx42e sr3x','1005005380000426'],['sr3x rx42e','1005005380000426'],['rx32m v3','1005006319224618'],
 ['afrc d1302','1005001963269407'],['d1302','1005001963269407'],['mxr62','1005006250807910'],['fr7018t','1005005636858517'],
 ['mx-15a','1005005414397248'],['rx45-elrs','1005013826853831'],['m30led','1005012751044013']];
 let prefix='',p=ids[0];
 const starts=x=>bare===x||bare.startsWith(x+' ');
 if(p)prefix=p.id;
 else {
  p=entries.find(e=>starts(clean(e.title)));
  if(p)prefix=clean(p.title);
  else {
   const a=alias.find(([x])=>starts(x));
   if(a){prefix=a[0];p=entries.find(e=>e.id===a[1]);}
  }
 }
 if(!p){
  if(!/\b(?:[a-z]+-?\d+[a-z0-9+-]*|pa030120)\b/.test(q)){
   const choice=buyerChoice(q);
   if(choice)return [choice];
  }
  if(negative)return [];
  // Unique, complete model tokens only. Never match a prefix of another model.
  const tokens=bare.match(/[a-z]+\d+[a-z0-9+]*(?:-[a-z0-9+]+)*|[a-z]+-\d+[a-z0-9+]*/g)||[];
  const code=tokens.find(v=>v.length>=4&&!/^(?:rx42e?|pa030120|dsmx2|afhds|elrs|mode\d)$/.test(v));
  if(!code)return [];
  const found=entries.filter(e=>clean(e.title).split(/[^a-z0-9+-]+/).slice(0,6).includes(code));
  if(found.length!==1)return [];
  p=found[0];prefix=code;
 }
 const rest=starts(prefix)?bare.slice(prefix.length).trim():bare;
 const options=p.variants.filter(([,label])=>{
  const full=clean(label);
  return [bare,rest].includes(full) || (full.endsWith(' / no plug')&&[bare,rest].includes(full.slice(0,-10)));
 });
 if(options.length===1)return [product(p,options[0][0])];
 if(negative)return [];
 if(!options.length&&p.id==='1005001963269407'){
   const plugs=p.variants.filter(([,s])=>clean(s).replace(/^with | plug$/g,'')===rest.replace(/^servo | plug$/g,''));
   if(plugs.length===1)return [product(p,plugs[0][0])];
 }
 if(!rest&&p.variants.length===1)return [product(p,p.variants[0][0])];
 return [product(p)];
}
module.exports={variantURL,findOfly};
