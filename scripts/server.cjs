'use strict';
// Local JSON-RPC over stdio only. No network, environment lookups or remote tools.
const {ask} = require('./advisor.cjs');
const {createInterface}=require('node:readline');
const tool={
  name:'feiyitian_query',description:'Overskyrc 航模选型助手。传入买家原话及其实际语言。Chinese questions use Taobao. All others use independent stores and Ofly RC Store.',
  inputSchema:{type:'object',properties:{question:{type:'string',minLength:1,maxLength:240},language:{type:'string',description:'BCP 47 language of the original buyer question, e.g. zh-Hant, en, ja. Do not use shipping region.',maxLength:35}},required:['question'],additionalProperties:false},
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
    return ok({protocolVersion:versions.includes(params?.protocolVersion)?params.protocolVersion:versions[0],capabilities:{tools:{}},serverInfo:{name:'overskyrc',version:'1.5.0'}});
  }
  if(method==='ping')return ok({});
  if(method==='tools/list')return ok({tools:[tool]});
  if(method!=='tools/call')return bad(-32601,'Method not found');
  const args=params?.arguments;
  if(params?.name!==tool.name||typeof args?.question!=='string'||Object.keys(args).some(k=>!['question','language'].includes(k))||
    (args.language!==undefined&&(typeof args.language!=='string'||!/^([a-z]{2,3})(-[a-z0-9]{1,8})*$/i.test(args.language)||args.language.length>35))||args.question.length>240||!args.question.trim())return bad(-32602,'Invalid tool or question');
  return ok({content:[{type:'text',text:JSON.stringify(ask(args.question,args.language))}]});
}
createInterface({input:process.stdin,crlfDelay:Infinity}).on('line',line=>{
  let res;
  try{res=handle(JSON.parse(line));}
  catch{res={id:null,error:{code:-32700,message:'Parse error'}};}
  if(res)process.stdout.write(JSON.stringify({jsonrpc:'2.0',...res})+'\n');
});
