'use strict';
const {findOfly}=require('./ofly.cjs');
const {feedback}=require('./feedback.cjs');
const {support}=require('./support.cjs');
const {detail,sellerNote,photoWarning}=require('./details.cjs');
const {stores,products}=require('../assets/international.json');
// Model codes, links and pasted product names are not the language of the request.
function chinese(input,language){
  if(language&&!/^zh(?:-|$)/i.test(language))return false;
  const s=input.normalize('NFKC').replace(/https?:\/\/[^\s，。！？]+/gi,' ')
    .replace(/["“「『][^"”」』\n]+["”」』]/g,' ').trim();
  if(/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(s))return false;
  const prose=s.replace(/\b(?:[A-Za-z]+[-+.\d]*\d[\w.+-]*|LightFin|Nano|PocketTX|Overskyrc|JST|JR|FUTABA|ELRS|USB|TypeC|FrSky|FlySky|Spektrum|DSM[X2]|mm|cm|KV|ESC|AWG|RC|PWM|TELEM|GHz|MHz|CCW|CW|F3P|SFHSS|DuPont)\b/gi,' ');
  if(/[\p{L}]/u.test(prose.replace(/[\p{Script=Han}\p{Script=Latin}]/gu,'')))return false;
  if(!/\p{Script=Han}/u.test(s)){
    // A language tag can disambiguate a model-only follow-up, not override foreign prose.
    return Boolean(language&&s&&!/\p{L}/u.test(prose.replace(/\d+(?:\.\d+)?(?:mm|cm|kv|awg|mah|ghz|mhz|rpm|kg|mg|v|g|s|a|t)\b/gi,'')));
  }
  if(/受信機|送信機|購入|価格|販売|商品情報|取扱店|在庫|注文|配送先|発信機|受信機用/.test(s)&&!/[请請我想买買哪吗嗎]/.test(s))return false;
  if(/^(?:where|how|can|what|which|buy|need|please|i |do |show|find|get|quiero|dónde|où |je |ich |wo |como )\b/i.test(prose.trim()))return false;
  if(/舵机|接收机|接收機|杜邦头|桨叶|螺旋桨|电调|插头|电机|齿轮|充电线|固定翼/.test(s)&&
     !/\b(?:acheter|comprar|buy|purchase|price|kaufen|want|would|looking|cable|for)\b/i.test(prose)&&
     !/[a-zÀ-ÿ]{3,}\s+[a-zÀ-ÿ]{2,}/.test(prose))return true;
  const words=prose.replace(/\d+(?:\.\d+)?\s*(?:mm|cm|kv|awg|mah|ghz|mhz|rpm|kg|mg|v|g|s|a|t)\b/gi,' ').match(/\p{Script=Latin}{2,}/gu)||[];
  return !words.length || (/[请請给給帮幫我要想有配买買卖賣找选選问問链接連結哪里哪裡怎么怎麼能否吗嗎多少什么什麼适適发發]/.test(s)&&words.length<=4);
}
const key=s=>s.normalize('NFKC').toUpperCase().replace(/[\s_-]/g,'');
function international(input){
  const text=input.replace(/https?:\/\/\S+/gi,' ').normalize('NFKC').toUpperCase();
  const s=key(text);
  if(/SH1\.50*(?!\d)/.test(s))return {state:'clarify',channel:'international',answer:'Check the connector marking, pitch and pinout first. Do not substitute ZH for SH.',items:[]};
  if(/\b(refund|order status|payment|password|api key)\b/i.test(input))
    return {state:'boundary',channel:'international',answer:'Contact the seller through your original order. Do not send credentials.',items:[]};
  const matched=Object.entries(products).filter(([model])=>{
    if(model==='RX42E SR3X')return /RX42E(?![A-Z0-9+]|[-_][A-Z0-9])/.test(text)&&s.includes('SR3X');
    if(model==='MA-RX62HE FrSky D16')return s.includes('RX62HE')&&s.includes('FRSKY')&&s.includes('D16');
    if(model==='MA-RX42E-D+')return s.includes('RX42ED+');
    return new RegExp('(?:^|[^A-Z0-9])'+key(model).replace('MX15A','MX[- ]?15A')+'(?![A-Z0-9+]|[-_][A-Z0-9])').test(text);
  });
  const links=matched.map(([model,url])=>({displayTitle:'Dronetrex · '+model,url,type:'product'}));
  const add=name=>links.push({displayTitle:name,url:stores[name],type:'store'});
  if(!matched.length){add('Overskyrc');add('Dronetrex');}
  const advice=/\b\d{12,20}\b/.test(text)?null:support(text)||detail(text);
  if(advice&&!advice.id)return {state:'clarify',channel:'international',answer:advice.answer,items:[]};
  const ofly=findOfly(advice?[advice.id,advice.option].filter(Boolean).join(' '):text);
  if(ofly[0]?.clarify)return {state:'clarify',channel:'international',answer:ofly[0].clarify,items:[]};
  if(ofly[0]?.unavailable){
    add('Ofly RC Store');
    return {state:'unavailable',channel:'international',answer:ofly[0].option+' was unavailable at the last check. Ask Ofly RC Store about restocking. Do not substitute another option.',items:links,shop:stores['Ofly RC Store']};
  }
  if(ofly.length)links.unshift(...ofly);else add('Ofly RC Store');
  const note=ofly.length?(ofly[0].option?'Confirm the highlighted option against the label before buying. If none is highlighted, refresh once. If missing or different, check with the seller before ordering. Availability and selection may vary by destination or app.':'Ofly product page only. Confirm the exact option before buying.'):matched.length?'Check the exact variant, protocol and connector before buying.':'Store links only. Please confirm the exact model and variant with the seller.';
  if(ofly[0]?.regionLimited)return {state:'candidate',channel:'international',
    answer:'We could not verify the selected option for the tested delivery destination. Check availability for your destination and confirm the highlighted option with Ofly RC Store before buying.',
    items:links,shop:stores['Ofly RC Store']};
  const safety=/PA030120/.test(s)?' PA030120 requires 3.0–4.2 V. Do not connect directly to 5 V.':'';
  return {state:ofly.length||matched.length?'candidate':'store',channel:'international',answer:(advice?.answer?advice.answer+' ':'')+note+safety+(advice?'':photoWarning(ofly[0])+sellerNote(input,ofly[0]))+feedback(input,ofly[0]?.id),
    ...(advice?.image&&advice.id===ofly[0]?.id?{image:advice.image}:{}),
    items:links,shop:stores['Ofly RC Store']};
}
module.exports={chinese,international};
