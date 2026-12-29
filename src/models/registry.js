// Extensible model registry — Foundational Architectures, SOTA VLM/RUA Embodied Policies, and Frontier 2026 Models.

export const MODEL_GROUPS = [
  {
    id: 'embodied',
    title: '前沿具身策略与世界模型 · Embodied VLA / RUA / WAM',
    subtitle: '精选 4 条代表路线：智能体代码控制 (Native-RUA)、知识隔离流匹配 (π₀.₅)、快慢双系统人形策略 (GR00T N1.5)、跳过推理想象的世界动作模型 (Fast-WAM)',
  },
  {
    id: 'foundational',
    title: '基础架构演进 · Foundational Models',
    subtitle: '从全连接矩阵乘法、局部卷积、循环接力、残差跳连到现代自注意力',
  },
  {
    id: 'frontier',
    title: '多模态前沿扩展 · Frontier Omni & Full-Duplex',
    subtitle: '统一单流全模态动作 (Ora)、全双工四流语音桥接 (Skydive Duo) 与全双工听看说做一体机 (ELLSA)',
  },
];

export const MODEL_REGISTRY = [
  // ---- Group 1: SOTA Embodied VLM / VLA / RUA ----
  {
    id: 'native-rua',
    group: 'embodied',
    name: 'Native-RUA',
    shortName: 'Native-RUA',
    subtitle: 'Robot-Use Agent · 智能体代码控制 (2025/2026)',
    category: 'RUA 路线 · 3D 几何解耦 + 事件闭环重规划',
    status: 'ready',
    badge: 'RUA · 可交互',
    summary:
      '把机器人当工具而非黑盒：VLM 只输出 2D 指点与物体相对 Python 子目标代码，靠标定相机多视角三角化精确升维 3D，遇到滑脱/碰撞立即中断并刷新记忆重规划。',
  },
  {
    id: 'pi05',
    group: 'embodied',
    name: 'π₀.₅ (Pi-0.5)',
    shortName: 'π₀.₅',
    subtitle: 'Physical Intelligence · VLA + Flow Matching (2025)',
    category: 'VLA 标杆 · 知识隔离 + 50Hz 连续流匹配',
    status: 'ready',
    badge: 'VLA · 可交互',
    summary:
      'PaliGemma (3B) 先自回归拆解高层子任务，再由 300M Action Expert 流匹配生成 50Hz 连续动作块；首创 Stop-Gradient 知识隔离，防动作梯度毁掉 VLM 语义。',
  },
  {
    id: 'groot-n15',
    group: 'embodied',
    name: 'GR00T N1.5',
    shortName: 'GR00T N1.5',
    subtitle: 'NVIDIA Isaac · 双系统人形 VLA (2025)',
    category: '双系统 · 冻结 Eagle VLM (10Hz) + DiT (120Hz)',
    status: 'ready',
    badge: '双系统 · 可交互',
    summary:
      'System 2 冻结 Eagle 2.5 VLM 慢思考理解场景，System 1 用 Diffusion Transformer 直线流匹配高速输出动作块，通过跨本体 MLP 适配头通吃人形与机械臂。',
  },
  {
    id: 'fast-wam',
    group: 'embodied',
    name: 'Fast-WAM (世界动作模型)',
    shortName: 'Fast-WAM',
    subtitle: 'Tsinghua IIIS / Galaxea · arXiv:2603.16666 (2026)',
    category: 'WAM · 双塔逐层注意力与缓存',
    status: 'ready',
    badge: 'WAM · 可交互',
    summary:
      '动作塔每层都读取同层的当前帧特征。拖动进度条，看图像和动作怎样分配注意力权重，以及训练时如何屏蔽未来帧。',
  },

  // ---- Group 2: Foundational ----
  {
    id: 'mlp',
    group: 'foundational',
    name: 'MLP (多层感知机)',
    shortName: 'MLP',
    subtitle: 'Multilayer Perceptron · 全连接神经网络',
    category: '基础起点 · 矩阵乘 + 非线性激活',
    status: 'ready',
    badge: '可交互',
    summary:
      '一切深度学习的起点：通过多层「线性变换 X·W + b」与「非线性激活 ReLU」堆叠，把原始特征一步步映射到分类结果。',
  },
  {
    id: 'cnn',
    group: 'foundational',
    name: 'CNN (卷积神经网络)',
    shortName: 'CNN',
    subtitle: 'LeNet / ConvNet · 局部感知与权值共享',
    category: '视觉基石 · 滑窗卷积 + 池化',
    status: 'ready',
    badge: '可交互',
    summary:
      '用共享的 3×3 卷积核在图像上滑动提取边缘与纹理，再用池化逐步压缩空间尺寸，是计算机视觉最核心的架构。',
  },
  {
    id: 'rnn',
    group: 'foundational',
    name: 'RNN (循环神经网络)',
    shortName: 'RNN',
    subtitle: 'Recurrent Neural Network · 隐状态接力',
    category: '序列先驱 · 共享权重按时间展开',
    status: 'ready',
    badge: '可交互',
    summary:
      '逐词读入序列并维护不断更新的“记忆向量 h_t”，所有时间步共享同一套权重；理解它的串行与梯度消失，就懂为何需要 Transformer。',
  },
  {
    id: 'resnet',
    group: 'foundational',
    name: 'ResNet (残差网络)',
    shortName: 'ResNet',
    subtitle: 'Deep Residual Learning (2015)',
    category: '深层突破 · 跳连高速路 F(x) + x',
    status: 'ready',
    badge: '可交互',
    summary:
      '引入跨层捷径 Skip Connection，让网络只需学习“残差增量 F(x)”，为反向传播打通无损梯度高速路，彻底突破深层退化瓶颈。',
  },
  {
    id: 'transformer',
    group: 'foundational',
    name: 'Transformer',
    shortName: 'Transformer',
    subtitle: 'Attention Is All You Need (2017)',
    category: '序列到序列 · 现代大模型基石',
    status: 'ready',
    badge: '可交互',
    summary:
      '彻底抛弃循环网络，仅靠「自注意力机制」让句子里任意两个词直接对话，实现并行训练与自回归生成。',
  },

  // ---- Group 3: Frontier Omni & Speech ----
  {
    id: 'ora',
    group: 'frontier',
    name: 'Ora (ROMA · 全模态动作)',
    shortName: 'Ora',
    subtitle: 'Amazon FAR / BAIR / CMU (2026) · Qwen3.5-9B',
    category: '单流 VLA · FSQ 离散码 + Gated DeltaNet',
    status: 'ready',
    badge: '前沿 · 可交互',
    summary:
      '追踪三路图像、双臂状态和指令怎样进入同一序列。逐层对照两种注意力，再看五个动作码怎样还原为连续控制目标。',
  },
  {
    id: 'skydive-duo',
    group: 'frontier',
    name: 'Skydive Duo (全双工语音)',
    shortName: 'Skydive Duo',
    subtitle: 'arXiv:2612.27098 (2026) · Bridge, Don\'t Swallow',
    category: '全双工 · 四流逐层交互',
    status: 'ready',
    badge: '前沿 · 可交互',
    summary:
      '模型说话时也能听见用户插话。沿四列看独立历史，点击双向箭头查看同一层怎样交换特征。',
  },
  {
    id: 'ellsa',
    group: 'frontier',
    name: 'ELLSA (全双工听看说做)',
    shortName: 'ELLSA',
    subtitle: 'Tsinghua EE / ByteDance · ICLR 2026 (arXiv:2510.16756)',
    category: '全双工具身 · SA-MoE 零参数共享 KV + 1 秒时间块',
    status: 'ready',
    badge: '前沿 · 可交互',
    summary:
      '每个一秒块依次输入语音和图像，再生成文本与动作。拖动进度条，逐项查看两位专家如何接续计算。',
  },
];
