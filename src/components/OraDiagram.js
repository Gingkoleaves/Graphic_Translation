import { esc } from './escape.js';

export function oraDetail({id,input,operations,output,example}) {
  const parallel=id.endsWith('Gate');
  const rows=parallel ? [input,output] : [input,...operations,output];
  return `<div class="math-viz-card ora-math">
    <div class="mv-title">输入如何变成输出</div>
    <div class="output-path">${rows.map((v,i)=>
      `<div><b>${i===0?'输入':i===rows.length-1?'输出':'运算 '+i}</b> ${esc(v)}</div>${parallel && !i ? '<div class="ora-fork">'+operations.map(op=>'<span>'+esc(op)+'</span>').join('')+'</div>' : ''}`).join('')}</div>
    <p>${esc(example)}</p>
    ${id==='execute'?'<div class="ora-time"><b>第 1 行</b><b>第 2 行</b><b>第 3 行</b><b>第 4 行</b><b>第 5 行</b><span>167 ms</span><span>200 ms</span><span>233 ms</span><span>267 ms</span><span>300 ms</span></div>':''}</div>`;
}
const palettes = {
  camera:['#075985','#e0f2fe'],state:['#9a3412','#fff7ed'],sequence:['#3730a3','#eef2ff'],
  rec:['#1d4ed8','#eff6ff'],full:['#6d28d9','#f5f3ff'],action:['#047857','#ecfdf5'],loss:['#be123c','#fff1f2']
};
export function oraDiagram({step,selectedNodeId,showBackprop}) {
  const training = step.mathSpec?.id?.startsWith('train');
  const active = id=>step.activeNodes?.includes(id);
  const text=(x,y,s,color='#334155',size=14,weight=650)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="${weight}" fill="${color}">${esc(s)}</text>`;
  const rect=(x,y,w,h,fill,stroke='none',sw=1.3)=>`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  let base='',edges='',nodes='';
  function title(y,s) {
    base+=rect(360,y,640,30,'#172554')+text(360,y+5,s,'white',15,700);
  }
  function node(id,x,y,w,label,tone,sub='') {
    const on=active(id),[ink,bg]=palettes[showBackprop&&on?'loss':tone];
    const selected=selectedNodeId===id;
    nodes+=`<g class="ora-node ${on?'op-active is-active':''}" data-node-id="${id}" role="button" tabindex="0" aria-label="${esc(label)}">
      <title>${esc(label+' '+sub)}</title>
      ${rect(x,y,w,sub?52:32,on?ink:bg,selected?'#ea580c':ink,selected?3:on?2:1.2)}
      ${text(x,y+(sub?-3:5),label,on?'white':ink,14,700)}
      ${sub?text(x,y+16,sub,on?'white':ink,12,500):''}
    </g>`;
  }
  function link(id,d,loop=false){
    const on=active(id);
    const back=showBackprop&&on;
    const color=back?'#be123c':on?'#4338ca':'#8594aa';
    edges+=`<path d="${d}" fill="none" stroke="${color}" stroke-width="${on?2.6:1.45}" stroke-linejoin="round" ${loop?'stroke-dasharray="5 3"':''} class="${on?'sd-live':''}" marker-${back?'start':'end'}="url(#oa-${color.slice(1)})"/>`;
  }
  const vertical=(id,x,y,z)=>link(id,`M${x} ${y} V${z}`);
  title(21,'01   处理当前观察   ·   两路输入在序列中汇合');
  const left=[
    ['patch','三张图 → 16 × 16 像素分块'],
    ['vit','LayerNorm → 16 头视觉注意力 → 加回'],
    ['vff','前馈层  1152 → 4304 → 1152  ·  加回'],
    ['merge','2 × 2 合并 → 4608 → 4096 维']
  ];
  left.forEach(([id,label],i)=>{
    const y=66+i*47;
    node(id,189,y,304,label,'camera');
    if(i)vertical(id,189,y-31,y-19);
  });
  link('vit','M37 160 H23 V113 H34',true);
  base+=text(190,245,'注意力和前馈层合计重复 27 层','#075985',12);
  node('pose',531,76,300,'双臂状态 · 每臂 10 维','state','归一化 → 256 档 → 三位数字文本');
  node('embed',531,155,300,'状态文本与指令 → 分词','state','例如 “064 128 192 …” 和 “拿起杯子”');
  node('embed',531,220,300,'Embedding 查表 · 每个词元 4096 维','state');
  vertical('embed',531,102,126);vertical('embed',531,181,201);
  link('stream','M318 223 V253 H285 V262');
  link('stream','M531 236 V253 H435 V262');
  node('stream',360,282,570,'图像向量 + 状态文本 + 指令   ·   结合已保留的历史','sequence');
  title(331,'02   32 层主干   ·   每组先走左列 3 层，再走右列 1 层，共 8 组');
  link('recNorm','M360 298 V306 H32 V400 H48');
  const rows=[
    ['Norm','RMSNorm · 保留原输入','RMSNorm · 保留原输入'],
    ['Q','Linear → 查询、键、值和各个门','Linear → 查询、键、值和输出门'],
    ['Read','线性注意力 · 更新固定大小的记忆','全注意力 · 查保留位置的键和值'],
    ['O','输出门 → Linear → 残差相加','输出门 → Linear → 残差相加'],
    ['Gate','RMSNorm','RMSNorm'],
    ['Gate','Gate','Gate'],
    ['Down','SiLU 激活 × Up → Down → 加回','SiLU 激活 × Up → Down → 加回']
  ];
  for(const [col,k,x] of [[1,'rec',190],[2,'full',530]]){
    const color=palettes[k][0];
    base+=text(x,371,col===1?'线性注意力层  × 3':'全注意力层  × 1',color,16,800);
    rows.forEach(([key,...words],i)=>{
      const id=k+key,y=400+i*47;
      if(i===5){
        for(const offset of [-71,71]){
          const mid=x+offset;
          node(id,mid,y,134,offset<0?'Linear · Gate':'Linear · Up',k);
          link(id,`M${x} ${y-31} V${y-24} H${mid} V${y-19}`);
          vertical(k+'Down',mid,y+16,y+28);
        }
      } else {
        node(id,x,y,278,words[col-1],k);
        if(i&&i!==6)vertical(id,x,y-31,y-19);
      }
    });
    link(k+'O',`M${x-139} 400 h-10 V541 h7`);
    link(k+'Down',`M${x} 563 H${x-149} V682 h7`);
  }
  link('fullNorm','M329 682 H360 V400 H388');
  link('recNorm','M669 682 H692 V715 H26 V400 H48',true);
  nodes+=rect(188,715,248,21,'#fff')+text(188,719,'未满 8 组时，进入下一组','#475569',12);
  link('head','M530 698 V732 H360 V741');
  node('head',360,760,524,'第 32 层后   ·   RMSNorm → Linear   4096 → 252175 个分数','sequence');
  link('think','M360 776 V789 H134 V800');
  vertical('codes',360,776,800);link('head','M360 789 H586 V800');
  node('think',134,829,198,'可选 · 生成推理文本','sequence','逐词回填，再预测动作');
  node('codes',360,829,216,'动作 · 逐个生成 5 个码','action','首码计入，后四码依次回填');
  node('head',586,829,196,'结束标记','sequence','结束本次任务');
  link('think','M35 829 H8 V282 H72',true);
  link('codes','M468 829 H479 V872 H710 V282 H648',true);
  if(training) {
    title(894,'03   训练分阶段进行   ·   监督学习后再用仿真结果调整策略');
    node('encode',190,955,295,'冻结动作编码器 · 制作标签','camera','示范 5 × 20 → 5 个动作码');
    node('loss',530,955,295,'词表交叉熵','loss','预测分数与真实文本或动作码对比');
    link('loss','M338 955 H379');
    link('loss','M622 760 H715 V955 H681');
    node('reward',360,1035,550,'仿真强化学习 · 任务最终成败同时影响推理和动作','loss','冻结视觉编码器，调整语言策略');
    link('reward','M530 981 V1006');
  } else {
    title(896,'03   动作分支   ·   冻结的解码器联合读取五个码');
    vertical('unpack',360,855,880);vertical('unpack',360,911,924);
    const decode=[
      ['unpack','每个码拆成 4 个数 → Linear  4 → 512 → 加位置向量'],
      ['queries','5 个时间查询 + 5 个码向量 → 10 行 × 512 列'],
      ['decode','LayerNorm → 8 头自注意力 → 输出投影 → 残差相加'],
      ['decodeFF','LayerNorm → Linear  512 → 2048 → GELU → Linear  2048 → 512 → 加回'],
      ['motion','4 层后取前 5 行 → LayerNorm → Linear  512 → 20 → 恢复物理尺度'],
      ['execute','5 步 × 20 维双臂目标   ·   约每 33.3 毫秒执行一行']
    ];
    decode.forEach(([id,label],i)=>{
      const y=943+47*i;
      node(id,360,y,580,label,'action');
      if(i)vertical(id,360,y-31,y-19);
    });
    link('decode','M650 1084 H692 V1037 H653',true);
    nodes+=rect(691,1060,42,20,'white')+text(691,1065,'× 4','#047857',13);
  }
  nodes+=rect(587,872,220,19,'white')+text(587,876,'未满 5 码，回填后再过主干','#047857',12);
  const markers=['8594aa','4338ca','be123c'].map(c=>`<marker id="oa-${c}" refX="7" refY="4" viewBox="0 0 8 8" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L8 4L0 8Z" fill="#${c}"/></marker>`).join('');
  return `<div class="diagram-shell ora-chart"><svg class="transformer-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 ${training?1080:1210}" aria-label="Ora 从相机输入到双臂动作的逐层计算"><defs>${markers}</defs>${base}${edges}${nodes}</svg></div>`;
}
