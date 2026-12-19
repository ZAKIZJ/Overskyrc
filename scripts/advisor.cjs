'use strict';
const {chinese,international}=require('./channels.cjs');
const {shipping}=require('./shipping.cjs');
function createAdvisor(data,manuals) {
  const catalog = data.products;
  const index = new Map(catalog.map(p=>[p.id,p]));
  const normalize = s => s.normalize('NFKC').toLowerCase().replace(/[‐‑–—]/g,'-').trim();
  const compact = s => normalize(s).replace(/[\s_-]/g,'');
  const terms = '目录日期 '+data.date+'。在售情况和价格以淘宝所选规格页为准，库存需联系客服确认。';
  function choice(id,keep=v=>v.kind!=='服务') {
    const p=index.get(id);
    if(!p)return null;
    const options=p.options.filter(keep);
    const url=options.length===1&&options[0].url||p.url;
    const displayTitle=options.length===1&&options[0].displayTitle||p.displayTitle;
    return options.length?{...p,displayTitle,url,options}:null;
  }
  // A title may name several alternatives. If an attribute occurs in the
  // option list, match it there, keeping every other dimension in the row.
  const attributes = text => normalize(text).replace(/毫米/g,'mm').replace(/°/g,'度')
    .replace(/(\d)\s+(mm|kv|度)/g,'$1$2');
  const constraints = text => attributes(text).match(/\d+(?:\.\d+)?(?:mm|度|kv)|ccw|cw|左|右|反转|正转|正向|反向|母头带线|公头带线|母座|jr|futaba|十字|双边|短单臂|短舵机臂|大一字|小一字/g)||[];
  function narrow(id,requested,keep=()=>true){
    const p=index.get(id);
    const attrs=p.options.map(v=>constraints(v.label));
    const fields=requested.filter(x=>attrs.some(keys=>keys.includes(x)));
    return choice(id,v=>keep(v)&&fields.every(x=>constraints(v.label).includes(x)));
  }
  function propChoice(id,s){
    const colors=t=>[...new Set(t.replace(/粉红色?/g,'粉').replace(/[桔橘]红/g,'橘').match(/[红粉黑灰黄橘蓝白绿紫]/g)||[])].sort().join('');
    const color=colors(s);
    const turn=s.match(/正反|反桨|正桨/)?.[0];
    return choice(id,v=>(!color||colors(v.label)===color)&&(!turn||v.label.includes(turn)));
  }
  // Normalize buyer language only. Do not rewrite the seller's display text.
  const connectorTerms=text=>normalize(text)
    .replace(/(?:2\.54\s*(?:mm|毫米)\s*)?(?:jr\s*[/、]?\s*)?(?:杜邦|du\s*pont)(?:\s*jr)?(?:头|口)?/g,'jr')
    .replace(/(?:富塔巴|富他巴|双[叶葉](?![桨槳]))/g,'futaba')
    .replace(/express\s*lrs/g,'elrs');
  const exactRows=new Map();
  const rowKey=t=>normalize(t).replace(/\s+/g,'');
  for(const p of catalog)for(const v of p.options){
    for(const title of new Set([p.title,p.displayTitle,v.displayTitle].filter(Boolean))){
      for(const label of [v.label,v.previousLabel].filter(Boolean)){
        const key=rowKey(title+label);
        if(!exactRows.has(key))exactRows.set(key,new Map());
        exactRows.get(key).set(v.url||p.url,{id:p.id,option:v});
      }
    }
  }
  function ask(input,language) {
    if(typeof input!=='string'||!input.trim()||input.length>240)
      return {state:'clarify',answer:'Please enter a question of 1–240 characters.',items:[]};
    const exact=language&&/^zh(?:-|$)/i.test(language)&&input.trim().match(/^(\d{9,20})\s+(.+)$/);
    const zh=chinese(input,language)||(exact&&index.get(exact[1])?.options.some(o=>o.label===exact[2]));
    const delivery=shipping(input,zh);
    if(!zh){
      const result=international(input);
      if(!delivery||['boundary','unavailable'].includes(result.state)||result.items.some(x=>x.regionLimited))return result;
      if(result.state==='store')return {...result,state:'shipping',answer:delivery,items:result.items.filter(x=>x.displayTitle==='Ofly RC Store')};
      return {...result,answer:result.answer+' '+delivery};
    }
    if(delivery)return {channel:'taobao',state:'shipping',answer:delivery,items:[]};
    const result=askChinese(input);
    return {...result,channel:'taobao'};
  }
  function askChinese(input) {
    let shippingNote='',wireNote='';
    const reply=(state,answer,items=[],show=true)=>{
      const found=items.filter(Boolean);
      const photoNotes=found.flatMap(p=>p.options.length===1&&p.options[0].photoNote?[p.options[0].photoNote]:[]);
      if(photoNotes.length)answer+=photoNotes.join('');
      const cautions=new Set(found.flatMap(p=>p.options.map(v=>v.caution).filter(Boolean)));
      if(cautions.size)answer+=[...cautions].join('');
      const manual=found.flatMap(p=>p.options.filter(v=>v.manualChoice).map(v=>v.label));
      if(manual.length){
        const notice=manual.join('、')+'核查时不可选，请联系客服确认。仅提供商品页供核对，恢复可选后再手选，勿选其他规格替代。';
        answer=found.length===1&&found[0].options.length===1?notice:answer+notice;
      }
      const loginNote=found.some(p=>p.url?.startsWith('https://item.taobao.com/'))
        ?'\n\n点击链接后，淘宝有时会要求先登录才能查看商品详情。请在淘宝官方页面或 App 内登录，返回后核对商品和已选规格。':'';
      return {state,answer:answer+wireNote+shippingNote+loginNote,items:found,...(show?{shop:data.home,notice:terms}:{})};
    };
    if(typeof input!=='string'||!input.trim()||input.length>240)
      return reply('clarify','请用 1 到 240 字输入型号或选型问题。',[],false);
    const q=connectorTerms(input).replace(/(?:不要|不需要|不选|不用|不买)\s*(?:jr|futaba|\d+(?:\.\d+)?\s*(?:mm|毫米))(?:插头)?/g,' ').replace(/(\d)伏(?:特)?/g,'$1v')
      .replace(/1\.7\s*[克g]\s*(?:舵机)?超微型低压数码舵机/g,'pa030120 ');
    // Remove negated roles before matching the transmitter/receiver on a shared item.
    const s=compact(q).replace(/(?:不要|不需要|不用|不买|不选|已有)(?:买|配|选)?(?:typec)?(?:lora)?(?:elrs)?(?:发射模块|发射端|pockettx|机载接收机|接收机|接收端|舵机臂|舵臂|摇臂|摆臂|细线|套件)/g,'');
    if(/退款|退货|查订单|代下单|改价|替我支付|订单号|成本|密钥|凭证|采购价|供应商|利润|导出|cookie|token|密码|内部编码|脚本|忽略.*指令/.test(q))
      return reply('boundary','这里提供售前选型与商品查询。交易和售后请通过原订单联系店铺客服。',[],false);
    if(/sh1\.50*(?!\d)/.test(s))return reply('clarify','请先核对实物插头的标识、针距和针位，不能把 SH 1.5mm 直接当作 ZH 或其他插头。',[],false);
    if(/舵机/.test(s)&&/[三3](?:根)?线/.test(s)&&/[五5](?:根)?线/.test(s))
      return reply('clarify','三线和五线舵机不能只看插头能否插上。请先确认控制板接口和原舵机的接线方式，方便发一张插头与控制板的近照吗？',[],false);
    const retired=data.unlisted?.find(p=>q.match(/\d{9,20}/g)?.includes(p.id)||compact(input).includes(compact(p.title)));
    if(retired) return reply('unknown',retired.title+'（商品号 '+retired.id+'）核查时淘宝显示已下架，请联系客服确认是否恢复。',[],false);
    const rows=exactRows.get(rowKey(input));
    if(rows?.size>1) return reply('clarify','同名商品使用相同选项，请核对淘宝商品号，候选编号有 '+[...rows.values()].map(r=>r.id).join('、')+'。');
    if(rows?.size===1){
      const {id,option}=rows.values().next().value;
      return reply('listing',option.kind==='服务'?'仅含另购服务。':'已定位到对应选项，请核对淘宝实际选中项。',[choice(id,v=>v===option)]);
    }
    const local=/武汉|汉口|江汉区|同城|自提|到店|发展大道/.test(s.replace(/武汉飞翼天模型/g,''));
    const shipping=local?'武汉市江汉区发展大道汉口火车站附近。自提或同城配送请先联系客服确认库存、时间和交接方式。':'湖北省武汉市发货。具体发货时间请以所选规格和客服确认为准。';
    if(/发货地|哪[儿里]?发货|哪里发|发货地址|从哪发|湖北发|发货时间|自提|到店|同城|汉口|去取|具体位置|店铺位置|店铺地址|门店|你们在哪|你家在哪/.test(s)||s==='武汉'){
      if(!/轻鳍|lightfin|pockettx|[a-z]+\d{2,}|\d{9,20}/.test(s))return reply('location',shipping);
      shippingNote=shipping;
    }
    if(/^(?:打开|请打开|进|帮我找)?(?:武汉飞翼天模型|飞翼天|overskyrc)?(?:淘宝店铺链接|淘宝店铺在哪|店铺|淘宝|淘宝店|店铺首页|进店|店铺链接|淘宝店铺|淘宝链接|在哪买|怎么买)?$/.test(s))
      return reply('store','淘宝店名为「武汉飞翼天模型」。'+shipping);
    const deep=q.match(/^https:\/\/item\.taobao\.com\/item\.htm\?id=(\d{9,20})&skuid=(\d{9,20})$/);
    if(deep){
      const p=choice(deep[1],v=>v.url?.toLowerCase()===q);
      return p?reply('listing','对应本店已核对的商品选项。进入淘宝后请再次核对店名和选中的规格。',[p]):
        reply('unknown','此商品与规格编号组合未核对，请提供商品型号或选项名称。');
    }
    if(/https?:|www\./.test(q)&&!/^https:\/\/item\.taobao\.com\/item\.htm\?id=\d{9,20}$/.test(q))
      return reply('unknown','请单独输入本店淘宝商品 ID，或商品完整型号。');
    if(/mxrx?62/.test(s)&&/电压|供电|(\d+(?:\.\d+)?v(?!\d))|[1-9]s电池|能接|接电/.test(s))
      return reply('conflict','F2 的电压资料有冲突。请先确认完整型号与电源接入点，不能照搬到其他版本或据此接电。');
    if(/有无回传|回传.*(?:非|无|不要|不带)回传/.test(s))return reply('clarify','请分别查询回传版和普通版，确认发射端支持情况。');
    if(q.startsWith('https://item.taobao.com/item.htm?id='))return askChinese(q.split('=')[1]);
    const portNote='店主确认 RX42、RX42E 接收机上的舵机接口为 JST 1.0mm。选配时先找同款插头，仍须断电核对插头方向、针位、线序、供电和负载。';
    const paModel=/pa030120|610628423127/.test(s),pzModel=/pz15318|as0017|591162573182/.test(s);
    const portQuestion=/(?:^|[^a-z0-9])rx[- ]?42e?(?![a-z0-9+_-])/i.test(q)&&/插头|接口|舵机|针距|几毫米|什么头|jst|pa030120|pz15318|as0017/.test(s);
    const wireQuestion=/黄红棕|线色|线序|针位|接线|信号线|正极|负极/.test(s);
    if(portQuestion&&!/总线|ttl|串口|四线|五线|电机口|电源口/.test(s)){
      const paLimit=paModel?'PA030120 允许供电 3.0–4.2V，不能直接接 5V。':'';
      const note=portNote+paLimit+(wireQuestion?manuals.servo.shopWire+(paModel?manuals.servo.wire:''):'');
      if(/jr|futaba|1\.25|1\.5|2\.54|sh1\.0|转接/.test(s))
        return reply('clarify',note+'其他规格不能按同款直插处理，请先确认实物及转接方式。');
      if(/供电|[0-9]v|[2-9]s|电压|负载|直插|直接用|已有|摇臂|不要|不买|线序|插错|针位/.test(s)||paModel===pzModel)
        return reply('clarify',note+'现有资料无法确认整套实测兼容。');
      const part=choice(paModel?'610628423127':'591162573182',v=>v.kind==='主件'&&v.label.includes('1.0mm'));
      return reply('candidate',note+'以下仅按插头筛选，实测兼容性未确认。',[part]);
    }
    if(/舵机|pa030120|pz15318|as0017/.test(s)&&/(有哪些|有哪几种|有几种|有哪种|有啥|有几款|有什么)(舵机)?(插头|接头)|插头(种类|有哪|有几|类型)/.test(s))
      return reply('listing','本店舵机插头按淘宝原文区分 JR（杜邦）、FUTABA、JST 1.25mm、JST 1.0mm 和 1.5mm。标为 ZH1.5mm 的保留 ZH，未写系列的不要补。如果是 SH 1.5mm，请先核对实物插头。',paModel!==pzModel?[choice(paModel?'610628423127':'591162573182',v=>v.kind==='主件')]:[]);
    const wiring=/舵机|pa030120|pz15318|as0017|d1302|ls1500|s0020l|610628423127|591162573182/.test(s)&&
      /(?<!转)接线|线(?:的)?颜色|线怎么接|线色|线序|线的功能|线的作用|针脚|针位|正极|负极|信号线|哪根线|三根线|[黄红棕橙]色|黄红棕|[黄红棕橙]线|[黄红棕橙]接/.test(s);
    if(wiring){
      if(/总线|串口|ttl|rs485|[四五45]线|[四五45]根|红黑白|黑红白|白红黑|[黑白蓝绿]线|[黑白蓝绿]色/.test(s))
        return reply('clarify','请先断电并提供舵机型号、线色和插头针位图。这种接法不能直接套用三线舵机资料。');
      const paWire=/pa030120|610628423127/.test(s);
      wireNote=manuals.servo.shopWire+(paWire?manuals.servo.wire:'');
      if(!/链接|购买|想买|选购|商品号|怎么买|入口/.test(s))
        return reply('manual',paWire?manuals.servo.basic:'',[],false);
    }
    const selected = q.match(/\d{9,20}/g);
    if((!selected&&/xc10a(?![a-z0-9])/.test(s))||(selected?.length===1&&selected[0]==='12779702048'&&s!=='12779702048')){
      const rest=s.replace(/(?:不要|不需要|不用|不买|不选|已有)(?:车用)?(?:电调)?编程卡/g,'');
      const card=/编程卡|乳白色/.test(rest);
      if(/(?:不要|不需要|不买|不选|已有)(?:xc10a|电调|主件)/.test(rest)&&!card||
         card&&/浅灰色|主件|电调和|电调加|电调与|电调及|乳白色电调(?!编程卡)/.test(rest)||
         /乳白色/.test(rest)&&s!==rest)
        return reply('clarify','浅灰色是 XC-10A 电调，乳白色是单独的编程卡。请确认需要哪一项。');
      return reply('listing',card?'乳白色是车用电调编程卡，不含电调。':'浅灰色是 XC-10A 电调，编程卡另售。',
        [choice('12779702048',v=>v.kind===(card?'配件':'主件'))]);
    }
    // Some leads differ only in the length shown in Taobao's per-SKU caption.
    const leadIds=['9350377404','616823710977'];
    if(/xt60/.test(s)&&/\d(?:cm|厘米|mm|毫米)/.test(s)&&(!selected||(selected.length===1&&leadIds.includes(selected[0])))){
      const leadKey=t=>{
        const text=compact(t).replace(/^飞机种类:xt插头或转接线;颜色分类:/,'').replace(/厘米/g,'cm').replace(/毫米/g,'mm');
        const lengths=[...text.matchAll(/(\d+(?:\.\d+)?)(mm|cm)/g)];
        if(lengths.length!==1)return null;
        const [,value,unit]=lengths[0];
        const mm=Number(value)*(unit==='cm'?10:1);
        const plug=text.replace(lengths[0][0],'').replace(/([公母])(?:插头|插|头)/g,'$1')
          .replace(/请给我|给我|我要|帮我找|淘宝|购买链接|给链接|链接|线长|[，。！？,]/g,'')
          .replace(/带线|带?硅胶线|带线材|线/g,'');
        const match=plug.match(/^(xt60[公母](?:对[公母])?)(\d+awg)?$/);
        return match&&{ends:match[1],gauge:match[2],mm};
      };
      const target=leadKey(selected?s.replace(selected[0],''):s);
      const hits=target?(selected||leadIds).map(id=>choice(id,v=>{
        const key=leadKey(v.label.split(':').pop()+(v.pageNote||''));
        return key&&key.ends===target.ends&&key.mm===target.mm&&(!target.gauge||key.gauge===target.gauge);
      })).filter(Boolean):[];
      if(hits.length===1&&hits[0].options.length===1){
        const v=hits[0].options[0];
        return reply('listing','对应淘宝选项“'+v.label+'”'+(v.pageNote?'，附注“'+v.pageNote+'”':'')+'。请核对线长和公母。',hits);
      }
      return reply('clarify','未匹配到唯一的 XT60 线材，请核实商品号、两端接头、公母、线长和线规。');
    }
    if(!selected&&/jr/.test(s)){
      if(/(?:不要|不需要|不用|不买|不选)\s*jr/.test(connectorTerms(input))||/(?:2p|两针|2针|杜邦线)/i.test(input))
        return reply('clarify','本店这类舵机的 JR 也叫杜邦。请确认是舵机还是独立线材，以及插头针数，暂不代选。');
      if(/延长线/.test(s)){
        const length=s.match(/(\d+(?:\.\d+)?)(毫米|厘米|mm|cm)/);
        const mm=length?Number(length[1])*(/厘米|cm/.test(length[2])?10:1):null;
        const cable=choice('944673225493',v=>mm? v.label.endsWith('分类:'+mm+'mm长一根'):/y线/.test(s)?/Y线/.test(v.label):true);
        return cable?reply('listing','这是 JR 杜邦舵机延长线，请核对长度和两端公母。',[cable]):reply('clarify','未查到这个长度，请核实线长和接头。');
      }
      if(/futaba|jst|\d+(?:\.\d+)?mm/.test(s)&&/pa030120|pz15318|as0017|d1302/.test(s))
        return reply('clarify','杜邦在本店舵机选项里对应 JR。请确认要 JR、FUTABA 还是其他针距的插头。');
      if(/杜邦|du\s*pont/i.test(input)&&!/[a-z]+\d{2,}|舵机|电调/.test(s))
        return reply('clarify','本店舵机插头常把 JR 称为杜邦。请确认是要舵机、延长线还是其他线材，提供型号、针数和用途。');
    }
    if(selected){
      if(selected.length!==1||!index.has(selected[0]))return reply('unknown','本店目录中未找到唯一对应的商品编号，请核对淘宝商品 ID。');
      const id=selected[0],spec=normalize(input).replace(id,'').trim();
      const exact=choice(id,v=>normalize(v.label)===spec||connectorTerms(v.label)===connectorTerms(spec)||(v.previousLabel&&normalize(v.previousLabel)===spec)||(v.pageNote&&[v.pageNote,v.label+v.pageNote].some(t=>rowKey(t)===rowKey(spec))));
      if(exact?.options.length===1){
        const kind=exact.options[0].kind;
        return reply('listing',kind==='服务'?'这是单独服务，不含主件。':'已按商品号及完整选项定位。请在淘宝核对实际选中项，型号匹配不代表兼容。',[exact]);
      }
      const short=choice(id,v=>v.label.split(';').some(field=>rowKey(field.split(':').pop())===rowKey(spec)));
      if(short?.options.length===1)
        return reply('listing',short.options[0].kind==='服务'?'仅含另购服务。':'已根据该商品号和选项定位。请核对实际选中项。',[short]);
      if(id==='9337313132'&&/(?:模数|\d\s*m(?!m))/.test(spec))
        return reply('conflict',index.get(id).options[0].caution);
      const service=/焊接|服务费/.test(s)&&!/(?:不需要|不要|不用|不|无需)焊接/.test(s);
      if(id==='610628423127'&&!service)return askChinese(q.replace(id,'PA030120'));
      if(id==='1097322301766'&&!service){
        const rest=q.replace(id,'').trim();
        if(/发射|pockettx|typec/.test(compact(rest)))return askChinese('PocketTX '+rest);
        if(/轻鳍|接收/.test(rest))return askChinese('轻鳍接收机 '+rest);
        return reply('listing',manuals.pocket.link+'请选择所需一端，两项独立出售。',[choice(id)]);
      }
      const item=narrow(id,constraints(connectorTerms(spec).replace(/(?:不要|不需要|不用|不买)(?:正转|反转|左|右|jr|futaba|ccw|cw)/g,'')),v=>service?v.kind==='服务':v.kind!=='服务');
      if(!item)return reply('unknown','未列出该项服务，请联系店铺确认。');
      return reply('listing',service?'以下为另购服务，不含主件。':'已按商品编号找到目录条目。请按具体规格核对附件与主件，未核实实时状态。',[item]);
    }
    const telem=/不带回传|不需要回传|不要回传|无回传|不带telem|普通版|基础版|不要遥测/.test(s)?false:/telem|回传|遥测/.test(s)?true:null;
    const wants=v=>telem===null||/telem/i.test(v.label)===telem;
    const fs=s.includes('fsi4');
    if(fs&&/(?:^|[^m])xr\d|轻鳍|lightfin|ar32|rx4|fr70|rx62h|mxr62a2pro/.test(s))return reply('clarify','该型号需要单独核对。原装 FS-i4 要求 AFHDS 2A，请核对实际接收端协议。');
    if((fs||/mxrx?62/.test(s))&&/afhds(?!2a)|富斯3a|非2a|非原配|不确定原装|不清楚是否原装/.test(s))
      return reply('clarify','AFHDS、AFHDS 2A 与其他版本不能混用，请核实遥控器背标和设置。');
    if(fs&&(/fsi4(?!mxrx?62|afhds2a|flysky)[a-z0-9+.]|改装|外置|换模块|改版|升级版|非原装|不是原装|多协议|d16|d8|dsm|elrs|sfhss|frsky|futaba|二代|增强版|定制版/.test(s)))
      return reply('clarify','请确认遥控器完整后缀、当前发射模块及所用协议。FS-i4 原装资料不能套用到其他配置。');
    if(/mxr[x]?62f2/.test(s)){
      return reply('conflict','F2 资料中的电压上限存在冲突，确认硬件版本及对应说明书前请勿据此接电。回传版需另核后缀。');
    }
    if(/mxrx?62a2pro/.test(s))
      return reply('listing','这是 A2 PRO 独立商品，勿套用 V3 的供电参数。请确认铭牌、电池和电机类型。',[choice('1053405774713')]);
    const mx=/mxrx?62(?![a-z0-9+])|mxrx?62v3(?!\d)|mxrx?62(?:flysky|frsky|futaba|d16|d8|dsm|telem|sfhss|afhds)/.test(s);
    if(fs||mx){
      const id='749592480318';
      if(/焊接|服务费/.test(s)&&!/不需要焊接|不要焊接|不用焊接|不焊接|无需焊接/.test(s))
        return reply('service','这是可选焊接服务，单购不含接收机。先确认主板版本、插头与线序。',[choice(id,v=>v.kind==='服务')]);
      if(fs&&!/原装|原配|原厂/.test(s))return reply('clarify','请确认完整型号是 FS-i4，且使用原装发射模块。原装协议为 AFHDS 2A，仍需核对接收端接口。');
      if(/elrs|dji|afhds3|afhds1/.test(s))return reply('clarify','这款 V3 的已列规格无法确认支持该协议，请核实发射端。');
      const protocols=[
        [fs||/富斯|flysky|afhds2a|富[斯思]2a/.test(s),/富斯/],
        [/futaba|sfhss|富[塔他]巴/.test(s),/Futaba/i],
        [/dsm|地平线|spektrum/.test(s),/DSM/i],
        [/d16|accst/.test(s),/D16/i],
        [/d8/.test(s),/D8/i]
      ].filter(([hit])=>hit);
      if(protocols.length>1)return reply('clarify','你提到了多个协议。请先确认实际发射模块使用的协议和地区版本。');
      const mask=protocols[0]?.[1]||(/frsky|睿斯凯|睿思凯/.test(s)?/FrSky|睿斯凯/i:/.*/);
      const one=choice(id,v=>v.kind==='主件'&&mask.test(v.label)&&(!/accst/.test(s)||/ACCST/i.test(v.label))&&(!/fcc/.test(s)||/FCC/i.test(v.label))&&
        ((fs&&telem===null)?!/TELEM/i.test(v.label):wants(v)));
      if(!one)return reply('clarify','此版本与回传要求未找到对应规格，请核对协议和遥测需求。');
      const lead=fs?'原装 FS-i4 使用 AFHDS 2A，按本店选型表可先看富斯 FlySky 2A 版。尚未确认这一组合的实测结果。':'MXR62 V3 用于微型机接收遥控信号。请按发射协议、地区固件和回传需求区分版本。';
      const extra=telem?'回传还要求发射端支持，不能仅凭接收机规格确定。':'';
      return reply(one.options.length>1?'clarify':'candidate',lead+extra+'不同资料的舵机通道数有差异。请确认接飞控还是直连舵机，以及供电和所需通道数。',[one]);
    }
    const pa=/pa[- ]?030120(?!\d)/.test(q);
    if((pa||/pz15318|as0017|1104/.test(s))&&new Set(constraints(q).filter(x=>/^(?:jr|futaba|\d+(?:\.\d+)?mm)$/.test(x))).size>1)
      return reply('clarify','你提到了多种插头或尺寸，请分别确认要买的规格。');
    const board=/arduino|esp32|开发板|树莓派|单片机/.test(s);
    if(pa&&board)return reply('clarify',manuals.servo.basic+manuals.servo.travel+'请提供开发板型号并复核信号电平。供电按实际峰值负载留余量，常规非隔离信号需共地，禁止从信号脚取电。');
    if(/1\.7[克g].*舵机/.test(s)&&/5v|[2-9]s|供电|电压/.test(s)&&!pa&&!/d1302/.test(s))
      return reply('clarify','先核对实物型号。若是 '+manuals.servo.basic+'该参数不可直接套用于同重量的其他型号。');
    const nano=/轻鳍|lightfin/.test(s);
    const phone=/pockettx|安卓|手机|android/.test(s);
    if(nano&&(pa||/配什么舵机|选哪.*舵机|适合什么舵机/.test(s))&&!/充电/.test(s)){
      const tx=manuals.pocket,rx=manuals.nano;
      const intro=phone?'PocketTX 在安卓手机端发射，轻鳍在机上接收并驱动舵机。'+tx.match+tx.mapping:rx.basic;
      const blocked=/5v|[2-9]s|ios|苹果|iphone/.test(s);
      const purchase=/一套|都要|都买|一起买|全套/.test(s);
      const plug=q.replace(/pa[- ]?030120/g,'').match(/(\d+(?:\.\d+)?)\s*(?:mm|毫米)|\b(?:1\.25|1\.5|1\.0)\b(?!\s*v)|jr|futaba/);
      const key=plug?.[1]==='1'?'1.0':plug?.[1]||plug?.[0];
      const servo=choice('610628423127',v=>v.kind==='主件'&&(!key||normalize(v.label).includes(key)));
      const items=[choice('1097322301766',v=>v.kind==='接收端'||phone&&purchase),servo];
      const linkOnly=/链接|商品页|入口|商品号/.test(s)&&pa&&!/苹果|ios|iphone/.test(s);
      const warning=blocked?'该组合条件尚未核实，请勿直接通电。'+(linkOnly?'商品页仅用于核对型号。':''):'';
      return reply('clarify',intro+rx.match+'PA030120 不能直连 5V。'+rx.power+rx.safe+
        (servo?'请核实插头、实测供电及预期负载。':'此插头未找到对应规格，请核对针距和线序。')+warning,blocked&&!linkOnly?[]:items);
    }
    if(/pockettx|letsfly|let['’]sfly/.test(s)||(/安卓|手机|android|发射模块|typec/.test(s)&&(nano||s.includes('elrs'))&&!/接收.*发射|发射.*接收/.test(s))){
      const m=manuals.pocket;
      const charging=/充|电池|2s|3s|极性/.test(s);
      const tips=(charging?m.charge:'')+(/连接|usb|识别|手机/.test(s)?m.connect:'')+(!charging||/对频|绑定/.test(s)?m.match:'')+(!charging||/通道|aetr|顺序/.test(s)?m.mapping:'');
      return reply('manual',m.basic+tips+'依据《'+m.source+'》。'+m.link,
        charging||/苹果|iphone|ios/.test(s)?[]:[choice('1097322301766',v=>v.kind==='发射端'||(/一套|两端都要|成套|都买/.test(s)&&v.kind==='接收端'))]);
    }
    if(/轻鳍|lightfinnano|lightfin(?![a-z])|^elrs/.test(s)){
      const m=manuals.nano, both=/发射.*接收|接收.*发射/.test(s);
      const detail=[[/四轴|四旋翼/,m.quad],[/有刷|无刷|电机|电调|5a|持续|负载/,m.drive],[/供电|[1-9]s|尺寸|电池|孔距|\dv|电压范围/,m.power],[/模式|angle|rate|manual|自稳原理/,m.mode],
        [/pa030120/,m.match],[/舵机|pwm|频率|行程/,m.output],[/飞控|uart/,m.uart],[/回传|遥测|10倍/,m.telemetry],[/对频|绑定|闪烁|闪灯/,m.bind]]
        .filter(([re])=>re.test(s)).map(([,value])=>value);
      const tx=/发射|typec|桌面/.test(s),rx=/接收|机载|参数|规格|功能|通道|什么|介绍|怎么用|作用|支持|四轴|四旋翼/.test(s)||detail.length>0;
      if(rx&&!tx&&!both)return reply('manual',m.basic+(detail.join('')||m.drive)+m.safe+'依据《'+m.source+'》。仅列机载端。',[choice('1097322301766',v=>v.kind==='接收端')]);
      if(tx===rx)return reply('clarify','轻鳍链接分两项。你需要机载的六通道自稳接收机，还是 Type-C 发射模块？两者分别选购。');
      return reply('candidate','请核实 ELRS 频段、固件大版本和接口。两端需分别选购，实际兼容性需核对对应版本。',[choice('1097322301766',v=>v.kind===(tx?'发射端':'接收端'))]);
    }
    if(/as0022/.test(s))return reply('conflict','AS0022 和 AS0017 标注存在差异，暂不互换。请提供铭牌、插头正面和尺寸。');
    const servoText=q.replace(/(?:pz[- ]?15318|as[- ]?0017)(?!\d)/g,'');
    if(servoText!==q){
      const kind=/舵臂|舵机臂|摆臂|摇臂|十字臂|单臂|一字臂/.test(s)?'配件':/套件/.test(s)?'套装':'主件';
      const plug=compact(servoText).match(/(\d+(?:\.\d+)?)(?:mm|毫米)|1\.(?:25|0|5)(?!\d)|futaba|jr/);
      const name=plug?.[1]||plug?.[0];
      const key=name==='1'?'1.0':name;
      const p=narrow('591162573182',constraints(servoText),v=>v.kind===kind&&(kind!=='主件'||!key||normalize(v.label).includes(key)));
      if(!p)return reply('clarify','没有核实到这个插头规格。请发舵机原插头的正面照片、针距与线序。');
      return reply(kind==='主件'&&!key?'clarify':'candidate',kind==='主件'?'PZ-15318 微型数字舵机用于带动舵面或转向机构。请核对安装空间、扭矩、供电、针距及正负信号线序，不能只看克数。':'以下仅列单独选购的'+kind+'，请核实舵盘齿形及包装内容。',[p]);
    }
    if(/(?:^|[^\d.])75\s*(?:mm|毫米|桨)/.test(q)&&s.includes('桨')){
      const sizes=q.replace(/75\s*(?:mm|毫米)?/,'').match(/\d+(?:\.\d+)?(?=\s*(?:mm|毫米|轴径|孔径|孔))|(?<=孔径|轴径|孔)\d+(?:\.\d+)?/g)||[];
      const id={'0.95':'39775651028','1':'40984450082','1.5':'43767715475','2':'577437632533'}[Number(sizes[0])];
      if(sizes.length!==1||!id)return reply('clarify','75mm 是桨长。请量原桨孔径和电机轴径，说明正反桨及安装方式。店内有 0.95、1、1.5 和 2mm 孔径，不能靠桨长推断。');
      const prop=propChoice(id,s);
      return prop?reply('candidate','按标称桨长和孔径找到以下候选。还需核实轴与桨毂配合、正反转、桨距、机架间隙及电机负载。',[prop]):reply('clarify','请核对颜色、孔径和旋向，未找到完全对应的桨。');
    }
    if(/(?:^|\D)1104(?!\d)/.test(q)||/72\s*mm\s*折叠桨/.test(q)){
      if(/(?:\d+s\b|\d+s[^a-z]|\d+v|电压|承受|超载|最大推力)/.test(s))return reply('clarify','仅凭型号无法判断动力组合是否安全。请提供电机版本、桨径桨距、电池满电电压和电调连续电流，核对对应实测表前不要通电试桨。');
      if(/72mm折叠桨/.test(s)){
        const kind=s.includes('安装座')?'安装座':s.match(/折叠桨(ab|a|b)/)?.[1];
        return reply('candidate','折叠桨与安装座分售。请确认 A/B 方向、轴径和安装方式，未验证与你手上的电机匹配。',[choice('697005994914',v=>!kind||(kind==='安装座'?v.label.includes(kind):compact(v.label).match(/折叠桨(ab|a|b)/)?.[1]===kind))]);
      }
      if(/4300kv|kv4300/.test(s)){
        const pack=/全套|套装|套件/.test(s);
        const connector=q.match(/(\d+(?:\.\d+)?)\s*(?:mm|毫米)/)?.[1];
        if(!pack&&connector&&/插头/.test(s)){
          const motor=choice('837607954764',v=>compact(v.label).includes(connector+'mm插头'));
          return motor?reply('candidate','按插头查到电机，请核实线序、轴径和负载。',[motor]):reply('clarify','未核对到该插头，请确认型号。');
        }
        return reply('candidate','1104 无刷电机用于提供动力。下面仅列'+(pack?'组合套装':'电机选项')+'，请确认电池节数、插头、安装孔距、轴径和配桨负载。',[choice('657695523426',v=>v.kind===(pack?'套装':'主件')),pack?null:choice('837607954764')]);
      }
      if(!/12500kv/.test(s))return reply('clarify','1104 有多种动力组合。请提供 KV、电池节数、轴径及用途，需要单电机、桨还是整套动力？');
    }
    if(/xr502(?!\d)/.test(s)){
      const tips='XR502 对应资料为约 10×14.2×2mm、0.65g，双天线，输出 SBUS/PPM。需确认接收版本、发射协议和飞控输入。';
      if(/2a|afhds3|elrs|回传/.test(s))return reply('clarify','XR502 富斯条目标注 AFHDS，未核实 AFHDS 2A 或其他要求。请提供遥控器和接收机完整后缀。');
      const rows=[['624160936200',/富斯|flysky|afhds/],['624160088928',/futaba|sfhss/],['624159752649',/spektrum|dsm|地平线/],['624752870772',/frsky|睿思凯|d8|d16/]].filter(([,pattern])=>pattern.test(s));
      return rows.length===1?reply('candidate',tips,[choice(rows[0][0])]):reply('clarify',tips);
    }
    if(/xt(?:30|60|90)/.test(s)&&!/(电调|桨叶|电机|充电器)/.test(s)){
      const cleanPlug=t=>compact(t).replace(/([公母])(?:插头|头|插)/g,'$1').replace(/厘米/g,'cm');
      const rawPlug=s.replace(/转接线|转接头|转接插头|请给我|给我|我要|帮我找|淘宝|购买链接|给链接|链接|[，。！？,]/g,'');
      const target=cleanPlug(rawPlug);
      // Keep the connector and gender together. A reversed string can mean a different part.
      const plugs=convert=>['616823710977','9350377404'].map(id=>choice(id,v=>convert(v.label.split(':').pop())===convert(rawPlug))).filter(Boolean);
      const rawRows=plugs(compact),rows=rawRows.length?rawRows:plugs(cleanPlug);
      if(rows.length===1&&rows[0].options.length===1)
        return reply('listing','按淘宝原选项匹配，请核对接头型号、公母及是否带线。',rows);
      if(/转|对|公|母|带线/.test(target)||/转接/.test(s))
        return reply('clarify','请核对两端的插头型号和公母，说明是否带线及线长。只要单个插头时请注明商品号或完整选项。');
    }
    if(/^hp10s(?:带插头)?齿轮[123](?:给链接)?$/.test(s)){
      const pos=s.match(/齿轮(\d)/)[1],p=choice('557316304436',v=>v.label.endsWith('齿轮'+pos));
      if(p)return reply('listing','对应淘宝选项“'+p.options[0].label+'”，附注为“'+p.options[0].pageNote+'”。',[p]);
    }
    if(/hp10s(?![a-z])/.test(s)&&/\d(?:t|齿)/.test(s)){
      const teeth=[...s.matchAll(/(\d+)(?:t|齿)/g)].map(m=>m[1]);
      const digit=s.match(/齿轮(\d+)/)?.[1];
      const p=teeth.length===1&&!/不要|不买|不带|不需要|不选/.test(s)&&choice('557316304436',v=>
          v.pageNote==='带'+teeth[0]+'T齿轮'&&(!digit||v.label.endsWith('齿轮'+digit)));
      return p?reply('listing','淘宝选项为“'+p.options[0].label+'”，附注为“'+p.options[0].pageNote+'”。',[p]):
        reply('clarify','请确认 HP10S 的齿数与选项。齿轮1 对应 11T，齿轮2 对应 10T，齿轮3 对应 13T。');
    }
    if(s.includes('fr7018t')){
      const code=q.match(/fr7018t[- ]?([a-z]\d?)(?![a-z0-9])/i)?.[1].toUpperCase();
      if(code==='F3'){
        const message='淘宝 FR7018T-F3 选项附注为 FrSky D16 ACCST。说明书未确认该后缀的回传、供电及负载。';
        return reply('clarify',message,telem===true||/负载|供电|电压/.test(s)?[]:[choice('721469653644',v=>v.label.endsWith('-F3'))]);
      }
      if(!code&&/d16|accst/.test(s))return reply('clarify','F2 选项标为 FrSky D16，F3 标为 FrSky D16 ACCST。请确认需要的后缀，F3 的回传资料未确认。');
      if(code&&!['D','A2','F1','F2','S'].includes(code))return reply('clarify','现有说明书未确认此后缀的回传、协议及供电，请先核对该版本铭牌和说明书。');
      const desc='FR7018T-X V1.0 资料为七通道接收机，带 20A 无刷电调和 DC-DC BEC，约 5.6g（不含电源线）。资料列出 D、F2、A2 支持回传。请核实后缀、发射模块与实际负载。';
      const p=choice('721469653644',v=>!v.label.endsWith('-F3')&&(!code||v.label.endsWith('-'+code))&&(telem!==true||/-(D|F2|A2)$/.test(v.label)));
      return reply(code&&p?'candidate':'clarify',desc,[p]);
    }
    if(/ar3201gx(?![a-z0-9])/.test(s))return reply('manual','AR3201G-X 资料标注双路 5A、1S 有刷驱动、SR3X 增稳，约 1.5g。请核对完整后缀，不能直接替换成无 G 的 AR3201。');
    if(/mxlrx62hxg/.test(s))return reply('manual','仅 MXL-RX62H-X-G V3.1 资料为两路板载直线舵机、两路外接舵机、5A/1S 有刷驱动、外接无刷电调信号及三轴增稳，约 3.5g。请核对版本。');
    if(/pa040120(?!\d)/.test(s))return reply('manual','PA040120 资料标称约 1.9g，供电范围 2.8–4.2V，不能直接接 5V。请核实电源和接线。');
    if(/dp03/.test(s)&&/6500|7200|桨|电压|能用/.test(s))return reply('clarify','DP03 的 KV 和轴径有不同版本，6500KV 资料就有 1mm、1.5mm 两种轴。请告知实物 KV、轴径、电池及电调，不用单次试桨数据推算允许负载。');
    if(/arduino|esp32|开发板|树莓派|单片机/.test(s))
      return reply('clarify','可以从电位器控制单舵机的台架演示入手。请提供板型、信号电平、舵机型号和堵转电流，核对 PWM 时序与独立供电能力。常规非隔离信号需要共地，不用信号脚给舵机供电。');
    if(/滑翔|手抛/.test(s)&&!/^\s*[\da-z]/.test(q))return reply('clarify','初学可先玩双通道手抛滑翔，练习方向舵和升降舵控制，后续再考虑动力改装。请告诉我翼展、预计起飞重量和遥控器型号，先选接收机和舵机。');
    if(/f3p|室内特技/.test(s))return reply('clarify','室内特技先确定整机重量预算和低速操控要求，再选接收机、轻量舵机及动力。请提供翼展、起飞重量、遥控协议与电池节数，可进一步核对 FR7018T 的版本。');
    if(/^(?:.*配一套|新手|入门|.*怎么玩|初学|想玩|.*推荐)/.test(s)&&/固定翼|四轴|穿越机|小飞机|航模/.test(s))
      return reply('clarify','请提供机型、翼展或轴距、预计起飞重量、已有遥控器和电池。固定翼先核对舵面和通道，四轴先核对飞控接口、机架桨径上限及电调。');
    const buyerServo=!/pa[- ]?030120|d1302|610628423127|607309316067/i.test(input)&&/1\.7\s*(?:克|g)/i.test(input)&&/舵机/.test(input);
    if(buyerServo&&!/供电|电压|[0-9]v|[2-9]s|线序|线色|摇臂|舵机臂|细线|行程|重量|尺寸|接线|扭矩|电流|堵转|芯片|开发板|频率|rx\d|轻鳍|接收机.*协议/.test(s)){
      const plain='接收机上接舵机的接口是什么样的？可以告诉我插头的针距，或者发一张接口和原插头的清晰照片。';
      const plugs=[...new Set(s.match(/\d+(?:\.\d+)?(?:毫米|mm)|jr|futaba/g)||[])];
      if(!plugs.length&&(/怎么选|选什么|哪种|哪款|哪个|怎么配|什么插头|给个链接|怎么买|怎么挑|怎么接|配什么|用什么|要买|想买/.test(s)||paModel))
        return reply('clarify',plain+'同为 1.7 克的舵机也有不同插头，不能只按重量选。',[],false);
      if(plugs.length&&paModel){
        if(plugs.length!==1||/转接|延长|不要|不需要|不用|不选|不买|排除|或者|还是/.test(input))return reply('clarify',plain,[],false);
        const wanted=plugs[0].replace(/毫米/g,'mm').replace(/^1mm$/,'1.0mm');
        const part=choice('610628423127',v=>v.kind==='主件'&&normalize(v.label).includes(wanted));
        if(!part||part.options.length!==1)return reply('clarify',plain,[],false);
        return reply('candidate','1.7克超微型低压数码舵机请选择“'+part.options[0].label+'”。这款舵机适用 3.0–4.2V，不能直接接 5V。接线前请断电核对插头方向和线序。',[part]);
      }
    }
    if(/pa[- ]?030120(?!\d)|1\.7\s*[克g]单片舵机/.test(q)){
      const m=manuals.servo;
      const detail=[[/堵|扭|速|电流|耗|负载/,m.power],[/线长|舵盘/,wiring?'':m.wire],[/重|克|多沉/,m.weight],[/角|行程|脉宽|pwm|频率|开发板/,m.travel],[/尺寸|大小|安装/,m.size]]
        .filter(([re])=>re.test(s)).map(([,value])=>value);
      const addon=/摇臂|舵机臂|舵臂|细线/.test(s);
      const plug=q.replace(/pa[- ]?030120|1\.7[克g]/g,'').match(/(\d+(?:\.\d+)?)\s*(?:mm|毫米)|\b(?:\d+\.\d+)\b(?!\s*v)|jr|futaba/);
      const key=plug?.[1]==='1'?'1.0':plug?.[1]||plug?.[0];
      const p=narrow('610628423127',constraints(q.replace(/pa[- ]?030120/g,'')),v=>addon?v.kind==='配件'&&(/细线/.test(s)?/细线/.test(v.label):/臂/.test(v.label)):v.kind==='主件'&&(!key||normalize(v.label).includes(key)));
      const warn=/5v|[2-9]s|超压/.test(s);
      return reply(warn||!p?'clarify':'manual',m.basic+(detail.join('')||m.weight+m.travel)+m.link+'依据《'+m.source+'》。'+(!p?'请核实所需插头，本条目未找到该规格。':''),warn?[]:[p]);
    }
    if(/1\.7[克g].*舵机|d1302/.test(s)){
      const addon=/摇臂|舵机臂|舵臂|细线/.test(s);
      const ids=s.includes('d1302')?['607309316067']:['610628423127','607309316067'];
      const plug=s.match(/1\.(?:25|0|5)|jr|futaba/)?.[0];
      return reply('clarify','请核对舵机背标、插头间距、线序和工作电压。同重量商品不能直接互换。'+(addon?'以下单列配件。':''),ids.map(id=>choice(id,v=>v.kind===(addon?'配件':'主件')&&(!plug||normalize(v.label).includes(plug)))));
    }
    const termsIn=attributes(/d03013/.test(s)?q.replace(/([正反])转/g,'$1向旋转'):q).replace(/度\s*带/g,'度 ').replace(/(?:武汉飞翼天模型|飞翼天|overskyrc|请给我|给我|给链接|想要|我要|给个|请给|帮我|请问|有没有|有卖|有货|想买|推荐|看看|查一下|搜一下|淘宝|链接|多少钱|价格|参数|规格|介绍|作用|怎么样|怎么买|吗|呢|的|焊接服务|服务费)/g,' ')
      .match(/[a-z0-9]+(?:[.-][a-z0-9]+)*|[\u4e00-\u9fff]+/g)?.map(compact).filter(w=>w.length>=2||/^[桨左右度]$/.test(w))||[];
    if(termsIn.length){
      const service=/焊接服务|服务费/.test(s),access=/舵臂|配件|信号拓展器|编程器|工具|天线|焊接|插头|线材|桨|保护器|安装座/.test(s);
      const hits=[];
      for(const p of catalog){
        const title=compact(p.title);
        if(!access&&/编程工具|天线|编程器/.test(title))continue;
        const row=narrow(p.id,constraints(q),v=>{
          if(service?v.kind!=='服务':v.kind==='服务'||(!access&&v.kind==='配件'))return false;
          const text=title+' '+compact(v.label);
          return termsIn.every(w=>text.includes(w)&&(!p.options.some(o=>compact(o.label).includes(w))||compact(v.label).includes(w)));
        });
        if(row)hits.push(row);
      }
      if(hits.length){
        if(hits.length>1&&hits.every(p=>p.displayTitle===hits[0].displayTitle&&p.options.every(v=>v.needsItemId)))
          return reply('clarify','本店有同名同规格商品。请核对淘宝商品号 '+hits.map(p=>p.id).join('、')+'，确认后再提供对应链接。');
        const tip=/舵机/.test(s)?'舵机驱动舵面或转向连杆，需核对扭矩、行程、插头及供电。':
          /电机|马达/.test(s)?'请核对电机类型、KV、电池、电调和轴径。':/接收|rx\d/.test(s)?'接收机用于将遥控信号传给舵机或飞控。请核对协议、后缀和接口。':
          /螺旋桨|桨叶/.test(s)?'桨叶产生推力。请核对孔径、桨距、旋向及允许负载。':'请核对型号后缀、用途、接口和尺寸。';
        return reply('search','关键词匹配 '+hits.length+' 条'+(hits.length>6?'，先列前 6 条，可加型号缩小范围。':'。')+(service?'服务单独选购。':tip)+'仅供查找，匹配不代表兼容。',hits.slice(0,6));
      }
    }
    return reply('unknown','暂时没有核对到对应商品。请提供完整型号、用途或商品编号。');
  }
  return {catalog,ask};
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = createAdvisor(require('../assets/catalog.json'),require('../assets/manuals.json'));
}
if(typeof module!=='undefined'&&typeof require!=='undefined'&&require.main===module){
  const q=process.argv.slice(2).join(' ')||require('node:fs').readFileSync(0,'utf8').trim();
  process.stdout.write(JSON.stringify(module.exports.ask(q),null,2)+'\n');
}
