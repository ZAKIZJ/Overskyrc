'use strict';
const records=require('../assets/details.json');
const diagrams=require('../assets/diagrams.json');
// Never look up pictures by a shared size, protocol, or appearance alone.
function detail(input){
 const s=input.toLowerCase().normalize('NFKC');
 const sample=id=>{
   const {alt,url}=diagrams[id][0];
   return {id,answer:alt,image:{alt,url}};
 };
 if(/weight|weigh|heavy|grams/.test(s)&&!/(compare|versus|\bvs\b|instead)/.test(s)){
   if(/\brx32m\b.*\bv3\b|(?:five|5)[ -]?channel.*receiver.*electromagnetic/.test(s))return sample('1005006319224618');
   if(/\b2\.2\s*(?:g|grams?)\b/.test(s)&&/servo/.test(s)&&/\b(?:100|180|260|360)\b/.test(s))return sample('1005008984228053');
 }
 if(/\bar3201g?\b/.test(s)&&/\bv2\b/.test(s)){
   if(/cover|protocol|photo.*dsm/.test(s))return {answer:'The cover shows AR3201-A2 V2 FlySky AFHDS 2A. It can remain visible on the DSM option. Check the highlighted text and board label, not the cover.'};
   if(/brushless/.test(s)&&/pads?|connection|underside/.test(s))return sample('1005004511720442');
 }
 if(/\b8520\b/.test(s)&&/75\s*mm/.test(s)&&/props?|propellers?/.test(s)&&/colou?r|red|black/.test(s))
   return {answer:diagrams['1005003626509492'][0].alt.replace(' This photo shows red props.','')};
 if(/\b1106\b/.test(s)&&/4000\s*kv/.test(s)&&/180\s*g\b/.test(s)&&/plug|connector|pitch/.test(s))
   return {answer:diagrams['1005004864102533'][0].alt};
 if(/\bmx[- ]?5a\b/.test(s)&&/esc|speed control/.test(s)&&/1\.25\s*mm/.test(s)&&!/two[ -]?way|2[ -]?way|bidirectional|reverse|car\b|jr|51005|ph2/.test(s)){
   const id='1005005882830790';
   const matches=[...s.matchAll(/\b(1(?:\.0|\.25)?)\s*mm\s+(?:[23][ -]?pin\s+)?(receiver|battery)\b/g)];
   const rx=matches.find(m=>m[2]==='receiver'),bat=matches.find(m=>m[2]==='battery');
   if(!rx||bat?.[1]!=='1.25'||s.match(/\d+(?:\.\d+)?\s*mm/g)?.length!==2||/\b(?:or|not|no|except|without|instead|avoid)\b|2[ -]?pin\s+receiver|3[ -]?pin\s+battery/.test(s))
    return {answer:'For the two MX-5A 1.25 mm battery options, the 2-pin lead goes to the battery. The 3-pin lead for the receiver can be 1.0 or 1.25 mm. Which receiver plug do you need?'};
   const row=diagrams[id][Number(rx[1]==='1.25')];
   return {id,option:row.option,answer:row.alt,image:{url:row.url,alt:row.alt}};
 }
 if(/\bzh\s*1\.5\s*mm\b/.test(s)&&/lead|adapter|cable|converter/.test(s)&&!/awg|sh1|1\.25|1\.0/.test(s)){
   const id='1005007348509584';
   const ends=s.match(/\b(?:female|male|jr|futaba)\b/g)?.join(' ');
   const index=ends==='female jr male'?0:ends==='male futaba female'?1:-1;
   if(index<0||/\b(?:or|without|no|not|instead|except|avoid)\b/.test(s)||!/\b(?:4|four)[ -]?(?:pcs|pieces?|pack|leads?)\b/.test(s))
    return {answer:'Please confirm both ends. Is the small ZH 1.5 mm end male or female? Do you need a JR male or Futaba type female at the other end? Is it a four-pack?'};
   const row=diagrams[id][index];
   return {id,option:row.option,answer:row.alt,image:{url:row.url,alt:row.alt}};
 }
 if(/\b2\s*g\b/.test(s)&&/servo/.test(s)&&/signal expander/.test(s)){
   const row=diagrams['1005002973104855'][0];
   return {answer:row.alt+' Choose a servo option separately by travel and plug.'};
 }
 if(/\bdm[- ]?s0090d\b/.test(s)||/\b9\s*g\b/.test(s)&&/\bdigital servo\b/.test(s)&&!/sg90|mg90|[0-9]\.9\s*g/.test(s)){
   const id='1005002986376987',row=diagrams[id][0];
   if(/dimensions?|size|how big|mounting|width|length/.test(s))
     return {id,answer:row.alt,image:{url:row.url,alt:row.alt}};
   const angles=s.match(/\b(?:90|180|270|360)\b/g)||[],plugs=s.match(/\b(?:jr|futaba)\b/g)||[];
   const exact=angles.length===1&&angles[0]!=='360'&&plugs.length===1&&!/without|except|instead|continuous|not | or |avoid|no |mm\b/.test(s);
   return {id,option:exact?angles[0]+' with '+(plugs[0]==='jr'?'JR':'Futaba')+' plug':undefined,answer:records[id].description};
 }
 if(/\brx42e-d\b/.test(s)&&/\bph\s*2(?:\.0)?\b/.test(s)&&!/frsky|flysky|futaba|d16|d8|elrs/.test(s)){
   const id='1005001713611677',row=diagrams[id][0];
   const explicit=/\b(?:i want|i need|buy|order|show me)\b/.test(s)&&/\btelem(?:etry)?\b/.test(s)&&!/\b(?:or|instead|without|no|not|compare|avoid|except)\b|1\.25|jst|\?/.test(s);
   return {id,option:explicit?'RX telem plugs PH2':undefined,answer:row.alt};
 }
 if(/\bmx[- ]?12a\b/.test(s)&&/plug|connector|xt30/.test(s)&&!/1504|kit|motor set|combo|bundle/.test(s)){
   const id='1005010522278784';
   if(/\bjr\b/.test(s)&&/\b2\.0\s*mm\b/.test(s)&&/\bxt30\b/.test(s)&&!/jst|\b(?:or|instead|without|no|not|compare|avoid|except)\b/.test(s)){
    const row=diagrams[id].find(x=>x.subject==='XT30');
    return {id,option:row.option,answer:row.alt,image:{url:row.url,alt:row.alt}};
   }
   return {id,answer:'Choose the battery plug separately from the receiver and motor plugs. The general description mentions red JST, while a separate option shows XT30. Which three connectors do you need?'};
 }
 if((/\brcd3013m\b/.test(s)||/hdmi[ -]to[ -]av/.test(s)&&/sony nex|rcd3015mini/.test(s))&&!/instead|\bnot\b|compare|versus/.test(s)){
   const id='1005005105829443';
   const subject=/size|dimension|weigh|mass|length|width|pinout/.test(s)?'dimensions':/cable|socket|end\b|connect|plug|adapter/.test(s)?'adapter':null;
   const row=diagrams[id].find(r=>r.subject===subject);
   return row?{id,answer:row.alt,image:{alt:row.alt,url:row.url}}:{id,answer:records[id].description};
 }
 if(/\bf3[ -]?evo\b/.test(s)&&/vtx|video transmitter|frame/.test(s)){
  const id='1005001674141725',frame=diagrams[id][0];
  if(/vtx|video transmitter/.test(s)&&/with osd/.test(s)&&!/frame|without|except|not | or /.test(s))return {id,option:'VTX with OSD'};
  if(/frame motors props/.test(s)&&!/vtx|transmitter|without|except|not | or /.test(s))return {id,option:frame.option,answer:frame.alt,image:{alt:frame.alt,url:frame.url}};
  return {answer:'The F3 EVO board, video transmitter and frame kit are separate options. Which one do you need? Never accept an automatic substitution.'};
 }
 if(/\b9\s*mm\b/.test(s)&&/linear/.test(s)&&/servo/.test(s)&&!/d03013|blue arrow|offset|8\s*mm/.test(s)){
  const id='1005002099400253',rows=diagrams[id];
  const sides=s.match(/\b(?:left|right|pair)\b/g)||[];
  const plugs=s.replace(/\b9\s*mm\b/g,'').match(/\b(?:\d+(?:\.\d+)?\s*mm|jr|futaba)\b/g)||[];
  const exact=sides.length===1&&plugs.length===1&&/^1\.25\s*mm$/.test(plugs[0])&&!/\b(?:no|not|without|or|instead|except|avoid|both|two|compare|vs)\b/.test(s);
  const row=exact?rows.find(r=>r.subject===sides[0]):rows[0];
  const answer=row.alt+(exact?'':' Check the plug and whether you need left, right or a pair before ordering.');
  return {id,option:row.option,answer,image:{alt:row.alt,url:row.url}};
 }
 if(/wl[ -]?toys/.test(s)&&/charg/.test(s)&&/4[ -]?in[ -]?1|four[ -]?way|4[ -]?way/.test(s)){
  const id='1005009275396029';
  const ph=/\bph\s*2(?:\.0)?\b/.test(s)&&!/jst|51005|1\.25|\b(?:not|or|instead|without|except|avoid|no)\b/.test(s);
  return {id,option:ph?'4in1 charger PH2':undefined,answer:records[id].description};
 }
 if(/\brx42(?:-x)?\b/.test(s)&&/\bv\s*2\.30?\b/.test(s)&&!/rx42e|gyro|sr3x|rx42-[a-wyz]/.test(s)&&/port|diagram|aileron|rudder|elevator|mbus|sbus|ppm/.test(s)){
   const id='1005001553662273',row=diagrams[id][0];
   return {id,answer:row.scope+' '+row.alt+(/ppm|sbus/.test(s)?' '+records[id].description:'')};
 }
 if(/\bx6\b/.test(s)&&/transmitter|remote/.test(s)&&/throttle|mode/.test(s))return {id:'1005005296369126',answer:records['1005005296369126'].description};
 if(/\bxp[- ]?12a\b/.test(s)&&/red ?jst/.test(s)&&/plug|motor|connector/.test(s))return {id:'1005001765545843',answer:records['1005001765545843'].description};
 if(/\b(?:versus|vs|compare|another|except|instead|not|other)\b/.test(s))return;
 if(/\b1\.27\s*mm\b/.test(s)&&/\b(?:plug|connector|round pins?)s?\b/.test(s)&&!/\b(?:or|to|with|without|adapter|and|cable|jr|jst|no)\b/.test(s)){
  const id='1005003028774204';
  const pin=s.match(/\b(?:[23]|two|three)[ -]?(?:p|pins?)\b/g)||[],gender=s.match(/\b(?:male|female)\b/g)||[];
  if(pin.length!==1||gender.length!==1||s.match(/\d+(?:\.\d+)?\s*mm/g)?.length!==1)return {answer:'Check the 1.27 mm round connector. Is it a two-pin or three-pin part, and do you need pins or sockets?'};
  const option=(/^(2|two)/.test(pin[0])?'2P ':'3P ')+gender[0]+' 5pcs';
  const row=diagrams[id].find(x=>x.option===option);
  return {id,option,answer:row.alt,...(row.url?{image:{url:row.url,alt:row.alt}}:{})};
 }
 if(/\bjr\b/.test(s)&&/adapter|converter|convert cable/.test(s)&&/4\s*(?:pcs|piece)|four[ -]piece/.test(s)){
  const id='1005013636089110';
  return {id,answer:photoWarning({id})};
 }
 if(/\bbl30\b/.test(s)&&!/\bmotor\b|\b(?:m30|bls30|blh30|pem30)\b/.test(s)){
  const id='1005006282752781';
  const subject=/opening|diameter|cutout|hole|fit|dimensions?|size|length|width/.test(s)?'dimensions':
    /clockwise|rotation|direction|\bc[ c]?w\b|ccw|spin/.test(s)?'rotation':
    /picture|photo|look like|show me the fan/.test(s)?'appearance':null;
  const row=diagrams[id].find(x=>x.subject===subject);
  if(row)return {id,answer:row.alt,...(row.url?{image:{url:row.url,alt:row.alt}}:{})};
  if(/weight|weigh|heavy|thrust|connector|plug|pair/.test(s))return {id,answer:records[id].description};
 }
 if(/\b(?:dp[-_ ]?3a|3\s*a)\b/.test(s)&&/esc|speed control/.test(s)&&/plug|connector/.test(s)&&!/\bxp[-_ ]?3a\b|k110|tail/.test(s)&&(/dp[-_ ]?3a/.test(s)||/\b1(?:\.0)?\s*mm\b/.test(s)&&/brushless/.test(s))){
   const id='1005003060762892';
   return {id,answer:'For the DP-3A listing only: '+records[id].description+' Confirm the plug shape and pin order.'};
 }
}
function sellerNote(input,item){
 if(!item||!records[item.id]||!/\b(?:weight|heavy|weigh|size|dimensions?|length|plug|connector|stroke|travel|included|includes|package|description|specs|pitch|shaft|how big|how long)\b/i.test(input))return '';
 const r=records[item.id];
 return ' Seller description for this listing (check the exact option): '+r.description+(r.aiCaution?' '+r.aiCaution:'');
}
function photoWarning(item){
 const conflict=diagrams[item?.id]?.find(r=>r.conflict&&r.option===item.option);
 if(conflict&&item.id!=='1005013636089110')return ' '+conflict.alt;
 if(item?.id!=='1005013636089110')return '';
 return ' Check the 10 cm four-pack by photo before ordering. Two identical 1.0 mm labels show opposite male/female ends. The SH1.25mmFe JRFemale photo says 1.25 mm male to JR female. Ask the seller to confirm both ends and pin order.';
}
module.exports={detail,sellerNote,photoWarning};
