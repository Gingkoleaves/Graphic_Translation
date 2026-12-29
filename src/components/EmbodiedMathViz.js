// Color-coded Sub-Module Math Visualizers for Embodied VLM / VLA / RUA Models
// Strictly uses the same 5-color legend as Transformer & Foundational Models:
//   Blue = Input/Activation | Amber = Trainable W | Pink = Bias b / Slope γ,β / Time Emb
//   Slate = Frozen / Fixed Geometry (Zero Grad!) | Emerald = Output

import { esc } from './escape.js';
import { renderColorLegend } from './ModuleMathViz.js';

function svgBox({ x, y, w, h, fill, stroke, textColor, label, sub = '', dash = '' }) {
  const cx = x + w / 2;
  const titleY = sub ? y + h * 0.42 : y + h * 0.54;
  return `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="1.4" ${dash ? `stroke-dasharray="${dash}"` : ''} />
      <text x="${cx}" y="${titleY}" text-anchor="middle" dominant-baseline="middle" font-size="10" font-weight="800" fill="${textColor}">${esc(label)}</text>
      ${sub ? `<text x="${cx}" y="${y + h * 0.76}" text-anchor="middle" dominant-baseline="middle" font-size="8.2" font-family="var(--font-mono)" fill="${textColor}" opacity="0.85">${esc(sub)}</text>` : ''}
    </g>
  `;
}

// 1. Native-RUA: Factorized 2D->3D Multi-View Geometric Triangulation (Zero Trainable Weights!) + Object-Relative Offset
function renderRuaTriangulationViz() {
  return `
    <div class="math-viz-card">
      <div class="mv-title">Native-RUA 3D 几何解耦解剖：VLM 2D 指点 + 标定几何三角化(无参) + 物体相对偏移</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 492 162" class="math-svg">
        <!-- Step A: 2D pointing from VLM -->
        ${svgBox({ x: 8, y: 14, w: 96, h: 48, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: '2D 像素指点', sub: '头/腕 (u_v, v_v)' })}
        <text x="115" y="42" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">+</text>

        <!-- Step B: Fixed Calibrated Camera Extrinsics/Intrinsics (Slate = Zero Trainable Params!) -->
        ${svgBox({ x: 126, y: 12, w: 124, h: 52, fill: '#F1F5F9', stroke: '#64748B', textColor: '#334155', label: '标定相机几何 (无参)', sub: 'p_k=(ΣP_v)⁻¹ΣP_v·o_v', dash: '4 2' })}
        <text x="262" y="42" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">→</text>

        <!-- Step C: Exact Metric 3D Anchor -->
        ${svgBox({ x: 274, y: 14, w: 82, h: 48, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: '3D 物体锚点', sub: 'p̂_k [x,y,z]' })}
        <text x="366" y="42" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">+</text>

        <!-- Step D: Relative Offset + Output -->
        ${svgBox({ x: 376, y: 14, w: 108, h: 48, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: '物体相对目标点', sub: 'p̂_k + Δp_{k,m}' })}

        <!-- Bottom visual intuition panel -->
        <g transform="translate(10, 78)">
          <rect x="0" y="0" width="472" height="74" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.1" />
          <!-- Two camera rays intersecting at 3D anchor -->
          <g transform="translate(16, 10)">
            <rect x="0" y="4" width="32" height="14" rx="3" fill="#DBEAFE" stroke="#2563EB" />
            <text x="16" y="13.5" text-anchor="middle" font-size="7" font-weight="700" fill="#1E40AF">头相机</text>
            <rect x="0" y="38" width="32" height="14" rx="3" fill="#DBEAFE" stroke="#2563EB" />
            <text x="16" y="47.5" text-anchor="middle" font-size="7" font-weight="700" fill="#1E40AF">腕相机</text>
            <line x1="32" y1="11" x2="94" y2="30" stroke="#2563EB" stroke-width="1.5" stroke-dasharray="3 2" />
            <line x1="32" y1="45" x2="94" y2="30" stroke="#2563EB" stroke-width="1.5" stroke-dasharray="3 2" />
            <circle cx="94" cy="30" r="5" fill="#059669" stroke="#FFFFFF" stroke-width="1.5" />
            <text x="94" y="48" text-anchor="middle" font-size="7.8" font-weight="800" fill="#065F46">精确 3D p̂_k</text>
          </g>
          <text x="142" y="21" font-size="9.8" font-weight="800" fill="#1E293B">为什么 Native-RUA 不让神经网络硬猜 3D 坐标？</text>
          <text x="142" y="38" font-size="9" fill="#475569">• 端到端回归绝对坐标极易因相机挪动而失效；标定三角化零参数、毫米级精确！</text>
          <text x="142" y="54" font-size="9" fill="#475569">• VLM 只输出相对物体的增量代码 Δp（如悬停+5cm、夹紧），天然具备平移等变性！</text>
        </g>
      </svg>
    </div>
  `;
}

