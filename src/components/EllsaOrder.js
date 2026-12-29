import {esc} from './escape.js';
import {ellsaTrace} from '../models/frontier/ellsaSteps.js';
const {words,actions,stages}=ellsaTrace;
export function ellsaOrder(step){
  const {phase,index}=step;
  const starts=[0,1,2,2+words.length];
  const rows=[['5 个向量'],['桌面画面'],words,actions];
  return '<section class="el-order"><strong>同一个 1 秒块 · 从上到下读</strong>'+
    rows.map((row,i)=>{
      const label=['语音专家','动作专家','语音专家','动作专家'][i];
      return '<div class="el-segment '+(phase===i?'el-current':'')+'"><b>'+(i+1)+'　'+stages[i]+'<small>'+label+'</small></b><div>'+
      row.map((val,j)=>{
        const current=phase===i&&j===index;
        const future=phase<i||(phase===i&&j>index);
        const text=future&&i>1?'·':esc(String(val));
        return phase===undefined?'<span>'+text+'</span>':'<button data-goto-step="'+(starts[i]+j)+'" aria-label="'+stages[i]+' 第 '+(j+1)+' 项" '+(current?'aria-current="step"':'')+'>'+text+'</button>';
      }).join('')+'</div></div>';
    }).join('')+
    '<p>'+(phase===4?'已到动作结束符，解码为控制量。':'左列处理语音和文本，右列处理画面和动作。先生成文本，再生成动作。')+' 1 秒是数据窗口，进度按顺序展示，不代表各步耗时。字符切分与 17 个编号为教学示例。</p></section>';
}
export function ellsaStep({phase,index,input,output}){
  const prefix=['历史块','本块语音','本块画面','回复文本','整段动作'].slice(0,phase+1);
  if(phase===2&&index)prefix.push('前 '+index+' 个文本词元');
  if(phase===3&&index)prefix.push('前 '+index+' 个动作编号');
  const op=phase===4?'展开编号 → 还原系数 → 逆变换':(phase%2?'动作专家':'语音专家')+' · 每层用当前查询读取已出现位置的键和值'+(phase>1?' → 线性输出层预测下一项':' → 保存供后续位置读取');
  return '<div class="math-viz-card"><div class="mv-title">本次计算</div><div class="output-path"><div>已有上下文　'+prefix.join('、')+'</div><div>本步输入　'+esc(input)+'</div><div>'+op+'</div><div>本步结果　'+esc(output)+'</div></div><p>论文默认每块生成 8 个文本词元，无需回复时用一个 &lt;silence&gt; 代替。动作编号数量随轨迹变化。</p></div>';
}
