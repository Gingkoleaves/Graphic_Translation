import {esc} from './escape.js';

let score=1, layer=7;
function weights(){
  const raw=[score,0,1,0].map(x=>Math.exp(x)), sum=raw.reduce((a,b)=>a+b);
  const w=raw.map(x=>x/sum), v=[2,4,6,8];
  return ['图像 · 红杯','图像 · 桌面','动作 · 第一步','动作 · 第二步'].map((label,i)=>
    '<div class="fw-row"><span>'+label+'</span><span>'+[score,0,1,0][i].toFixed(1)+'</span><span style="--w:'+100*w[i]+'%">'+(100*w[i]).toFixed(1)+'%</span><span>× '+v[i]+'</span></div>').join('')+
    '<p>图像占 '+((w[0]+w[1])*100).toFixed(1)+'% · 动作占 '+((w[2]+w[3])*100).toFixed(1)+'%</p><b>四项相加得到 '+w.reduce((s,x,i)=>s+x*v[i],0).toFixed(3)+'</b>';
}
function demo(){
  return '<section class="fw-demo"><b>一个动作查询如何读取红杯？</b><p>简化示例只看一个头、值向量的一维。拖动红杯的匹配分数，其余三项分数不变。</p>'+
    '<label>红杯分数 <input aria-label="红杯分数" type="range" data-fw-score min="-3" max="4" step="0.1" value="'+score+'"></label>'+
    '<div class="fw-row"><b>位置</b><b>分数</b><b>整行权重</b><b>值</b></div><div data-fw-result>'+weights()+'</div></section>';
}
if(typeof document!=='undefined') document.addEventListener('input',({target:t})=>{
  if(t.matches('[data-fw-score]')){
    score=Number(t.value);
    t.closest('.fw-demo').querySelector('[data-fw-result]').innerHTML=weights();
  }
  if(t.matches('[data-fw-depth]')){
    layer=Number(t.value);
    t.closest('.fw-chart').querySelectorAll('[data-fw-number]').forEach(el=>el.textContent=layer);
  }
});

export function fastWamDetail({id,input,operations,output,example}){
  const rows=[input,...operations,output];
  return '<div class="math-viz-card ora-math"><div class="mv-title">输入如何变成输出</div><div class="output-path">'+
    rows.map((x,i)=>'<div><b>'+(i===0?'输入':i===rows.length-1?'输出':'运算 '+i)+'</b> '+esc(x)+'</div>').join('')+
    '</div><p>'+esc(example)+'</p>'+(['keys','soft','values','mask'].includes(id)?demo():'')+'</div>';
}

