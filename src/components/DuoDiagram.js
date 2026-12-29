// One column per cache. Both rows in a pair share the corresponding model weights.
const lanes = [
  ['S1','听入','音频帧 / 默认向量','语音 · 1536','#0369a1','#e0f2fe'],
  ['L1','理解','文本 / 默认向量','语言 · 5120','#1d4ed8','#dbeafe'],
  ['L2','回答','文本 / 默认向量','语言 · 5120','#6d28d9','#ede9fe'],
  ['S2','发声','上个音码 / 静默','语音 · 1536','#047857','#d1fae5'],
];
const links = ['sd-cl-up','sd-l1l2','sd-cl-down'];
const names = ['语音与理解','理解与回答','回答与发声'];
const center = i => 90 + 180*i;
const label = (x,y,t,size=14,c='#334155',weight=600) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${c}" font-weight="${weight}">${t}</text>`;
const box = (x,y,w,h,fill,stroke='none',sw=1.4) =>
  `<rect x="${x-w/2}" y="${y}" width="${w}" height="${h}" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
function exchange(x,y,width,c,sw=2) {
  const a=x-width/2,b=x+width/2,h=Math.min(5,width/5);
  return `<path d="M${a} ${y} H${b} M${a+h} ${y-h} l-${h} ${h} ${h} ${h} M${b-h} ${y-h} l${h} ${h} -${h} ${h}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
export function duoCover() {
  return `<svg viewBox="0 0 320 190" class="cover-svg" aria-hidden="true">
    ${label(160,21,'四流同步推进  ·  逐层双向交互',12)}
    ${lanes.map(([id,verb,,,c,bg],i)=>{
      const x=40+i*80;
      return box(x,33,58,122,bg)+label(x,53,id,15,c,800)+label(x,68,verb,10,c)+
        [79,106,133].map((y,j)=>box(x,y,50,17,'white',c,1)+label(x,y+12,['第 1 层','第 2 层','第 64 层'][j],9,c)+
        (i<3?exchange(x+40,y+8,21,'#b45309',1.6):'')).join('');
    }).join('')}
    ${label(160,176,'两套共享权重   /   四份独立历史',11)}
  </svg>`;
}

