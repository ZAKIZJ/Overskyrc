const test=require('node:test');
const assert=require('node:assert/strict');
const {ask}=require('../scripts/advisor.cjs');
test('Feedback is curated, paired and never includes a standalone complaint',()=>{
 const {select}=require('../scripts/feedback.cjs');
 const rows=[{kind:'negative',buyer:'A',followup:'buyer follow-up'},{kind:'negative',buyer:'B',seller:' '},{kind:'negative',buyer:'C',seller:'D',nickname:'redacted'},{kind:'positive',buyer:'E'},{kind:'uncertain',buyer:'F'}];
 assert.deepEqual(select(rows),[{buyer:'C',seller:'D'},{buyer:'E'}]);
});
test('Connector feedback includes the matching seller reply, not a recommendation to swap variants',()=>{
 const result=ask('Any reviews of the 1 mm male to female cable for a receiver?');
 assert.match(result.answer,/selected feedback/i);
 assert.match(result.answer,/seller.*pigtail/i);
 assert(!result.answer.includes('taobao'));
 assert(!ask('I need a 1 mm male to female cable for my receiver.').answer.includes('Selected feedback'));
 assert(!JSON.stringify(ask('我想要1毫米的公对母线')).includes('Ofly'));
});
test('The open data only contains approved summaries for store items',()=>{
 const db=require('../assets/feedback.json');
 for(const [id,list] of Object.entries(db)){
  assert(require('../assets/ofly.json')[id]);
  for(const entry of list){
   if(entry.kind==='negative')assert(entry.seller?.trim());
   assert.deepEqual(Object.keys(entry).filter(k=>!['kind','buyer','seller'].includes(k)),[]);
   assert.doesNotMatch(JSON.stringify(entry),/https?:|@|\d{9,}/);
  }
 }
});
