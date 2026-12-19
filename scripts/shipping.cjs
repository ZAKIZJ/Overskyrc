'use strict';
// Merchant guidance for Ofly on AliExpress only. No rate, carrier or tracking lookup.
function shipping(input,zh){
 const q=input.normalize('NFKC').toLowerCase();
 if(/taobao|淘宝|天猫|独立站|dronetrex|overskyrc\.com|website|direct site|independent store|tracking|track my|my order|my parcel|my shipment|refund|order status|password|payment|api key|物流单|查件|查订单|退款|订单号|密码|运单/.test(q))return '';
 if(zh&&!/速卖通|aliexpress|ofly/.test(q))return '';
 if(!/\b(?:ship|ships|shipped|shipping|deliver|delivered|delivery|postage|arrive|arrival|freight|envío|envíos|livraison|versand|entrega)\b|物流|运费|运输|多久到|几天到|送达|到货|配送|快递|怎么发|发货|多久能到|доставк|배송/.test(q))return '';
 const cleaned=q.replace(/\b(?:no|without|excluding)\s+(?:a\s+)?(?:lipo\s*)?batter(?:y|ies)\b|不含电池|不带电池|无电池/g,'')
  .replace(/\b(?:li-?po\s+)?battery[ -](?:chargers?|leads?|connectors?|cables?|adapters?|testers?|plugs?|holders?|straps?|trays?|cases?|mounts?)\b|电池(?:充电器|插头|线|接口|转接线|盒|座|绑带)/g,'');
 const battery=/\bbatter(?:y|ies|ie)\b|\bli-?po\b|\d\s*mah\b|(?<!非)电池|bater[ií]a|аккумулятор|배터리/.test(cleaned);
 const regular=/servo|receiver|motor|esc\b|charger|connector|plug|cable|propeller|airplane|fan|board|transmitter|adapter|舵机|接收机|电机|电调|桨|插头|充电|转接|配件|普通商品|非电池/.test(q);
 const mixed=battery&&regular&&/\band\b|together|mixed|same order|一起|混合|同一单|和/.test(q);
 const normal=zh?'普通商品一般走 AliExpress Standard Shipping':'Standard items usually ship via AliExpress Standard Shipping';
 const cells=zh?'电池一般走 Seller’s Shipping':'Batteries usually ship via Seller’s Shipping';
 const standard=regular||/无忧物流|standard shipping/.test(q);
 const method=battery&&!mixed?cells:standard&&!mixed?normal:normal+(zh?'，':'. ')+cells;
 if(zh)return '在速卖通 Ofly RC Store，'+method+'，预计 13～19 天送达。'+(/发货时间|多久发货|几天发货/.test(q)?'具体发货时间请向客服确认。':'')+(mixed?'混合订单请先向客服确认是否分开发货。':'')+'可配送范围、运费和预计到达日期以收货地和结算页为准。';
 const dispatch=/take to ship|how soon.*ship|dispatch|when.*ship/.test(q)?'Ask the seller for the dispatch date. ':'';
 return 'For Ofly RC Store on AliExpress, '+method[0].toLowerCase()+method.slice(1)+'. Estimated delivery is 13–19 days. '+dispatch+(mixed?'Ask the seller whether a mixed order needs separate shipments. ':'')+'Check availability, shipping cost and dates for your destination at checkout.';
}
module.exports={shipping};