export function duoDiagram({diagram,step,selectedNodeId,showBackprop:grad}) {
  const {ops}=diagram;
  const y=[89,135,181,262,343,389,435,487,539,585,631,700,749,798,851,904];
  const training=!step.overview&&!step.op;
  const lit = i => grad ? i>0 : training ? (step.step===1 ? i===0 : i>=12) : step.op===ops[i].op;
  const activeLink=links.indexOf(selectedNodeId);
  const group=(id,name,body,cls='')=>`<g data-node-id="${id}" class="${cls}" tabindex="0" role="button" aria-label="${name}" style="cursor:pointer"><title>${name}</title>${body}</g>`;
  const node=(i,x,w,text,c,bg='#fff',height=32)=>{
    const on=lit(i), id='sd-op-'+ops[i].op;
    const color=grad&&on?'#be123c':c;
    const fill=on ? color : step.op&&i>=step.step?'#f8fafc':bg;
    return group(id,ops[i].title,
      box(x,y[i]-height/2,w,height,fill,selectedNodeId===id?'#e8790b':color,selectedNodeId===id?3:1.25)+
      label(x,y[i]+5,text,14,on?'#fff':color,700),on?'op-active':'');
  };
  const line=(path,i,color='#64748b',extra='')=>{
    const c=grad?'#be123c':lit(i)?color:'#94a3b8';
    return `<path d="${path}" stroke="${c}" stroke-width="${lit(i)?2.4:1.35}" fill="none" stroke-linejoin="round"
      ${grad?'marker-start':'marker-end'}="url(#sd-${grad?'rev':lit(i)?'live':'next'})" class="${lit(i)?'sd-live':''}" ${extra}/>`;
  };
  const active=step.op?step.step-1:-1;
  function lane([id,verb,input,dim,c,bg],k){
    const x=center(k);
    const header=group('sd-'+id.toLowerCase(),id+' · '+verb,
      box(x,7,164,53,bg,selectedNodeId==='sd-'+id.toLowerCase()?c:'none',2)+
      label(x,30,id+'  '+verb,19,c,800)+label(x,49,dim+'  ·  独立历史',12,c));
    const stem=(i)=>line(`M${x} ${y[i-1]+16} V${y[i]-19}`,i,c);
    const bypass=(from,to)=>line(`M${x} ${y[from]+20} H${x-73} V${y[to]} H${x-69}`,to,c);
    return box(x,63,164,591,bg)+header+
      bypass(0,5)+bypass(5,10)+
      ops.slice(0,12).map((s,i)=>{
        if(i===3) {
          // Exactly one type is configured for a given layer. Both alternatives stay visible.
          return [-1,1].map(side=>{
            const left=side<0, mid=x+side*35, on=lit(i);
            const lines=left?['Full','全注意力','查询历史','索引和内容']:['Linear','线性注意力','读写','记忆矩阵'];
            return line(`M${x} 197 V206 H${mid} V216`,i,c)+
              group('sd-op-attn',lines[1],box(mid,219,67,86,on?c:'#fff',selectedNodeId==='sd-op-attn'?'#e8790b':c)+
              lines.map((t,r)=>label(mid,238+r*19,t,r===0?14:12,on?'white':c,r<2?750:550)).join(''),on?'op-active':'')+
              line(`M${mid} 305 V314 H${x} V324`,4,c);
          }).join('');
        }
        if(i===4) return node(i,x,132,s.shortTitle,c);
        if(i===7) return line(`M${x} 451 V457 H${x-34} V468`,i,c)+
          line(`M${x} 457 H${x+34} V468`,i,c)+
          node(i,x-35,64,'Gate',c)+node(i,x+35,64,'Up',c);
        const path=i===8 ? line(`M${x-35} 503 V520`,i,c)+line(`M${x+35} 503 V520`,i,c)
          : i===11 ? line(`M${x} 677 V682`,i,c) : i?stem(i):'';
        return path+node(i,x,132,i===0?input:s.shortTitle,c);
      }).join('');
  }
  const bridges=ops.flatMap((s,i)=>s.pairs.map(j=>{
    const x=center(j)+90,on=lit(i)||activeLink===j;
    const c=grad?'#be123c':on?'#b45309':step.op?'#b9a38c':'#c26a16';
    return group(links[j],names[j]+' · '+s.shortTitle,
      box(x,y[i]-13,32,26,on?'#fef3c7':'#fffbeb')+exchange(x,y[i],28,c,on?3:1.9),'sd-link');
  })).join('');
  const controls='<div class="duo-tools"><strong>展开单层 · 共 64 层</strong>全注意力（Full）与线性注意力（Linear）每层只走一种</div>';
  const head='#047857';
  return controls+`<div class="diagram-shell duo-chart">
    <svg class="transformer-svg" viewBox="-12 0 744 948" xmlns="http://www.w3.org/2000/svg" aria-label="四路并行的单层运算与语音反馈">
      <defs>${['next','live','rev'].map((id,i)=>`<marker id="sd-${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L8 4 L0 8Z" fill="${['#94a3b8','#334155','#be123c'][i]}"/></marker>`).join('')}</defs>
      ${lanes.map(lane).join('')}${bridges}
      ${box(360,651,704,23,lit(10)?'#3730a3':'#e2e8f0')}
      ${label(360,667,'全注意力与线性注意力每层只用一种   ·   重复至第 64 层后进入下方输出',13,lit(10)?'#fff':'#334155')}
      ${label(175,747,'同层的双向映射',15,'#92400e',800)}
      ${links.map((id,i)=>group(id,names[i],box(176,758+i*34,326,29,activeLink===i?'#fde68a':'#fff7ed')+
        label(176,778+i*34,lanes[i][0]+' ↔ '+lanes[i+1][0]+'      压缩到 '+[64,128,64][i]+' 维 → 展开',14,'#92400e'))).join('')}
      ${[450,630].map(x=>line('M'+x+' 716 V730',12,head)).join('')}
      ${node(12,540,314,'Concat · [L2 ; S2] → 6656 维',head,'#ecfdf5')}
      ${line('M540 765 V772 H418 V779',13,'#64748b','stroke-dasharray="4 3"')}
      ${node(13,418,104,'Linear 控制','#475569','#f8fafc')}
      ${line('M418 814 V831',13,'#94a3b8','stroke-dasharray="3 3"')}
      ${box(418,833,108,36,'#f8fafc','#94a3b8',1.1)}
      ${label(418,848,'并行控制打分',11,'#475569',700)}
      ${label(418,862,'不决定静音回填',10.5,'#64748b',600)}
      ${[536,650].map((x,i)=>line('M540 765 V772 H'+x+' V779',13,head)+
        node(13,x,108,['发声概率','Linear 音码'][i],head)+line('M'+x+' 814 V832',14,head)).join('')}
      ${node(14,594,224,'有声选音码 · 静音固定填 1',head,'#ecfdf5')}
      ${grad?'':line('M706 851 H724 V89 H700',14,head)}
      ${line('M594 867 V885',15,head)}
      ${node(15,540,314,'5 个音码 → 语音解码器 → 波形 → 播放',head,'#ecfdf5')}
      ${label(176,892,'静音时固定查表回填控制符 1',13.5)}
      ${label(176,913,'有声时还要解码并播放',13.5)}
      ${label(358,939,grad?'反向梯度穿过冻结的语言层':active>=0?'当前运算  ·  '+ops[active].shortTitle:'点击运算查看输入和输出，点击双箭头查看映射',13)}
    </svg></div>`;
}
// Read one time position of one layer. Keep the source of each term visible.
function gateUpDetail() {
  return `<div class="math-viz-card sd-gate">
    <div class="mv-title">第 8 步 · 跟着 L2 算一次 Gate 和 Up</div>
    <h4>① 从第 7 步取三个输入</h4>
    <p>每条流刚做完归一化。用 <b>u</b> 表示它的输出，括号标出来源。L2 是当前计算的回答流，另外两条流提供补充信息。</p>
    <div class="sd-inputs">
      <div>理解流 L1<b>u(L1)</b>5120 维</div>
      <div>回答流 L2<b>u(L2)</b>5120 维</div>
      <div>发声流 S2<b>u(S2)</b>1536 维</div>
    </div>
    <h4>② 先算 L2 自己的两份结果</h4>
    <p>线性层用一张权重矩阵乘输入向量。<b>Wg</b> 是 Gate 的权重，决定后面怎样调节每个特征。<b>Wu</b> 是 Up 的权重，提取要调节的内容。两张矩阵都来自冻结的语言模型。</p>
    <div class="sd-twins"><span>Gate 本流结果<b>Wg × u(L2)</b></span><span>Up 本流结果<b>Wu × u(L2)</b></span></div>
    <h4>③ 把 L1 和 S2 的信息变成能相加的向量</h4>
    <p>每条路径先用权重矩阵 <b>A</b> 压缩输入。再用两张不同的矩阵把同一份压缩结果展开，<b>Bg</b> 给 Gate，<b>Bu</b> 给 Up。展开后的长度与 L2 对应分支相同。</p>
    <table>
      <thead><tr><th>来源</th><th>理解流 L1</th><th>发声流 S2</th></tr></thead>
      <tbody>
        <tr><th>压缩一次</th><td>A × u(L1)<b>得到 128 维</b></td><td>A × u(S2)<b>得到 64 维</b></td></tr>
        <tr><th>给 Gate</th><td>Bg × 这 128 维<b>得到 L1 补充量</b></td><td>Bg × 这 64 维<b>得到 S2 补充量</b></td></tr>
        <tr><th>给 Up</th><td>Bu × 这 128 维<b>得到 L1 补充量</b></td><td>Bu × 这 64 维<b>得到 S2 补充量</b></td></tr>
      </tbody>
    </table>
    <p class="sd-note">左右两列分别训练各自的 A、Bg 和 Bu。只有同一列的 Gate 和 Up 共用一次压缩结果。</p>
    <h4>④ 每个分支各加三项</h4>
    <p>把 Gate 最终结果记作 <b>g</b>，Up 最终结果记作 <b>v</b>。只把同一分支、同一位置的数相加。下面取一个位置，数字仅用于演示。</p>
    <table>
      <thead><tr><th>分支</th><th>L2 本流</th><th>L1 补充</th><th>S2 补充</th><th>合计</th></tr></thead>
      <tbody><tr><th>Gate</th><td>0.6</td><td>+0.3</td><td>+0.1</td><td><b>g = 1</b></td></tr>
      <tr><th>Up</th><td>2.4</td><td>−0.6</td><td>+0.2</td><td><b>v = 2</b></td></tr></tbody>
    </table>
    <div class="sd-next">第 9 步才把两支合起来。先用激活函数 SiLU 把 Gate 的 1 变成约 0.731，再乘 Up 的 2，得到约 <b>1.462</b>。</div>
  </div>`;
}
function projectionDetail({op}) {
  if(op==='qkv') return `<div class="sd-gate"><h4>以 S1 向 L1 提供声音信息为例</h4>
    <p>S1 用一层线性映射把 1536 维压到 64 维。三个分支共用这 64 个数，再用各自的线性层把它们展开到对应的长度。</p>
    <table><thead><tr><th>L1 自身投影</th><th>加上 S1 的补充量</th><th>得到</th></tr></thead>
    <tbody>${['Q','K','V'].map(t=>`<tr><td>L1 → ${t} 线性层</td><td>64 维 → ${t} 补充层</td><td>${t}</td></tr>`).join('')}</tbody></table>
    <p>线性注意力层还会算输出门、记忆衰减门和写入门。后两个门直接读取对方的线性投影。</p></div>`;
  if(op==='attn') return `<div class="sd-gate"><h4>同一层的四路使用同一种注意力</h4>
    <table><thead><tr><th>全注意力 · Full Attention</th><th>线性注意力 · Linear Attention</th></tr></thead>
    <tbody><tr><td>保留过去和当前的 K、V</td><td>先用卷积融合最近几步的 Q、K、V</td></tr>
    <tr><td>用 Q 给每个 K 打分，转成相加为 1 的权重</td><td>按衰减门保留旧记忆，用 K、V 和写入门更新记忆矩阵</td></tr>
    <tr><td>按权重加总对应的 V</td><td>用 Q 读取矩阵，再由输出门调节结果</td></tr></tbody></table>
    <p>两列各自得到本流的注意力结果，继续进入输出线性层。四条流不交换缓存。</p></div>`;
  if(op==='out'||op==='down') return `<div class="sd-gate"><h4>L2 的三项分别从哪里来？</h4>
    <table><tbody><tr><th>L2 自身</th><td>本流结果 → 线性层 → 5120 维</td></tr>
    <tr><th>来自 L1</th><td>先压到 128 维，再展开到 5120 维</td></tr>
    <tr><th>来自 S2</th><td>先压到 64 维，再展开到 5120 维</td></tr></tbody></table></div>`;
  if(op==='wave'||op==='feed'||op==='heads') return `<div class="sd-gate"><h4>同一个音码有两个用途</h4>
    <div class="sd-twins"><span>给下一次计算<b>当前音码 + 位置编号</b>分别查表后相加，送回 S2</span><span>给扬声器<b>集齐 5 个音码</b>语音解码器 → 波形 → 播放</span></div>
    <p>静音时由「发声概率」门控判定，对外返回空列表，内部直接固定查表回填「静默控制符 1」（而非由 Linear 控制动态挑选）。Linear 控制是并列的控制/停止打分头。</p></div>`;
  return '';
}
export function duoDetail({pair,grad,output,operation}) {
  if (operation?.op==='up') return gateUpDetail();
  if (operation) {
    const {shortTitle,inputShape,outputShape,formula}=operation;
    return `<div class="math-viz-card">
      <div class="mv-title">${shortTitle} · 输入与输出</div>
      <div class="duo-math"><span>${inputShape}</span><b>↓</b><code>${formula}</code><b>↓</b><span>${outputShape}</span></div>
      ${projectionDetail(operation)}

    </div>`;
  }
  const rows=pair!=null ? [
    ['特征来源',names[pair]+'双向交换，保留各自的历史'],
    ['压缩输入','将来源特征压缩到 '+[64,128,64][pair]+' 维'],
    ['展开结果','映射到目标分支的维度，逐项相加'],
    ['注入位置',pair===1?'注意力输出与前馈层':'注意力投影、记忆更新与前馈层'],
    ['训练',grad?'梯度穿过冻结层，更新连接矩阵':'展开矩阵从全零开始训练']
  ] : output ? [
    ['直接输入','L2 的 5120 维与 S2 的 1536 维拼接'],
    ['发声概率','第 0 位计算，≥ 0.55 开启，低于 0.35 关闭（决定有声/静音）'],
    ['语音码','发声时前两位选语义码，后三位选声学码'],
    ['Linear 控制','并列的控制/停止打分头，默认静音回填不依赖它挑词'],
    ['反馈','有声回填上一音码与位置，静音固定查表回填控制符 1']
  ] : [
    ['位置','0','1','2','3','4'],
    ['S1','音频帧','默认','默认','默认','默认'],
    ['L1','默认','默认','默认','默认','默认'],
    ['L2','默认','默认','默认','默认','默认'],
    ['S2','上轮末码','码 0','码 1','码 2','码 3'],
    ['输出','码 0','码 1','码 2','码 3','码 4']
  ];
  return `<div class="math-viz-card">
    <div class="mv-title">${pair!=null?['S1 ↔ L1','L1 ↔ L2','L2 ↔ S2'][pair]:output?'发声判断与音码反馈':'120 ms 内的五次输入 · 连续发声、无文本示例'}</div>
    <table style="width:100%;font-size:13px;border-collapse:collapse;text-align:center"><tbody>
    ${rows.map(([head,...cells],i)=>`<tr style="background:${cells.length===5&&lanes[i-1]?lanes[i-1][5]:i%2?'white':'#f1f5f9'}">
    <th style="padding:7px 3px;white-space:nowrap">${head}</th>${cells.map(t=>`<td style="padding:6px 2px">${t}</td>`).join('')}</tr>`).join('')}
    </tbody></table></div>`;
}