// 2. Native-RUA: Event-Bounded Closed-Loop Execution & Code Subgoal
function renderRuaCodeLoopViz() {
  return `
    <div class="math-viz-card">
      <div class="mv-title">Native-RUA 智能体闭环解剖：VLM 生成 Python 子目标代码 → 物理接触事件边界校验</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 492 142" class="math-svg">
        ${svgBox({ x: 8, y: 14, w: 112, h: 48, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: 'VLM 策略权重 W_vlm', sub: 'SFT + 在线 RL 更新' })}
        <text x="131" y="42" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">→</text>

        <!-- Generated Python subgoal block -->
        <g transform="translate(142, 10)">
          <rect x="0" y="0" width="180" height="58" rx="7" fill="#0F172A" />
          <text x="10" y="17" font-size="8.5" font-family="var(--font-mono)" fill="#93C5FD">hover(p_mug + [0, 0, 0.08])</text>
          <text x="10" y="33" font-size="8.5" font-family="var(--font-mono)" fill="#6EE7B7">grasp(p_mug, stop_on="contact")</text>
          <text x="10" y="49" font-size="8.5" font-family="var(--font-mono)" fill="#FCD34D">lift(dz=0.12, guard="slip")</text>
        </g>

        <text x="333" y="42" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">→</text>
        ${svgBox({ x: 344, y: 14, w: 138, h: 48, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: '事件边界低层控制器', sub: '力控/碰撞/滑脱实时监控' })}

        <!-- Event receipt bar -->
        <g transform="translate(8, 80)">
          <rect x="0" y="0" width="474" height="50" rx="8" fill="#FFF1F2" stroke="#FDA4AF" stroke-width="1.2" />
          <text x="14" y="20" font-size="9.5" font-weight="800" fill="#9F1239">⚡ 状态版本记忆 (State-Versioned Memory) &amp; 异常自愈机制：</text>
          <text x="14" y="38" font-size="8.8" fill="#475569">一旦检测到滑脱或碰撞 → 立即中止当前原语 → 标记旧 3D 锚点失效 → 重新拍图并回传回执给 VLM 动态重规划！</text>
        </g>
      </svg>
    </div>
  `;
}

