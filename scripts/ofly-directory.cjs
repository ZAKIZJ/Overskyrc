'use strict';
const catalog=require('../assets/ofly.json');
const diagrams=require('../assets/diagrams.json');
const {variantURL}=require('./ofly.cjs');
function directory(){
 const md=['# Ofly RC Store · AliExpress','',
  'Search by exact title, item ID, model or option. Read all options for the item. Use the complete URL only for a unique match. If two options share the same wording, check the selected option photo and obtain seller confirmation if ambiguous. Never choose the first by default. Availability varies by destination. If a listing switches options, stop and ask the seller.',''];
 for(const [id,p] of Object.entries(catalog)){
   md.push('## '+id+' · '+p.title,'');
   for(const [sku,label] of Object.entries(p.variants)){
     const safe=label.replace(/([\[\]])/g,'\\$1');
     const duplicate=Object.values(p.variants).filter(x=>x===label).length>1;
     const warning=diagrams[id]?.find(x=>x.conflict&&x.option===label);
     if(warning)md.push('- **Confirm before offering this option.** '+warning.alt);
     if(p.unavailable?.includes(sku))md.push('- '+safe+' · '+sku+' · Unavailable at last check. Do not link or substitute.');
     else md.push('- ['+safe+']('+variantURL(id,sku)+') · '+sku+(duplicate?' · Duplicate label. Identify the variant by photo and confirm with the seller.':'')+
       (p.regionLimited?.includes(sku)?' · Selection unverified for the tested destination. Confirm delivery and the option with the seller.':''));
   }
   md.push('');
 }
 return md.join('\n');
}
if(require.main===module)require('node:fs').writeFileSync(require('node:path').join(__dirname,'../references/ofly.md'),directory());
module.exports=directory;
