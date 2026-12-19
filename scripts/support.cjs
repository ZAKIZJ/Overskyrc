'use strict';
// Anonymized, scoped guidance. Never read an order or assume what the buyer owns.
function support(input){
 const s=input.normalize('NFKC').toLowerCase().replace(/\s+/g,' ');
 const unclear=answer=>({answer});
 if(/\bantenna(?:s)?\b/.test(s)&&(/\brxc[45]2[ -]?a3\b/.test(s)||(/fly[ -]?sky/.test(s)&&/car receiver/.test(s)&&!/(?:rx|ar|\ba)\w*\d/.test(s))))
  return unclear('For the FlySky car receiver, the seller described the newer RXC52-A3 as having an internal antenna. Please confirm the board marking and revision with a photo. This does not establish the antenna on every RXC42-A3 or which version is in stock.');
 if(/\b(?:password|payment|refund|api key|order status)\b/.test(s))return;
 if(/\b(?:bind|binding|pair|pairing)\b/.test(s)&&/\bd16\s*accst\b/.test(s)&&/\b(?:spektrum|spectrum|nx8|dsmx?|dsm2)\b/.test(s))
  return unclear('Check the selected option and the receiver package label first. FrSky D16 ACCST and Spektrum DSM are separate versions on the same listing. Which protocol is printed on your receiver, and what is the active transmitter protocol? A close-up of the label is enough.');
 if(/\b8520\b/.test(s)&&/spektrum/.test(s)&&/\bdsm\b/.test(s)&&/brushed/.test(s)&&/lock|motor.*(?:stop|not|won.t)|throttle/.test(s)&&!/sr3x|flysky|futaba|frsky|brushless/.test(s))
   return unclear('For the RX62H 8520 brushed combo, Spektrum DSM option only: remove the propeller before troubleshooting. The seller describes a startup lock and one red LED flash when low throttle is recognized. Check THR direction and low endpoint in the transmitter monitor. Confirm the exact board before changing settings.');
 if(/\bar3201g[- ]a2\b/.test(s)&&/battery|lipo/.test(s)&&/plug|connector|capacity/.test(s))
  return unclear('For the AR3201G-A2, seller support said capacity depends on motor size and operating current. That reply did not identify the battery connector. Please check a close-up of the power lead, its polarity and the selected package.');
 if(/\bzh\s*1\.5(?:\s*mm)?\b/.test(s)&&/\b(?:26|28)\s*awg\b/.test(s))
  return unclear('For one custom ZH 1.5 mm lead the factory found 26AWG too thick for its terminal and suggested 28AWG silicone wire. Confirm the exact terminal, insulation diameter and required current with the seller before choosing a wire. This was a custom case.');
 if(/\bar52[ -]?x\b/.test(s)&&/fly[ -]?sky/.test(s)&&/\b2a\b/.test(s)&&/telem/.test(s)&&/port|pins?|socket/.test(s))
  return unclear('On the AR52 X FlySky 2A receiver, spare pins do not establish telemetry support. The seller did not identify that port as a telemetry connection. Check the exact TELEM option and transmitter support before using any port.');
 if(/\bd30t\b/.test(s)||(/blue[ -]?arrow/.test(s)&&/high[ -]?voltage/.test(s)&&/metal[ -]?gear/.test(s)&&!/\bd\d/.test(s))){
  if(!/mg[ -]?hv|high[ -]?voltage/.test(s)||!/weigh|heavy|torque|speed|size|dimensions|chart/.test(s))return unclear('Check the D30T revision and connector. Is it the MG-HV with JR or 1.25 mm plug?');
  const id='1005013698300451',{alt,url}=require('../assets/diagrams.json')[id][0];
  return {id,answer:alt,image:{alt,url}};
 }
 if(/\bblue[ -]?arrow\b/.test(s)&&/servo/.test(s)&&/130x|d03013|forward|reverse|clockwise|rotation|direction/.test(s)&&!/\bd(?!03013)\d{3,}/.test(s)){
  const pitch=[...s.matchAll(/\b(\d+(?:\.\d+)?)\s*mm\b/g)].map(m=>m[1]);
  const rotation=s.match(/\b(?:counter[ -]?clockwise|anti[ -]?clockwise|clockwise|ccw|cw|forward|reverse)\b/g)||[];
  const explanation='The Blue Arrow ultra-micro servo for the Blade 130X lists forward as clockwise and reverse as counterclockwise. Check the original movement and the connector separately. ';
  if(!/130x|d03013|micro/.test(s)||rotation.length!==1||pitch.length!==1||!['1','1.0','1.25','1.5'].includes(pitch[0])||
    /\b(?:not|or|without|except|jr|futaba|instead|avoid|no|different|adapter|wire|voltage|gear|arm|horn)\b|\d\s*v\b/.test(s))
    return unclear(explanation+'What direction did your old servo turn, and what is the pin spacing? A close-up photo can help.');
  const opt='with '+(pitch[0]==='1'?'1.0':pitch[0])+'mm '+(/^(clockwise|cw|forward)$/.test(rotation[0])?'forward':'reverse');
  const id='1005002097301499',photos=require('../assets/diagrams.json')[id];
  const row=photos.find(r=>r.option===opt)||photos.find(r=>opt.startsWith('with '+r.subject+'mm'));
  if(row?.conflict)return unclear(row.alt);
  return {id,option:opt,answer:explanation+'Check the pin order and supply before replacing the servo.',...(row?.url?{image:{url:row.url,alt:row.alt}}:{})};
 }
 if(/\b(?:bind(?:ing)?|pairing|flash(?:ing|es)?)\b/.test(s)&&/receiver|\brx\b/.test(s)){
   if(/\b1104\b/.test(s)&&/fly[ -]?sky/.test(s)&&/\b2a\b/.test(s)&&!/telem|3a|frsky|futaba|dsm|elrs/.test(s))
    return unclear('For the 1104 motor kit with the FlySky 2A receiver, the seller describes automatic binding mode after 15 seconds without a signal. Slow flashing changes to fast flashing. That does not confirm pairing. Check your transmitter protocol and follow its binding instructions. Keep the propeller removed during setup.');
   return unclear('Which transmitter protocol and receiver option are you using? Is the light steady, blinking slowly or flashing rapidly? A photo of the board and its label is enough.');
 }
 if(/12\s*a\b|rx65he/.test(s)&&/spektrum|dsmx|specktrum/.test(s)&&/gyro/.test(s))
  return unclear('Check the exact board revision first. The series description lists 12A on 2S and 5A on 3S, but some DSM option text refers to a different 7A board. The battery input is not the servo output. Confirm the board markings and regulated output with the seller before connecting a servo.');
 if(/\b1504\b/.test(s)&&/2800\s*kv/.test(s)&&/speed controller|\besc\b/.test(s)){
  if(/battery|jst/.test(s)&&/connector|plug|input/.test(s))
   return unclear('For the 1504 2800KV Motor ESC prop mount kit only, the seller identified the red JST as the battery input. The BEC feeds the receiver through a separate lead. Confirm the actual connector, polarity and output before connecting. Do not infer these from color.');
  if(/bec|power|volt|\d\s*v\b|weight|weigh/.test(s))return unclear('For the Motor ESC prop mount bundle only, seller support described a 4.13 g controller with a JR throttle lead and a red JST battery plug. The seller mentioned a 4.3 V, 3 A BEC, but the listing does not confirm the output. Verify the actual controller revision and output with the seller before connecting electronics.');
  if(/prop|6030/.test(s)&&!/without|not |instead|only|except/.test(s))return {id:'1005006100792747',option:'Motor ESC prop mount',answer:'The seller lists a 1504 2800KV motor with a soldered 3-pin plug, a 12A speed controller, a 6030 propeller, a mount with screws and a 2 mm prop saver with screws. The motor-only options do not list the controller.'};
 }
 if(/(?:\by\b|splitter)/.test(s)&&/\b1\.25\s*mm\b/.test(s)&&/cable|lead|splitter/.test(s)&&!/without|instead|\d\s*cm|adapter|\bnot\b/.test(s)&&s.match(/\d+(?:\.\d+)?\s*mm\b/g)?.length===1&&/weigh|length|how long|two servos/.test(s))
  return {id:'1005005092298667',option:'1.25mm Y cable',answer:'The seller describes a 10 + 5 cm Y cable weighing 1.5 g for two servos with 1.25 mm JST plugs. Check the plug shape and pin order at both ends.'};
 if(/pigtail/.test(s)&&/difference|vs\b|versus|both ends|extension/.test(s))return unclear('A pigtail has a plug at one end and free leads at the other. An extension has connectors at both ends. Which ends, spacing and length do you need?');
 if(/\bservo/.test(s)&&/\b(?:3|three)[ -]?(?:wire|lead)/.test(s)&&/\b(?:5|five)[ -]?(?:wire|lead)/.test(s))
  return unclear('Three-wire and five-wire servos are not interchangeable just because the plug fits. What control board and original wiring do you have? Please share a photo of the connector.');
}
module.exports={support};
