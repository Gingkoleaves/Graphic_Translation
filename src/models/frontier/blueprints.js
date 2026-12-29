import { ora } from './ora.js';
import { duoOps } from './duoOps.js';
import { ellsaModel } from './ellsa.js';
// Complete interactive blueprints for frontier 2026 models:
//   1. Ora (ROMA: Real-Time Omni Action Model · Amazon FAR / UC Berkeley / CMU · Qwen3.5-9B)
//   2. Skydive Duo (arXiv:2612.27098 · Bridge, Don't Swallow · Full-Duplex Speech)
//   3. ELLSA (arXiv:2510.16756 · End-to-end Listen, Look, Speak and Act · SA-MoE)

export const FRONTIER_MODELS = {
  // =========================================================================
  // 1. Ora (ROMA · Real-Time Omni Action Model)
  // =========================================================================
  ora,

  'skydive-duo': {
    id: 'skydive-duo',
    name: 'Skydive Duo (全双工可微桥接)',
    shortName: 'Skydive Duo',
    subtitle: 'arXiv:2612.27098 (2026) · Bridge, Don\'t Swallow · XPeng/PKU/HKU',
    taskType: '全双工语音对话 · 27B 版本',
    dimGlossary: '每 120 ms 输入一帧，四条流同步推进 5 个位置',
    defaultOpenMath: true,
    overviewGuide: [
      '模型一边回答，怎样听见用户插话？',
      '每列是一条流。图中展开一个代表层，同图并列展示两种注意力，每层只执行其中一种。S1 和 S2 共用语音网络，L1 和 L2 共用冻结的语言模型。四列各自保存历史。横向双箭头表示每一层都能双向交换当前特征。左侧旁路把原输入加回结果。点算子或箭头看细节。',
      '例如模型正说“北京”，用户插话说“上海”。S1 接收新声音，L1 把理解传给 L2。L2 同时从 S2 得知自己刚说了什么。两路最终特征一起决定是否继续发声、接下来生成哪个音码。',
      '用两条对话音轨监督发声时机和语音码，可另加文本监督。四条流持续更新历史，即使模型暂时不出声。'
    ],
    io: {
      inShape:'16 kHz × 120 ms = 1920 个采样点',
      inChips:[{text:'用户声音',sub:'S1 首位置'},{text:'可选文本',sub:'L1 / L2'},{text:'上一音码或静默',sub:'S2'}],
      modelChip:'Skydive Duo', modelSub:'四流 × 64 层',
      outShape:'拼接 L2 和 S2 → 6656 维',
      outChips:[{text:'发声概率',sub:'每周期判断'},{text:'语音码 → 波形',sub:'5 个码解出 120 ms 声音',winner:true},{text:'独立历史',sub:'四路持续更新'}]
    },
    diagram: { duplex:true },
    modules: {
      'sd-audio-in': part('输入','120 ms 的用户声音','24 层音频编码器将 1920 个采样点编码成一帧，再映射给 S1。','每个周期只在第 0 位加入新音频帧。','1920','2048 → 1536','5 × 24 ms = 120 ms'),
      'sd-s1': part('听入','S1 · 接收声音','S1 首位置读取音频帧，后四个位置输入默认语音向量。','模型正在说话时，S1 仍能收到“上海”。','音频或默认向量','1536 维','S1 ↔ L1'),
      'sd-l1': part('理解','L1 · 理解用户','没有文本时，L1 输入学到的默认语言向量。当前声音通过 S1 在各层注入。','默认 tick 不会自动生成或回填思考文本。','文本或默认向量','5120 维','S1 ↔ L1 ↔ L2'),
      'sd-l2': part('回答','L2 · 更新回答','L2 与 L1 共用权重，历史分开保存。它同时读取 L1 和 S2 的特征。','L1 传入用户刚改口的城市，S2 提供刚说过的内容。','文本或默认向量','5120 维','L1 ↔ L2 ↔ S2'),
      'sd-s2': part('发声','S2 · 跟踪已发出的声音','上一音码的向量加上它在五个位置中的位置向量，作为下一次输入。','静音时用控制符 1 替代音码，S2 仍在计算。','上一音码或静默','1536 维','S2 ↔ L2'),
      'sd-cl-up': part('双向连接','S1 ↔ L1','将声音特征投影后加到语言层的计算中，语言信息也反向影响语音层。','两侧都在本层读取对方的信息。','1536 ↔ 5120','各自的投影增量','S1 压到 64 维 → 展开 → 加到 L1 查询向量',0),
      'sd-l1l2': part('双向连接','L1 ↔ L2','两路在注意力输出和前馈层中双向传递特征。两方向共用映射参数。','模型可在用户还没说完时调整回答，无需等待整句转写。','5120 维','5120 维','本流特征 + 对方经 128 维映射传来的补充量',1),
      'sd-cl-down': part('双向连接','L2 ↔ S2','L2 引导发声内容，S2 反馈声音上下文。两侧使用与 S1、L1 相同的连接权重。','这个连接贯穿 64 层，发声判断位于最终层之后。','5120 ↔ 1536','各自的投影增量','L2 压到 64 维 → 展开 → 加到 S2 查询向量',2),
      'sd-codec-out': part('联合输出','是否发声与音码预测','开源实现把 L2 和 S2 最终特征拼接，分别交给发声门控头（决定有声/静音）、语音码分类头（发声时选码）与并列的控制/停止打分头。','静音时由发声概率拍板，直接固定查表回填控制符 1，不靠控制头临时选符。','5120 + 1536','发声概率、音码、控制分数','发声概率决定开关；静音固定回填控制符 1','out')
    },
    inferenceSteps: duoOps(),
    trainingSteps: [
      focus(1,'双轨对齐','两条音轨对齐到同一条时间轴','一条提供用户声音，另一条提供目标发声时间和语音码。训练随机交换说话人角色。','sd-audio-in sd-s1 sd-s2','两条音轨共用时钟，每 120 ms 对齐五个位置'),
      focus(2,'联合监督','何时说，应该说什么？','发声概率用二分类损失监督。只在应发声的位置计算语音码损失，还可加入文本监督。','sd-l2 sd-s2 sd-codec-out','语音码损失 + 发声分类损失 + 可选文本损失','out'),
      {...focus(3,'反向传播','梯度怎样穿过冻结语言层？','语言模型原始权重保持不变，损失对输入特征的梯度仍能传到更早的连接和语音层。','sd-cl-up sd-l1l2 sd-cl-down','梯度回传',1),showBackprop:true}
    ],
    lossData: {
      eyebrow:'双轨对话训练 · 语音码、发声门控和可选文本',
      sampleDesc:'有声位置的音码预测示例（简化为四个候选）',
      customFormulaSteps:[
        {title:'语音码',formula:'L_codec = −ln P(code | L2, S2)'},
        {title:'是否发声',formula:'L_gate = BCE(g, y)'},
        {title:'可选文本监督',formula:'L = y · L_codec + λg L_gate + λtxt L_txt'}
      ],
      note:'y 为目标发声标签。静音时 y = 0，门控仍有监督。下方只计算有声位置的音码损失。',
      candidates: [
        { label: 'DuoCode #412', logit: 4.18, isTarget: true },
        { label: 'DuoCode #415', logit: 1.95 },
        { label: 'DuoCode #089', logit: 0.90 },
        { label: 'DuoCode #301', logit: 0.35 },
      ],
    },
  },

  ellsa: ellsaModel,
};

function part(badge,title,oneLiner,analogy,inputShape,outputShape,formula,pair) {
  return {badge,title,enTitle:'',role:'io',oneLiner,analogy,inputShape,outputShape,formula,
    mathSpec:{kind:'duo',pair:typeof pair==='number'?pair:null,output:pair==='out'}};
}
function focus(step,shortTitle,title,plainExplain,ids,activeTensorLabel,pair) {
  return {step,shortTitle,title,plainExplain,badge:shortTitle,activeNodes:ids.split(' '),activeTensorLabel,
    mathSpec:{kind:'duo',pair:typeof pair==='number'?pair:null,output:pair==='out',grad:pair===1 && ids.includes('sd-cl-up')}};
}
