'use strict';
const db=require('../assets/feedback.json');
// Only editorial summaries are distributed. A buyer follow-up is never a seller reply.
function select(rows){
 return rows.flatMap(r=>{
   const buyer=r.buyer?.trim(),seller=r.seller?.trim();
   if(!buyer||!['positive','negative'].includes(r.kind)||(r.kind==='negative'&&!seller))return [];
   return [seller?{buyer,seller}:{buyer}];
 });
}
function feedback(input,id){
 if(!id||!/\b(?:reviews?|feedback|experiences?|complaints?|buyers?|customers?|avis|opiniones|bewertungen)\b|口コミ|レビュー|후기|отзыв/i.test(input))return '';
 const rows=select(db[id]||[]);
 if(!rows.length)return ' No selected buyer experience is available here. See the original listing for reviews.';
 return '\n\nSelected feedback for this listing, not all reviews or a guarantee for every option. '+rows.map(r=>'Buyer summary: '+r.buyer+(r.seller?' Seller reply (summary): '+r.seller:'')).join(' ')+' See the original listing for the full review context.';
}
module.exports={select,feedback};