// 3. pi0.5: Knowledge Insulation (Stop-Gradient KV Bridge between PaliGemma 3B & Action Expert 300M)
function renderPi05StopGradViz() {
  return `
    <div class="math-viz-card">
      <div class="mv-title">π₀.₅ 核心解剖：Knowledge Insulation（Stop-Gradient 防火墙隔离 VLM 与 Action Expert）</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 512 160" class="math-svg">
        <!-- Left: PaliGemma VLM (3B) -->
        ${svgBox({ x: 8, y: 14, w: 132, h: 58, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: 'PaliGemma VLM (3B)', sub: 'W_vlm 只收文本+FAST CE' })}

        <!-- Forward KV arrow -->
        <path d="M 140 36 L 198 36" stroke="#2563EB" stroke-width="2" />
        <text x="169" y="27" text-anchor="middle" font-size="8" font-weight="800" fill="#1D4ED8">前向放行 KV →</text>

        <!-- Stop-Gradient Gate (Pink/Rose Firewall) -->
        <g transform="translate(200, 12)">
          <rect x="0" y="0" width="84" height="62" rx="8" fill="#FFF1F2" stroke="#E11D48" stroke-width="1.8" stroke-dasharray="4 2" />
          <text x="42" y="22" text-anchor="middle" font-size="10" font-weight="800" fill="#BE123C">🛑 sg[KV]</text>
          <text x="42" y="38" text-anchor="middle" font-size="8.2" font-weight="700" fill="#9F1239">Stop-Gradient</text>
          <text x="42" y="53" text-anchor="middle" font-size="7.8" fill="#E11D48">反向梯度=0 拦截!</text>
        </g>

        <!-- Arrow into Action Expert -->
        <path d="M 284 36 L 358 36" stroke="#2563EB" stroke-width="2" />
        <path d="M 354 55 L 290 55" stroke="#E11D48" stroke-width="1.8" stroke-dasharray="3 2" />
        <text x="322" y="69" text-anchor="middle" font-size="7.8" font-weight="700" fill="#BE123C">← 动作梯度止步</text>

        <!-- Right: Action Expert (300M) -->
        ${svgBox({ x: 360, y: 14, w: 144, h: 58, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: 'Action Expert (300M)', sub: '独立 W_Q,K,V,O + 流匹配' })}

        <!-- Bottom explanation box -->
        <g transform="translate(8, 86)">
          <rect x="0" y="0" width="496" height="64" rx="8" fill="#FDF2F8" stroke="#FBCFE8" stroke-width="1.2" />
          <text x="14" y="20" font-size="9.5" font-weight="800" fill="#9D174D">为什么 π₀.₅ 必须加这堵「Stop-Gradient 知识隔离墙」？</text>
          <text x="14" y="38" font-size="8.8" fill="#475569">• 刚初始化的 Action Expert 连续流匹配梯度噪声极大，若直接倒灌回 3B VLM 会冲毁互联网预训练语义！</text>
          <text x="14" y="54" font-size="8.8" fill="#475569">• 隔离后：VLM 安全地通过离散文本/FAST Token 学语义规划，Action Expert 专心学 50Hz 连续丝滑控制！</text>
        </g>
      </svg>
    </div>
  `;
}

// 4. Flow Matching Velocity Field Anatomy (Shared by pi0.5 & GR00T N1.5!)
function renderFlowMatchingViz({ horizon = 50, dof = 14, modelTag = 'π₀.₅ Action Expert' }) {
  return `
    <div class="math-viz-card">
      <div class="mv-title">Conditional Flow Matching 矩阵解剖：带噪动作 x_τ + 时间嵌入 τ → 预测速度场 v_θ</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 492 168" class="math-svg">
        <!-- Row 1: Linear interpolation + Action Expert velocity prediction -->
        ${svgBox({ x: 8, y: 14, w: 92, h: 48, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: '带噪动作 x_τ', sub: `[H=${horizon} × ${dof}]` })}
        <text x="110" y="42" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">+</text>
        ${svgBox({ x: 120, y: 14, w: 72, h: 48, fill: '#FCE7F3', stroke: '#DB2777', textColor: '#9D174D', label: '时间步 τ', sub: 'sin/cos + b_τ' })}
        <text x="202" y="42" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">→</text>
        ${svgBox({ x: 212, y: 12, w: 132, h: 52, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: modelTag, sub: 'CrossAttn(VLM) + W_v + b_v' })}
        <text x="355" y="42" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">=</text>
        ${svgBox({ x: 366, y: 14, w: 118, h: 48, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: '预测速度场 v_θ', sub: `[${horizon}×${dof}] 指向真动作` })}

        <!-- Row 2: Straight-Line Flow Path x_0 (Noise) -> x_tau -> x_1 (Action Chunk) -->
        <g transform="translate(8, 76)">
          <rect x="0" y="0" width="476" height="82" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.2" />
          <text x="14" y="19" font-size="9.5" font-weight="800" fill="#1E293B">直线流路径：x_τ = τ·x₁ + (1 − τ)·x₀  ｜  目标速度 v* = x₁ − x₀</text>

          <!-- Straight flow arrow from x0 to x1 -->
          <circle cx="46" cy="52" r="14" fill="#F1F5F9" stroke="#64748B" stroke-width="1.4" stroke-dasharray="3 2" />
          <text x="46" y="55" text-anchor="middle" font-size="8.5" font-weight="800" fill="#475569">x₀ 噪声</text>

          <line x1="62" y1="52" x2="294" y2="52" stroke="#4F46E5" stroke-width="2.4" />
          <!-- Intermediate Euler steps -->
          <circle cx="120" cy="52" r="4" fill="#6366F1" />
          <circle cx="180" cy="52" r="5.5" fill="#2563EB" stroke="#FFFFFF" stroke-width="1.5" />
          <text x="180" y="40" text-anchor="middle" font-size="8.5" font-weight="800" fill="#1D4ED8">x_τ (当前)</text>
          <text x="236" y="43" text-anchor="middle" font-size="8.5" font-weight="800" fill="#059669">+ Δτ · v_θ →</text>
          <circle cx="240" cy="52" r="4" fill="#10B981" />

          <circle cx="310" cy="52" r="15" fill="#D1FAE5" stroke="#059669" stroke-width="1.6" />
          <text x="310" y="55" text-anchor="middle" font-size="8.5" font-weight="800" fill="#065F46">x₁ 动作</text>

          <text x="342" y="44" font-size="8.8" font-weight="700" fill="#334155">推理时 Euler 10 步积分：</text>
          <text x="342" y="60" font-size="8.6" font-family="var(--font-mono)" fill="#047857">x ← x + 0.1 · v_θ(x, τ)</text>
          <text x="342" y="74" font-size="8.2" fill="#64748B">一次生成整块平滑连续轨迹！</text>
        </g>
      </svg>
    </div>
  `;
}

