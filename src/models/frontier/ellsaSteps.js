// Paper §3.1 and Appendix A.1. The visible labels are a teaching trace, not a measured run.
const words=['好','的','，','换','拿','香','蕉','。'];
const actions=[138,128,124,256,133,140,124,257,123,136,257,256,126,257,128,130,127];
const stages=['语音输入','图像输入','文本生成','动作生成'];
const steps=[];
function add(phase,shortTitle,title,plainExplain,input,output,index=0){
  const speech=phase===0||phase===2;
  const expert=speech?'sp':'ac', p=speech?'s':'a';
  const end=phase===4;
  const activeNodes=['qkv','attn','n1','ffn','n2'].map(key=>'el-'+expert+'-'+key);
  const activeEdges=['qkv-a','qkv-prong','a-n1','res1','n1-ffn','ffn-n2','res2'].map(key=>'e-el-'+p+key);
  activeEdges.push('e-el-kv-'+(speech?'left':'right'));
  if(phase<2){
    activeNodes.push(speech?'el-aud-in':'el-vis-in');
    activeEdges.push('e-el-'+p+'in');
  }else{
    activeNodes.push('el-'+expert+'-head');
    activeEdges.push('e-el-'+p+'n2-head');
    if(index>0)activeEdges.push(speech?'el-repeat-text':'el-repeat-action');
    if(phase===3&&index===0)activeEdges.push('e-el-txt-to-kv');
  }
  const badge=end?'动作解码':(speech?'左列 · 语音专家':'右列 · 动作专家');
  steps.push({step:steps.length+1,phase,index,shortTitle,title,plainExplain,badge,
    activeNodes:end?['el-fast-dec']:activeNodes,activeEdges:end?['e-el-ahead-dec']:activeEdges,
    activeTensorLabel:input+' → '+output,completedNodes:[],completedEdges:[],
    mathSpec:{kind:'ellsa-step',input,output,phase,index}});
}
add(0,'① 语音','听到用户说“换香蕉”','一秒音频编码成 25 个向量。每 5 个拼成一组，经线性层得到 5 个语音向量，排在这一块最前面。每层注意力保存这些位置的键和值，供后面的位置读取。','<bos> 语音 <eos>','5 个语音向量');
add(1,'② 画面','把桌面画面接到语音之后','图像编码器把画面变成视觉词元。动作专家处理这些位置时能读到前面的语音。这里还没有预测动作。语音和图像都是已知输入，顺序表示注意力能看到哪些位置，不要求采集设备依次启动。','<boi> 画面 <eoi>','视觉词元');
words.forEach((word,i)=>add(2,'③ 文本 '+(i+1)+'/8','语音专家生成第 '+(i+1)+' 个文本词元「'+word+'」',
  (i===0?'文本开始符 <bot> 接在图像之后。语音专家根据前面的语音和画面预测第一个词元。': '上一轮生成的「'+words[i-1]+'」转成向量，经过语音专家各层。每层把这个位置的键和值加入历史，输出层预测下一个词元。')+
  (i===7?'文本段到此结束。接下来是动作段，动作专家可以读取完整回复。':'此时动作段还未开始。')+' 语音合成器利用文本表示生成声音，声音不占主序列的位置。',
  i?words[i-1]:'<bot>',word,i));
actions.forEach((id,i)=>add(3,'④ 动作 '+(i+1)+'/'+actions.length,'动作专家生成第 '+(i+1)+' 个 FAST 编号 '+id,
  (i===0?'文本结束符 <eot> 之后进入动作段 <boa>。此时动作专家可以读取本块的语音、画面和刚生成的全部文本。它无需等待声音播放结束。':'把上一个编号 '+actions[i-1]+' 转成向量，送入动作专家。注意力能读取之前的语音、画面、文本和已经生成的动作编号。')+
  ' 线性输出层给词表中的各项打分，再选出一个编号。一个编号可表示一个或多个压缩系数。'+(i===actions.length-1?'本例动作段随后以 <eoa> 结束。':'本轮没有生成新的文本。'),
  i?String(actions[i-1]):'<boa>',String(id),i));
add(4,'还原动作','动作段结束，FAST 还原控制序列','动作段收齐后，按词表拆开编号、恢复变化系数，再逆变换成连续控制量。这里复用下方 FAST 例子的默认参数。播音和执行可以重叠，论文没有指定二者必须同时启动。下一块从新的语音输入开始。','<eoa> 前的 17 个编号','4 行 × 7 个控制量');
export const ellsaSteps=steps;
export const ellsaTrace={words,actions,stages};
