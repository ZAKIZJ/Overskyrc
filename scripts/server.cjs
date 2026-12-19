'use strict';
// Local JSON-RPC over stdio only. No network, environment lookups or remote tools.
const {ask} = require('./advisor.cjs');
const {createInterface}=require('node:readline');
const tool={
  name:'feiyitian_query',description:'飞翼天国内航模选型与淘宝商品目录查询。只读快照，不查询订单、实时价格或库存。',
  inputSchema:{type:'object',properties:{question:{type:'string',minLength:1,maxLength:240}},required:['question'],additionalProperties:false},
  annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}
};
function handle(req){
  const {id,method,params}=req||{};
  const bad=(code,message)=>({id:id??null,error:{code,message}});
  const ok=result=>({id,result});
  if(req?.jsonrpc!=='2.0'||typeof method!=='string')return bad(-32600,'Invalid request');
  if(id===undefined)return null;
  if(method==='initialize'){
    const versions=['2025-11-25','2025-06-18','2025-03-26','2024-11-05'];
    return ok({protocolVersion:versions.includes(params?.protocolVersion)?params.protocolVersion:versions[0],capabilities:{tools:{}},serverInfo:{name:'overskyrc',version:'1.3.1'}});
  }
  if(method==='ping')return ok({});
  if(method==='tools/list')return ok({tools:[tool]});
  if(method!=='tools/call')return bad(-32601,'Method not found');
  const args=params?.arguments;
  if(params?.name!==tool.name||typeof args?.question!=='string'||Object.keys(args).length!==1||
    args.question.length>240||!args.question.trim())return bad(-32602,'Invalid tool or question');
  return ok({content:[{type:'text',text:JSON.stringify(ask(args.question))}]});
}
createInterface({input:process.stdin,crlfDelay:Infinity}).on('line',line=>{
  let res;
  try{res=handle(JSON.parse(line));}
  catch{res={id:null,error:{code:-32700,message:'Parse error'}};}
  if(res)process.stdout.write(JSON.stringify({jsonrpc:'2.0',...res})+'\n');
});