// 5. GR00T N1.5: Frozen Eagle VLM (❄️) + Adapter MLP/LN + DiT Cross-Attn + Embodiment-Specific MLP Head
function renderGrootEmbodimentViz() {
  return `
    <div class="math-viz-card">
      <div class="mv-title">GR00T N1.5 双系统参数解剖：冻结 VLM (零梯度) → 可训练 Adapter + DiT + 跨本体 Head</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 492 158" class="math-svg">
        <!-- Frozen System 2 Eagle VLM -->
        ${svgBox({ x: 8, y: 14, w: 108, h: 56, fill: '#F1F5F9', stroke: '#64748B', textColor: '#334155', label: 'Eagle VLM ❄️', sub: '权重冻结 (0 梯度)', dash: '4 2' })}
        <text x="125" y="46" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">→</text>

        <!-- Adapter MLP + LayerNorm (γ, β) -->
        ${svgBox({ x: 134, y: 14, w: 96, h: 56, fill: '#FCE7F3', stroke: '#DB2777', textColor: '#9D174D', label: 'MLP + LN', sub: 'W_adp + 斜率γ,β' })}
        <text x="239" y="46" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">→</text>

        <!-- DiT System 1 -->
        ${svgBox({ x: 248, y: 14, w: 104, h: 56, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: 'DiT 动作头', sub: 'CrossAttn + W_dit' })}
        <text x="361" y="46" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">×</text>

        <!-- Embodiment Specific Head -->
        ${svgBox({ x: 370, y: 14, w: 114, h: 56, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: '跨本体 MLP Head', sub: 'W_robot[d×DoF]+b' })}

        <!-- Embodiment switching bar -->
        <g transform="translate(8, 84)">
          <rect x="0" y="0" width="476" height="64" rx="8" fill="#EEF2FF" stroke="#C7D2FE" stroke-width="1.2" />
          <text x="14" y="20" font-size="9.5" font-weight="800" fill="#3730A3">如何用同一个模型控制不同自由度 (DoF) 的机器人？靠「Embodiment Tag」切换专属头！</text>
          <rect x="14" y="30" width="142" height="24" rx="5" fill="#FFFFFF" stroke="#818CF8" />
          <text x="85" y="45" text-anchor="middle" font-size="8.2" font-weight="700" fill="#3730A3">GR-1 人形 (DoF=32)</text>
          <rect x="166" y="30" width="144" height="24" rx="5" fill="#FFFFFF" stroke="#818CF8" />
          <text x="238" y="45" text-anchor="middle" font-size="8.2" font-weight="700" fill="#3730A3">双臂 ALOHA (DoF=14)</text>
          <rect x="320" y="30" width="150" height="24" rx="5" fill="#FFFFFF" stroke="#818CF8" />
          <text x="395" y="45" text-anchor="middle" font-size="8.2" font-weight="700" fill="#3730A3">单臂 Franka (DoF=7)</text>
        </g>
      </svg>
    </div>
  `;
}