export function fastWamDiagram({step,selectedNodeId,showBackprop}){
  const train=step.training, back=showBackprop;
  const blue='#2452b4', green='#087563', purple='#7137b4', red='#bd2440', ink='#233652';
  const active=id=>step.activeNodes?.includes(id);
  const num='<tspan data-fw-number>'+layer+'</tspan>';
  let svg='', lines='', nodes='';
  const txt=(x,y,t,c=ink,s=15,b=600)=>'<text text-anchor="middle" x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+s+'" font-weight="'+b+'">'+t+'</text>';
  const rect=(x,y,w,h,fill,stroke,sw=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="10" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
  const colors=[ink,purple,red,'#c2600c'];
  const defs=colors.map((c,i)=>'<marker id="fwEnd'+i+'" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8Z" fill="'+c+'"/></marker>').join('');
  function edge(d,id,c=0){
    const live=back||active(id);
    const i=back&&live?2:live?3:c;
    lines+='<path d="'+d+'" fill="none" stroke="'+colors[i]+'" stroke-width="'+(live?3:c?2.4:1.5)+'" class="'+(live?'fw-live':'')+'" marker-end="url(#fwEnd'+i+')"/>';
  }
  function box(id,x,y,w,h,a,b='',c=x<300?blue:green){
    const target=back?'back':train?({total:'video',cache:'mask',act:'noise',image:'noise',head:'video',keys:'mask',soft:'mask',values:'mask'}[id]||id):id;
    const on=active(id), pick=selectedNodeId===target;
    const col=on?(back?red:'#a64608'):pick?'#b45309':c;
    nodes+='<g data-node-id="'+target+'" class="fw-node '+(on?'op-active is-active':'')+'" role="button" tabindex="0" aria-label="'+esc(a.replace(/<[^>]+>/g,''))+'">'+
      rect(x,y,w,h,on?(back?'#ffe4e6':'#fff0cf'):pick?'#fff7ed':'#fff',col,on||pick?2.7:1.25)+
      txt(x+w/2,y+h/2+(b?-4:5),a,col,15,750)+(b?txt(x+w/2,y+h/2+16,b,ink,13.5,500):'')+'</g>';
  }
  const left=(id,y,a,b)=>box(id,20,y,296,54,a,b);
  const right=(id,y,a,b)=>box(id,402,y,338,54,a,b);
  const pair=(y,l,r)=>{edge(back?'M168 '+(y+18)+'v-17':'M168 '+y+'v17',l);edge(back?'M571 '+(y+18)+'v-17':'M571 '+y+'v17',r)};
  svg+=rect(6,76,324,820,'#eff5ff','#d0def5')+rect(388,76,366,820,'#eaf9f5','#c9eae2');
  box('ctx',20,4,720,54,'指令 + 可选状态 → 条件向量','两塔各自用 Linear → GELU → Linear 转换，留给下方交叉注意力',ink);
  svg+=txt(168,102,train?'视频塔 · 当前与未来':'视频塔 · 每次观测一次',blue,17,750)+txt(571,102,train?'动作塔 · 带噪示范':'动作塔 · 每轮去噪一次',green,17,750);
  left('image',116,train?'当前帧 + 带噪未来特征':'当前帧 → 视频编码器','分块卷积 → 每块 3072 维');
  right('act',116,train?'带噪动作 → Linear':'初始噪声或上一轮动作 → Linear','每个控制时刻 1024 维');
  pair(170,'vn','an');
  left('vn',188,'层 '+num+' · 归一化 + 时间调节','当前帧噪声比例为 0');
  right('an',188,'层 '+num+' · 归一化 + 时间调节','按本轮噪声比例缩放、平移');
  pair(242,'vq','aq');
  for(const x of [67,269,456,686]) edge(back?'M'+x+' 260v-17':'M'+x+' 242v17',x<300?'vq':'aq');
  edge(back?'M20 711H3V58H24':'M24 58H3V711H19','vc');
  edge(back?'M740 711H751V58H737':'M737 58H751V711H741','ac');
  for(const [x,w,id,c] of [[20,296,'vq',blue],[402,338,'aq',green]]){
    const dw=(w-12)/3;
    for(let i=0;i<3;i++) box(id,x+i*(dw+6),260,dw,54,'Linear',['查询 Q','键 K','值 V'][i],c);
    svg+=txt(x+w/2,339,'24 头 × 128 维 · Q、K 加入位置',c,13);
  }
  svg+=rect(10,353,740,236,'#f6f1ff','#ba9be9',1.4);
  svg+=txt(370,377,'同层交互',purple,14,750);
  edge(back?'M20 477H11V317H67V314':'M67 314V317H11V477H19','cache');
  edge(back?'M37 391V324H168V314':'M168 314V324H37V390','cache');
  edge(back?'M316 535H324V319H269V314':'M269 314V319H324V535H317','cache');
  edge(back?'M417 391V320H456V314':'M456 314V320H417V390','keys');
  edge(back?'M719 391V323H571V314':'M571 314V323H719V390','keys');
  edge(back?'M740 546H746V317H686V314':'M686 314V317H746V546H741','values');
  box('cache',20,391,296,51,(train?'取出':'缓存')+' · 层 '+num+' 当前帧 K','每块一个键，供动作查询匹配',purple);
  box('keys',402,391,338,51,'动作 Q × [ 图像 K ｜ 动作 K ] 的转置','按位置拼键，点积后除以 √128',purple);
  box('cache',20,456,296,51,train?'视频查询按可见范围读取':'图像 Q 只匹配图像 K','softmax 分配权重 → 加权图像 V',blue);
  box('soft',402,456,338,51,'一次 softmax · 同一行分配权重','图像权重 + 动作权重 = 100%',purple);
  box('cache',20,521,296,51,(train?'取出':'缓存')+' · 层 '+num+' 当前帧 V','每块一个值，提供图像内容',purple);
  box('values',402,521,338,51,'权重 × [ 图像 V ｜ 动作 V ]','按同样顺序拼值，再加权求和',purple);
  for(const [y,id,k] of [[417,'keys','键 K'],[547,'values','值 V']]){
    edge((back?'M402 ':'M316 ')+y+(back?'H318':'H400'),id,1);
    svg+=txt(359,y-9,back?'梯度':k,back?red:purple,14);
  }
  edge(back?'M571 456v-13':'M571 442v13','soft');edge(back?'M571 521v-13':'M571 507v13','values');
  edge(back?'M168 612V599H14V490H19':'M20 490H14V599H168V610','vo');
  edge(back?'M571 612V573':'M571 572V610','ao');
  left('vo',612,'输出 Linear · 3072 → 3072','乘门控系数 + 原图像输入');
  right('ao',612,'输出 Linear · 3072 → 1024','乘门控系数 + 原动作输入');
  pair(666,'vc','ac');
  left('vc',684,'交叉注意力 + 残差','图像查指令与状态，输出 3072 维');
  right('ac',684,'交叉注意力 + 残差','动作查指令与状态，输出 1024 维');
  pair(738,'vf','af');
  left('vf',756,'归一化 + 时间调节 → 前馈层','Linear 3072 → 14336 → GELU');
  right('af',756,'归一化 + 时间调节 → 前馈层','Linear 1024 → 4096 → GELU');
  pair(810,'vf','af');
  left('vf',828,'Linear 14336 → 3072','门控 + 残差 → 下一层图像输入');
  right('af',828,'Linear 4096 → 1024','门控 + 残差 → 下一层动作输入');
  svg+=txt(380,920,'上述层结构重复 30 次 · 各层参数独立',ink,16);
  edge(back?'M571 938V883':'M571 882V937','head');
  if(train)edge(back?'M168 938V883':'M168 882V937','video');
  if(train) left('video',938,'视频预测头 · 还原分块','预测未来视频特征的变化量');
  else box('cache',20,938,296,54,'留存 30 组当前帧 K、V','同一观测跨轮复用，省去视频头',blue);
  right('head',938,'动作输出 Linear · 1024 → 控制维度','每个时刻预测一行变化量');
  if(train){
    box('total',20,1012,720,54,'视频与动作分别计算均方误差 → 加权求和','两项的预测目标都是噪声减真实数据',purple);
    for(const x of [168,571]) edge(back?'M'+x+' 1012v-19':'M'+x+' 992v19','total');
    svg+=txt(380,1100,'训练可见性 · 行是查询来源，列是可读取的键和值',ink,16);
    ['查询 ↓','当前帧','未来帧','动作'].forEach((n,i)=>svg+=txt(113+i*178,1134,n));
    ['当前帧','未来帧','动作'].forEach((n,i)=>{
      svg+=txt(113,1171+40*i,n);
      [true,i===1,i===2].forEach((yes,j)=>svg+=rect(214+j*178,1149+40*i,154,32,yes?'#d9f5eb':'#f4f5f8',yes?green:'#dae1ec')+txt(291+j*178,1171+40*i,yes?'可读':'屏蔽',yes?green:'#637082'));
    });
  }else{
    edge('M571 992v19','update');
    right('update',1012,'整段动作 + 负步长 × 预测量','仍有噪声就回到动作输入，否则输出');
    svg+=txt(168,1034,'新观测 → 重新计算左塔',blue)+txt(168,1057,'去噪轮数 ≠ 控制时刻数',ink,14);
    edge('M740 1039H756V142H741','update',1);
  }
  return '<div class="diagram-shell fw-chart"><label class="fw-depth">同层配对 <input data-fw-depth type="range" min="1" max="30" value="'+layer+'"> 图像第 <b data-fw-number>'+layer+'</b> 层 → 动作第 <b data-fw-number>'+layer+'</b> 层</label>'+
    '<svg class="transformer-svg" viewBox="0 0 764 '+(train?1286:1080)+'" xmlns="http://www.w3.org/2000/svg" aria-label="Fast-WAM 两塔逐层计算"><defs>'+defs+'</defs>'+svg+lines+nodes+'</svg></div>';
}
