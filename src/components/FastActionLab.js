// Orthonormal DCT-II over four time steps. The tiny merge vocabulary is illustrative.
let scale=10, last=8, axis=5;
const fmt=x=>(Math.abs(x)<0.0005?0:x).toFixed(3);
const basis=Array.from({length:4},(_,k)=>Array.from({length:4},(_,t)=>
  k===0 ? .5 : Math.cos(Math.PI*(t+.5)*k/4)/Math.sqrt(2)));
function transform(rows,inverse=false){
  return rows.map((row,i)=>row.map((_,j)=>rows.reduce((s,r,t)=>
    s+r[j]*(inverse?basis[t][i]:basis[i][t]),0)));
}
const round=x=>Math.abs(x-Math.floor(x)-.5)<1e-10 ? 2*Math.round(x/2) : Math.round(x);
function merge(ids,pair,next){
  const out=[];
  for(let i=0;i<ids.length;i++){
    if(ids[i]===pair&&ids[i+1]===pair){out.push(next);i++}
    else out.push(ids[i]);
  }
  return out;
}
export function fastExample(s,end){
  const raw=[2,4,6,end].map((x,i)=>[x,0,-2,0,0,i<2?0:4,[8,8,6,4][i]]);
  const norm=raw.map(row=>row.map((v,j)=>j===6?v/4-1:v/(j<3?10:8)));
  const coeff=transform(norm);
  const ints=coeff.flat().map(x=>round(x*s));
  const ids=merge(merge(ints.map(x=>x+128),128,256),256,257);
  const unpack=ids.flatMap(x=>x===257?[0,0,0,0]:x===256?[0,0]:[x-128]);
  const recovered=coeff.map((_,i)=>unpack.slice(i*7,i*7+7).map(x=>x/s));
  const output=transform(recovered,true).map(row=>row.map((v,j)=>j===6?(v+1)*4:v*(j<3?10:8)));
  return {raw,norm,coeff,ints,ids,unpack,recovered,output};
}
const pills=xs=>'<div class="ft-pills">'+xs.map(x=>'<code>'+x+'</code>').join('')+'</div>';
function table(headers,rows){
  const cells=(tag,row)=>row.map(x=>'<'+tag+'>'+x+'</'+tag+'>').join('');
  return '<table><thead><tr>'+cells('th',headers)+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+cells('td',row)+'</tr>').join('')+'</tbody></table>';
}
const names=['移 X','移 Y','移 Z','绕 X','绕 Y','绕 Z','开度'];
const unit=j=>j>=3&&j<=5?'°':' mm';
const waveNames=['常量','慢变化','较快变化','最快变化'];
function graph(row){
  const pts=row.map((v,i)=>[14+52*i,40-48*v]);
  return '<svg viewBox="0 0 184 80" width="184" aria-hidden="true"><path stroke="#bccae1" d="M4 40H180"/><polyline fill="none" stroke="#5640c3" stroke-width="2.5" points="'+pts.map(p=>p.join(',')).join(' ')+'"/>'+pts.map(([x,y])=>'<circle r="4" cx="'+x+'" cy="'+y+'" fill="#5640c3"/>').join('')+'</svg>';
}
function matrix(rows,title,labels){
  return '<div class="ft-scroll">'+table([title,...names],rows.map((r,i)=>[labels?waveNames[i]:i+1,...r.map((v,j)=>j===axis?'<strong>'+v+'</strong>':v)]))+'</div>';
}
function explain({norm,raw,coeff}){
  const col=norm.map(r=>r[axis]), weights=coeff.map(r=>r[axis]);
  const products=basis.map((b,k)=>b.map((v,t)=>v*weights[k]));
  const expression=basis[1].map((v,i)=>'('+fmt(v)+') × '+col[i]).join(' + ');
  return '<p><b>先只看一列</b>　当前选择「'+names[axis]+'」。四个时刻的控制值依次是 '+raw.map(r=>r[axis]+unit(axis)).join('、')+'。归一化后为 ['+col.join(', ')+']。下面每次都处理这四个时间点，其他列先放在一边。</p>'+
    '<p><b>为什么每条波形有四个值？</b>　把四个时刻画成横轴。每条线在每个时刻各有一个高度，所以一条线有四个数。离散余弦变换（DCT）预先规定了这四条线。它们只由时刻数决定，换一段动作也不变。图中连线只是为了看清走势。</p>'+
    '<div class="ft-waves">'+basis.map((row,k)=>'<div><b>'+waveNames[k]+'</b>'+graph(row)+'<div>'+row.map(v=>'<span>'+fmt(v)+'</span>').join('')+'</div><small>第 1 步 → 第 4 步</small></div>').join('')+'</div>'+
    '<p>从左到右，第一条始终不变。第二条从正逐渐降到负，只穿过一次零线，因此叫慢变化。第三条穿过两次，第四条穿过三次。线的高度没有毫米或角度单位。</p>'+
    '<details><summary>这些固定数字从哪里来？</summary>给时刻从 0 到 3 编号，记作 t。给四条线也从 0 到 3 编号，记作 k。第一条固定为 1/√4 = 0.5。其余三条在时刻 t 的高度为 cos[π × (t + 0.5) × k / 4] / √2。比如第二条线的第一个点，k = 1，t = 0，得到 cos(π/8) / √2 ≈ 0.653。这样取值使每条线的四个高度平方和为 1，不同线对应高度相乘再相加为 0，因而可以单独算出每条线分到的权重。</details>'+
    '<p><b>系数就是一整条线要乘的数。</b> 每列都算四个系数。对转角列算出的数叫转角系数，对位移列算出的数叫位移系数。它们都描述整段变化。计算时把一条线的四个高度与这一列的四个数逐一相乘，再求和。</p>'+
    '<div class="ft-formula">「'+names[axis]+'」的慢变化系数 ≈ '+expression+' ≈ <b>'+fmt(weights[1])+'</b></div>'+
    '<p>正数保持线的朝向，负数把线沿零线上下翻转，零表示这条线没有贡献。下表每行把四个高度都乘以同一个系数。<b>沿每一列向下相加</b>就是这个时刻的还原值。这就是固定波形的加权和。</p>'+
    '<div class="ft-scroll">'+table(['波形','系数','第 1 步','第 2 步','第 3 步','第 4 步'],[...products.map((r,k)=>[waveNames[k],fmt(weights[k]),...r.map(fmt)]),['逐列相加','',...col.map((_,i)=>'<strong>'+fmt(products.reduce((s,r)=>s+r[i],0))+'</strong>')],['原始归一化值','',...col.map(fmt)]])+'</div>'+
    '<p>例如第 3 步，四条线的贡献相加约为 '+products.map(r=>'('+fmt(r[2])+')').join(' + ')+' = '+fmt(col[2])+'，恢复单位后是 '+raw[2][axis]+unit(axis)+'。表中显示三位小数，计算使用完整精度。现在还没有取整，四个原值都能找回来。</p>'+
    '<b>七列分别做同样的计算，汇成 4 × 7 的系数表。现在行代表波形，列仍代表控制量。</b>'+matrix(coeff.map(r=>r.map(fmt)),'波形',true);
}
function stages(){
  const data=fastExample(scale,last);
  const {raw,norm,coeff,ints,ids,unpack,recovered,output}=data;
  const rows=coeff.map((_,i)=>ints.slice(i*7,i*7+7));
  const i=7+axis;
  const error=Math.max(...output.map((r,t)=>Math.abs(r[axis]-raw[t][axis])));
  return [
    ['机械臂靠近杯子，边转动手腕边收拢夹爪','四行按时间排列。前三列是这一步相对上一步移动多少毫米，中间三列是分别绕三轴转多少度，最后一列是夹爪目标开度（毫米）。这是一组示范控制量，共 6 个位姿自由度和 1 个夹爪控制量。'+
      matrix(raw,'时刻')+'例如第 3 步，沿 X 轴移 6 毫米、沿 Z 轴下移 2 毫米、绕 Z 轴转 4°，夹爪目标开度为 6 毫米。第 4 步的 4° 表示再转 4°。'+
      '<p>为统一各列的数值范围，假设位移范围是 ±10 毫米，转角是 ±8°，开度是 0～8 毫米。位移除以 10，转角除以 8，开度除以 4 再减 1。FAST 论文用训练集各列的第 1 和第 99 百分位数确定上下界。</p>'+matrix(norm,'时刻')],
    ['用四条固定的线表示一列动作',explain(data)],
    ['把 28 个系数变成整数','每个系数乘 '+scale+' 再取最近整数，正好在两个整数之间时选偶数。以「'+names[axis]+'」慢变化项为例，'+fmt(coeff[1][axis])+' × '+scale+' ≈ '+fmt(coeff[1][axis]*scale)+'，得到 '+ints[i]+'。'+matrix(rows,'波形',true)+
      '从第一行开始，每行从左到右读完 7 个数再读下一行。高频的小系数容易被舍成零，精度损失发生在这里。'+pills(ints)],
    ['把连续整数合并成动作编号','字节对编码（BPE）通过统计训练数据学习哪些相邻符号经常一起出现，再将它们合并。为便于手算，示例规定每个整数先加 128，得到非负编号。'+pills(ints.map(n=>n+128))+
      '先把相邻的两个 128 合成 256，再把相邻的两个 256 合成 257。于是 257 代表连续四个零。右边没有配对的 128 仍代表一个零。'+pills(ids)+
      '28 个数变成 '+ids.length+' 个动作编号。绕 Z 轴的慢变化项是第 2 行第 6 列，取整后为 '+ints[12]+'，加 128 得 '+(ints[12]+128)+'。'+(ints[12]===0?'这里它可能继续与相邻的零合并。':'它不是零，因此保留这个编号。')+'真实偏移量和合并规则由所用词表决定。'],
    ['ELLSA 预测下一个编号','ELLSA 将 Emu3 词表最后 1024 个位置留给 FAST。下面用简化词表的局部编号演示，首尾符号标出动作段边界。'+
      pills(['&lt;boa&gt;',...ids,'&lt;eoa&gt;'])+'训练时，真实轨迹经前四步产生目标序列。给定动作开始符和 '+ids[0]+'，下一个目标是 '+ids[1]+'。交叉熵衡量模型给正确编号分配的概率，概率越高损失越小。推理时没有真实轨迹，模型把自己生成的编号送回下一步，直到动作段结束。'],
    ['展开编号，恢复系数','假设模型预测正确。依次将 257 拆成四个 128、256 拆成两个 128，所有数减 128。'+pills(unpack)+
      '每 7 个数排成一行，各项除以 '+scale+'，得到近似系数。'+matrix(recovered.map(r=>r.map(fmt)),'波形',true)+'这一步完整找回了取整后的整数，取整前的小数只能近似恢复。'],
    ['把每条线乘以新系数，再按时刻相加','把第 2 步表格中的系数换成上一步恢复的系数，逐列做加权和，这就是逆 DCT。恢复单位时，位移乘 10，转角乘 8，开度先加 1 再乘 4。'+matrix(output.map(r=>r.map(fmt)),'时刻')+
      '「'+names[axis]+'」原始值为 ['+raw.map(r=>r[axis]).join(', ')+']，还原值为 ['+output.map(r=>fmt(r[axis])).join(', ')+']，最大误差为 '+fmt(error)+unit(axis)+'。这里仅演示编码误差，未模拟模型预测错误或控制器限幅。']
  ];
}
function renderStages(view){
  const data=stages();
  return data.map(([title,content],i)=>view==='all'||view===String(i)?
    '<article><h4><span>0'+(i+1)+'</span>'+title+'</h4><div>'+content+'</div></article>':'').join('');
}
export function fastLab(view='all'){
  const full=view==='all';
  return '<section class="ft-lab '+(full?'card ft-full':'ft-mini')+'" data-ft-view="'+view+'">'+
    (full?'<h2>FAST 如何把连续动作变成一串编号？</h2><p>训练时按顺序读第 1～4 步，准备动作标签。推理时从第 5 步开始，模型预测编号，再由第 6～7 步恢复轨迹。一个编号可以覆盖多个系数，不能单独解释成“抓取”或某个角度。</p>':'')+
    '<p>教学算例 · 4 个时刻 × 7 个控制量，使用简化词表。调整末步位移观察整段变化，调整取整倍数比较精度。</p>'+
    '<div class="ft-controls"><label>逐项查看 <select data-ft="axis">'+names.map((n,i)=>'<option value="'+i+'" '+(axis===i?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>末步 X 位移 <output>'+last+' mm</output><input type="range" data-ft="last" min="-10" max="10" value="'+last+'"></label>'+
    '<label>取整前放大 <output>'+scale+' 倍</output><input type="range" data-ft="scale" min="1" max="30" value="'+scale+'"></label></div>'+
    '<div class="ft-grid">'+renderStages(view)+'</div>'+
    (full?'<p>依据 <a href="https://arxiv.org/pdf/2510.16756#page=6">ELLSA 动作专家</a> · <a href="https://arxiv.org/pdf/2501.09747#page=4">FAST 编码方法</a> · <a href="https://huggingface.co/physical-intelligence/fast/blob/main/processing_action_tokenizer.py">公开编码器实现</a></p>':'')+'</section>';
}
if(typeof document!=='undefined') document.addEventListener('input',({target})=>{
  if(!target.dataset.ft)return;
  if(target.dataset.ft==='axis')axis=Number(target.value);
  else if(target.dataset.ft==='last')last=Number(target.value);
  else scale=Number(target.value);
  document.querySelectorAll('.ft-lab').forEach(lab=>{
    for(const el of lab.querySelectorAll('[data-ft]')){
      if(el.dataset.ft==='axis'){el.value=axis;continue}
      const pos=el.dataset.ft==='last';
      el.value=pos?last:scale;
      el.previousElementSibling.textContent=el.value+(pos?' mm':' 倍');
    }
    lab.querySelector('.ft-grid').innerHTML=renderStages(lab.dataset.ftView);
  });
});