// 8. ELLSA: SA-MoE (Single Causal Sequence + Single Shared KV Cache, Modality-Routed Experts!)
function renderEllsaSaMoeViz() {
  return `
    <div class="math-viz-card">
      <div class="mv-title">ELLSA 核心解剖：唯一共享 KV Cache + 按模态动态路由（不重算历史，0 新增融合参数）</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 512 180" class="math-svg">
        <!-- Row 1: When current token is ① Speech In or ③ Text Out -->
        ${svgBox({ x: 6, y: 12, w: 102, h: 44, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: '当前是 ①听/③说', sub: '路由左列 [d=4096]' })}
        <text x="116" y="37" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">×</text>
        ${svgBox({ x: 124, y: 12, w: 92, h: 44, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: 'Speech 专家', sub: 'LLaMA W_QKV^s' })}
        <text x="224" y="37" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">→</text>

        <!-- Row 2: When current token is ② Vision In or ④ Action Out -->
        ${svgBox({ x: 6, y: 80, w: 102, h: 44, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: '当前是 ②看/④做', sub: '路由右列 [d=4096]' })}
        <text x="116" y="105" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">×</text>
        ${svgBox({ x: 124, y: 80, w: 92, h: 44, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: 'Action 专家', sub: 'UniVLA W_QKV^a' })}
        <text x="224" y="105" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">→</text>

        <!-- Center Single Shared KV Cache -->
        <rect x="232" y="12" width="140" height="112" rx="8" fill="#F5F3FF" stroke="#7C3AED" stroke-width="1.6" />
        <text x="302" y="30" text-anchor="middle" font-size="9.2" font-weight="800" fill="#5B21B6">唯一共享 KV Cache</text>
        <text x="302" y="45" text-anchor="middle" font-size="7.8" font-family="var(--font-mono)" fill="#6D28D9">历史锁存: [①听,②看,③说,④做]</text>
        <text x="302" y="59" text-anchor="middle" font-size="7.8" fill="#5B21B6">当前 Q 查全部历史 → 追加末尾</text>
        <rect x="240" y="68" width="124" height="46" rx="6" fill="#F1F5F9" stroke="#64748B" stroke-dasharray="3 2" />
        <text x="302" y="83" text-anchor="middle" font-size="8" font-weight="800" fill="#334155">历史绝不重算 · 0M 新增参</text>
        <text x="302" y="96" text-anchor="middle" font-size="7.4" fill="#475569">同构: 32层·4096维·32Q/8KV</text>
        <text x="302" y="108" text-anchor="middle" font-size="7.2" fill="#64748B">标准单序列 Causal Mask</text>

        <!-- Right: Expert-Specific SwiGLU FFN -->
        <text x="380" y="37" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">→</text>
        ${svgBox({ x: 388, y: 12, w: 118, h: 44, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: 'W_O^s + FFN^s', sub: '回左列吐文本' })}
        <text x="380" y="105" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">→</text>
        ${svgBox({ x: 388, y: 80, w: 118, h: 44, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: 'W_O^a + FFN^a', sub: '回右列吐 FAST 码' })}

        <rect x="6" y="134" width="500" height="38" rx="6" fill="#FFFBEB" stroke="#FCD34D" />
        <text x="256" y="149" text-anchor="middle" font-size="8.3" font-weight="700" fill="#92400E">💡 并非把整段历史反复重喂给另一模型：历史 Token 入场时已按各自专家算好 K/V 存入唯一缓存；</text>
        <text x="256" y="163" text-anchor="middle" font-size="8.0" fill="#B45309">每步只把「当前新 Token」路由给对应专家，去翻同一本共享 KV 缓存，再把新算出的 K/V 追加到末尾！</text>
      </svg>
    </div>
  `;
}

// 9. ELLSA: 1-Second Block (Inside: Sequential ①->②->③->④ on Single Sequence | Outside: Concurrent Physical Execution!)
function renderEllsaTimeBlockViz() {
  const cols = [
    { x: 96, title: '第 1 秒 (t=1s)', listen: '① 帮我拿桌上苹果', look: '② 桌上有苹果+香蕉', speak: '③ 好的,我来拿苹果', act: '④ FAST: 伸臂趋近苹果', barge: false },
    { x: 234, title: '第 2 秒 (t=2s)', listen: '① ⚡等一下,换香蕉!', look: '② 夹爪距苹果 6cm', speak: '③ 收到,立刻换香蕉', act: '④ ⚡读③→调整轨迹', barge: true },
    { x: 372, title: '第 3 秒 (t=3s)', listen: '① (安静 · 5Hz)', look: '② 夹爪对准香蕉', speak: '③ <silence> (1词)', act: '④ FAST: 闭合抓取抬起', barge: false },
  ];
  return `
    <div class="math-viz-card">
      <div class="mv-title">每块从上往下读，动作段排在文本段之后</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 512 204" class="math-svg">
        <!-- Top Causal Order Strip inside 1s Block -->
        <rect x="6" y="6" width="500" height="30" rx="6" fill="#EEF2FF" stroke="#818CF8" stroke-width="1.2" />
        <text x="256" y="19" text-anchor="middle" font-size="8.4" font-weight="800" fill="#3730A3">块内 Token 严格因果序：① 听(左) → ② 看(右) → ③ 先说(左·写KV) → ④ 再做(右·读③作为条件)</text>
        <text x="256" y="31" text-anchor="middle" font-size="7.6" fill="#4F46E5">1 秒表示输入输出覆盖的时长。播放语音与执行控制指令可以重叠。</text>

        <!-- Row headers -->
        <text x="88" y="84" text-anchor="end" font-size="8.2" font-weight="800" fill="#1E40AF">① 听 (左·5Hz)</text>
        <text x="88" y="114" text-anchor="end" font-size="8.2" font-weight="800" fill="#1E40AF">② 看 (右·1FPS)</text>
        <text x="88" y="144" text-anchor="end" font-size="8.2" font-weight="800" fill="#065F46">③ 说 (左·先出)</text>
        <text x="88" y="174" text-anchor="end" font-size="8.2" font-weight="800" fill="#065F46">④ 做 (右·读③)</text>

        ${cols
          .map(
            (c) => `
          <rect x="${c.x}" y="44" width="130" height="150" rx="7" fill="${c.barge ? '#FFF1F2' : '#F8FAFC'}" stroke="${c.barge ? '#FB7185' : '#CBD5E1'}" stroke-width="1.2" />
          <text x="${c.x + 65}" y="59" text-anchor="middle" font-size="8.6" font-weight="800" fill="${c.barge ? '#BE123C' : '#334155'}">${c.title}</text>
          <rect x="${c.x + 6}" y="69" width="118" height="22" rx="4" fill="${c.barge ? '#FFE4E6' : '#DBEAFE'}" stroke="${c.barge ? '#E11D48' : '#60A5FA'}" />
          <text x="${c.x + 65}" y="83" text-anchor="middle" font-size="7.5" font-weight="700" fill="${c.barge ? '#9F1239' : '#1E40AF'}">${esc(c.listen)}</text>

          <rect x="${c.x + 6}" y="99" width="118" height="22" rx="4" fill="#DBEAFE" stroke="#60A5FA" />
          <text x="${c.x + 65}" y="113" text-anchor="middle" font-size="7.5" font-weight="700" fill="#1E40AF">${esc(c.look)}</text>

          <rect x="${c.x + 6}" y="129" width="118" height="22" rx="4" fill="#D1FAE5" stroke="#34D399" />
          <text x="${c.x + 65}" y="143" text-anchor="middle" font-size="7.5" font-weight="700" fill="#065F46">${esc(c.speak)}</text>

          <rect x="${c.x + 6}" y="159" width="118" height="22" rx="4" fill="${c.barge ? '#FEF3C7' : '#D1FAE5'}" stroke="${c.barge ? '#D97706' : '#34D399'}" />
          <text x="${c.x + 65}" y="173" text-anchor="middle" font-size="7.4" font-weight="700" fill="${c.barge ? '#92400E' : '#065F46'}">${esc(c.act)}</text>
        `
          )
          .join('')}
      </svg>
    </div>
  `;
}

export function renderEmbodiedMathViz(spec) {
  if (!spec) return '';
  switch (spec.kind) {
    case 'rua_triangulation':
      return renderRuaTriangulationViz();
    case 'rua_code_loop':
      return renderRuaCodeLoopViz();
    case 'pi05_stop_grad':
      return renderPi05StopGradViz();
    case 'flow_matching':
      return renderFlowMatchingViz(spec);
    case 'groot_embodiment':
      return renderGrootEmbodimentViz();
    case 'ellsa_samoe':
      return renderEllsaSaMoeViz();
    case 'ellsa_timeblock':
      return renderEllsaTimeBlockViz();
    default:
      return '';
  }
}
