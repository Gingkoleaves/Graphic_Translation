import { duoCover } from './DuoDiagram.js';
import { icon } from './icons.js';
import { MODEL_REGISTRY, MODEL_GROUPS } from '../models/registry.js';

// Clean miniature vector architecture covers for each Model Block on the Board
function renderCoverSvg(modelId) {
  if (modelId === 'mlp') {
    return `
      <svg viewBox="0 0 320 190" class="cover-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Connections (Input -> Hidden -> Out) -->
        <g stroke="#CBD5E1" stroke-width="1">
          ${[48, 78, 108, 138]
            .map((y1) =>
              [34, 62, 90, 118, 146]
                .map((y2) => `<line x1="62" y1="${y1}" x2="152" y2="${y2}" />`)
                .join('')
            )
            .join('')}
          ${[34, 62, 90, 118, 146]
            .map((y1) =>
              [58, 92, 126]
                .map((y2) => `<line x1="168" y1="${y1}" x2="256" y2="${y2}" />`)
                .join('')
            )
            .join('')}
        </g>

        <!-- Input Layer Nodes (Blue) -->
        ${[48, 78, 108, 138]
          .map((y) => `<circle cx="54" cy="${y}" r="8.5" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.5" />`)
          .join('')}
        <text x="54" y="168" text-anchor="middle" font-size="8.5" font-weight="700" fill="#1E40AF">Input [4]</text>

        <!-- Hidden Layer Nodes (Amber/ReLU) -->
        ${[34, 62, 90, 118, 146]
          .map((y) => `<circle cx="160" cy="${y}" r="8.5" fill="#FEF3C7" stroke="#D97706" stroke-width="1.5" />`)
          .join('')}
        <text x="160" y="168" text-anchor="middle" font-size="8.5" font-weight="700" fill="#92400E">Hidden + ReLU</text>

        <!-- Output Layer Nodes (Emerald) -->
        ${[58, 92, 126]
          .map((y) => `<circle cx="264" cy="${y}" r="8.5" fill="#D1FAE5" stroke="#059669" stroke-width="1.5" />`)
          .join('')}
        <text x="264" y="168" text-anchor="middle" font-size="8.5" font-weight="700" fill="#065F46">Softmax [3]</text>

        <!-- Weight Tags -->
        <rect x="85" y="14" width="44" height="16" rx="5" fill="#FEF3C7" stroke="#D97706" stroke-width="1" />
        <text x="107" y="25" text-anchor="middle" font-size="8" font-weight="700" fill="#92400E">W₁, b₁</text>

        <rect x="191" y="14" width="44" height="16" rx="5" fill="#FEF3C7" stroke="#D97706" stroke-width="1" />
        <text x="213" y="25" text-anchor="middle" font-size="8" font-weight="700" fill="#92400E">W₂, b₂</text>
      </svg>
    `;
  }

  if (modelId === 'cnn') {
    return `
      <svg viewBox="0 0 320 190" class="cover-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Input Image 28x28 -->
        <rect x="18" y="54" width="54" height="54" rx="6" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.4" />
        <rect x="28" y="64" width="20" height="20" rx="2" fill="#FEF3C7" stroke="#D97706" stroke-width="1.4" />
        <text x="45" y="124" text-anchor="middle" font-size="8.5" font-weight="700" fill="#1E40AF">Image 28×28</text>
        <text x="45" y="136" text-anchor="middle" font-size="7.5" fill="#B45309">3×3 卷积核</text>

        <path d="M74 81 L94 81" stroke="#64748B" stroke-width="1.4" />

        <!-- Feature Maps Stack (Conv2d) -->
        <rect x="104" y="48" width="46" height="46" rx="5" fill="#FEF3C7" stroke="#D97706" stroke-width="1.2" opacity="0.55" />
        <rect x="100" y="54" width="46" height="46" rx="5" fill="#FEF3C7" stroke="#D97706" stroke-width="1.2" opacity="0.8" />
        <rect x="96" y="60" width="46" height="46" rx="5" fill="#FEF3C7" stroke="#D97706" stroke-width="1.4" />
        <text x="119" y="86" text-anchor="middle" font-size="8.5" font-weight="700" fill="#92400E">Conv+ReLU</text>
        <text x="122" y="124" text-anchor="middle" font-size="8" font-weight="700" fill="#92400E">6×26×26</text>

        <path d="M150 81 L170 81" stroke="#64748B" stroke-width="1.4" />

        <!-- MaxPool -->
        <rect x="176" y="62" width="34" height="34" rx="5" fill="#F1F5F9" stroke="#64748B" stroke-width="1.3" />
        <rect x="172" y="66" width="34" height="34" rx="5" fill="#F1F5F9" stroke="#64748B" stroke-width="1.3" />
        <text x="189" y="86" text-anchor="middle" font-size="7.8" font-weight="700" fill="#334155">Pool</text>
        <text x="191" y="124" text-anchor="middle" font-size="8" fill="#475569">6×13×13</text>

        <path d="M210 81 L230 81" stroke="#64748B" stroke-width="1.4" />

        <!-- Flatten + FC -->
        <rect x="232" y="42" width="16" height="78" rx="4" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.2" />
        <path d="M248 81 L262 81" stroke="#64748B" stroke-width="1.4" />
        <rect x="264" y="54" width="40" height="54" rx="6" fill="#D1FAE5" stroke="#059669" stroke-width="1.4" />
        <text x="284" y="79" text-anchor="middle" font-size="8.5" font-weight="700" fill="#065F46">FC</text>
        <text x="284" y="92" text-anchor="middle" font-size="7.5" fill="#047857">10 类</text>
        <text x="272" y="136" text-anchor="middle" font-size="7.8" fill="#64748B">展平 → 分类</text>
      </svg>
    `;
  }

  if (modelId === 'rnn') {
    return `
      <svg viewBox="0 0 320 190" class="cover-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <marker id="r-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#4F46E5" />
          </marker>
        </defs>

        <!-- Time-unrolled RNN cells t=1,2,3 -->
        ${[
          { cx: 58, t: 't=1', w: '这' },
          { cx: 146, t: 't=2', w: '电影' },
          { cx: 234, t: 't=3', w: '很棒' },
        ]
          .map(
            (c) => `
          <rect x="${c.cx - 26}" y="66" width="52" height="42" rx="8" fill="#FEF3C7" stroke="#D97706" stroke-width="1.5" />
          <text x="${c.cx}" y="84" text-anchor="middle" font-size="9" font-weight="800" fill="#92400E">RNN</text>
          <text x="${c.cx}" y="98" text-anchor="middle" font-size="7.5" fill="#B45309">tanh(W)</text>
          <rect x="${c.cx - 22}" y="132" width="44" height="22" rx="5" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.2" />
          <text x="${c.cx}" y="146" text-anchor="middle" font-size="8.5" font-weight="700" fill="#1E40AF">${c.w}</text>
          <path d="M${c.cx} 132 L${c.cx} 108" stroke="#2563EB" stroke-width="1.4" marker-end="url(#r-arr)" />
          <text x="${c.cx}" y="168" text-anchor="middle" font-size="7.8" fill="#64748B">${c.t}</text>
        `
          )
          .join('')}

        <!-- Hidden state passing arrows -->
        <path d="M84 87 L120 87" stroke="#4F46E5" stroke-width="1.8" marker-end="url(#r-arr)" />
        <text x="102" y="79" text-anchor="middle" font-size="8" font-weight="700" fill="#4338CA">h₁</text>
        <path d="M172 87 L208 87" stroke="#4F46E5" stroke-width="1.8" marker-end="url(#r-arr)" />
        <text x="190" y="79" text-anchor="middle" font-size="8" font-weight="700" fill="#4338CA">h₂</text>

        <!-- Final output head -->
        <path d="M234 66 L234 42" stroke="#059669" stroke-width="1.6" />
        <rect x="196" y="18" width="76" height="24" rx="6" fill="#D1FAE5" stroke="#059669" stroke-width="1.3" />
        <text x="234" y="33" text-anchor="middle" font-size="8.5" font-weight="700" fill="#065F46">FC → 正面 92%</text>

        <rect x="22" y="20" width="136" height="20" rx="10" fill="#FFFBEB" stroke="#FCD34D" />
        <text x="90" y="33" text-anchor="middle" font-size="8" font-weight="700" fill="#92400E">所有时间步共享 W_x, W_h</text>
      </svg>
    `;
  }

  if (modelId === 'resnet') {
    return `
      <svg viewBox="0 0 320 190" class="cover-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <marker id="res-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#4F46E5" />
          </marker>
        </defs>

        <!-- Input x -->
        <rect x="18" y="74" width="46" height="34" rx="6" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.4" />
        <text x="41" y="94" text-anchor="middle" font-size="9" font-weight="700" fill="#1E40AF">输入 x</text>

        <!-- Main path -->
        <path d="M64 91 L86 91" stroke="#64748B" stroke-width="1.5" />
        <rect x="86" y="70" width="58" height="42" rx="7" fill="#FEF3C7" stroke="#D97706" stroke-width="1.4" />
        <text x="115" y="88" text-anchor="middle" font-size="8" font-weight="700" fill="#92400E">Conv 3×3</text>
        <text x="115" y="101" text-anchor="middle" font-size="7.5" fill="#BE185D">BN(γ,β)+ReLU</text>

        <path d="M144 91 L162 91" stroke="#64748B" stroke-width="1.5" />
        <rect x="162" y="70" width="58" height="42" rx="7" fill="#FEF3C7" stroke="#D97706" stroke-width="1.4" />
        <text x="191" y="88" text-anchor="middle" font-size="8" font-weight="700" fill="#92400E">Conv 3×3</text>
        <text x="191" y="101" text-anchor="middle" font-size="7.5" fill="#BE185D">BN(γ,β)</text>

        <path d="M220 91 L236 91" stroke="#64748B" stroke-width="1.5" />

        <!-- Add Circle -->
        <circle cx="248" cy="91" r="12" fill="#EEF2FF" stroke="#4F46E5" stroke-width="1.8" />
        <text x="248" y="95" text-anchor="middle" font-size="13" font-weight="800" fill="#3730A3">+</text>

        <!-- Skip Connection Arc -->
        <path d="M74 91 L74 36 Q74 28 82 28 L240 28 Q248 28 248 36 L248 79" fill="none" stroke="#4F46E5" stroke-width="2" stroke-dasharray="5 3" marker-end="url(#res-arr)" />
        <rect x="108" y="18" width="106" height="18" rx="9" fill="#EEF2FF" stroke="#818CF8" />
        <text x="161" y="30" text-anchor="middle" font-size="8" font-weight="700" fill="#3730A3">Skip 恒等捷径 (+ x)</text>

        <!-- Output -->
        <path d="M260 91 L274 91" stroke="#059669" stroke-width="1.6" />
        <rect x="274" y="74" width="34" height="34" rx="6" fill="#D1FAE5" stroke="#059669" stroke-width="1.4" />
        <text x="291" y="94" text-anchor="middle" font-size="8" font-weight="700" fill="#065F46">ReLU</text>

        <text x="160" y="150" text-anchor="middle" font-size="9" font-weight="700" fill="#334155">输出 Y = ReLU( F(x) + x )</text>
        <text x="160" y="166" text-anchor="middle" font-size="8" fill="#64748B">梯度沿捷径无损直传，深层不退化</text>
      </svg>
    `;
  }

  if (modelId === 'transformer') {
    return `
      <svg viewBox="0 0 320 190" class="cover-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <marker id="c-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#94A3B8" />
          </marker>
          <marker id="c-arr-v" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#7C3AED" />
          </marker>
          <marker id="c-arr-g" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#10B981" />
          </marker>
        </defs>

        <!-- Encoder Container -->
        <rect x="24" y="54" width="108" height="92" rx="10" fill="#EEF2FF" stroke="#818CF8" stroke-dasharray="4 3" stroke-width="1.2" />
        <text x="78" y="47" text-anchor="middle" font-size="9.5" font-weight="700" fill="#4338CA">Encoder ×6</text>

        <!-- Decoder Container -->
        <rect x="170" y="46" width="112" height="100" rx="10" fill="#ECFDF5" stroke="#34D399" stroke-dasharray="4 3" stroke-width="1.2" />
        <text x="226" y="40" text-anchor="middle" font-size="9" font-weight="700" fill="#047857">Decoder ×6</text>

        <!-- Encoder Blocks -->
        <rect x="36" y="156" width="84" height="20" rx="5" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1.1" />
        <text x="78" y="169" text-anchor="middle" font-size="8.5" font-weight="600" fill="#334155">Input + PosEnc</text>

        <rect x="36" y="114" width="84" height="22" rx="5" fill="#F5F3FF" stroke="#A78BFA" stroke-width="1.1" />
        <text x="78" y="128" text-anchor="middle" font-size="8.5" font-weight="700" fill="#5B21B6">Self-Attention</text>

        <rect x="36" y="70" width="84" height="22" rx="5" fill="#E0E7FF" stroke="#6366F1" stroke-width="1.1" />
        <text x="78" y="84" text-anchor="middle" font-size="8.5" font-weight="700" fill="#3730A3">FFN + Norm</text>

        <!-- Decoder Blocks -->
        <rect x="182" y="156" width="88" height="20" rx="5" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1.1" />
        <text x="226" y="169" text-anchor="middle" font-size="8.5" font-weight="600" fill="#334155">Target + PosEnc</text>

        <rect x="182" y="118" width="88" height="20" rx="5" fill="#F5F3FF" stroke="#A78BFA" stroke-width="1.1" />
        <text x="226" y="131" text-anchor="middle" font-size="8" font-weight="700" fill="#5B21B6">Masked Self-Attn</text>

        <rect x="182" y="86" width="88" height="20" rx="5" fill="#EDE9FE" stroke="#7C3AED" stroke-width="1.2" />
        <text x="226" y="99" text-anchor="middle" font-size="8" font-weight="700" fill="#5B21B6">Cross-Attention</text>

        <rect x="182" y="52" width="88" height="20" rx="5" fill="#D1FAE5" stroke="#10B981" stroke-width="1.1" />
        <text x="226" y="65" text-anchor="middle" font-size="8.5" font-weight="700" fill="#065F46">FFN + Norm</text>

        <!-- Top Output -->
        <rect x="182" y="6" width="88" height="20" rx="5" fill="#FEF3C7" stroke="#F59E0B" stroke-width="1.2" />
        <text x="226" y="19" text-anchor="middle" font-size="8.5" font-weight="700" fill="#92400E">Linear + Softmax</text>

        <!-- Arrows -->
        <path d="M78 156 L78 136 M78 114 L78 92" stroke="#94A3B8" stroke-width="1.3" marker-end="url(#c-arr)" />
        <path d="M226 156 L226 138 M226 118 L226 106 M226 86 L226 72 M226 52 L226 26" stroke="#94A3B8" stroke-width="1.3" marker-end="url(#c-arr)" />

        <!-- Cross-Attention K,V Bridge -->
        <path d="M78 70 L78 60 L150 60 L150 96 L182 96" fill="none" stroke="#7C3AED" stroke-width="1.8" marker-end="url(#c-arr-v)" />
        <rect x="135" y="70" width="30" height="14" rx="4" fill="#F5F3FF" stroke="#8B5CF6" stroke-width="0.9" />
        <text x="150" y="80" text-anchor="middle" font-size="7.5" font-weight="700" fill="#6D28D9">K, V</text>

        <!-- Autoregressive Loop -->
        <path d="M270 16 L298 16 Q304 16 304 22 L304 160 Q304 166 298 166 L270 166" fill="none" stroke="#10B981" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#c-arr-g)" />
      </svg>
    `;
  }

  if (modelId === 'native-rua') {
    return `
      <svg viewBox="0 0 320 190" class="cover-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <marker id="rua-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#64748B" />
          </marker>
          <marker id="rua-arr-v" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#7C3AED" />
          </marker>
          <marker id="rua-arr-r" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#E11D48" />
          </marker>
        </defs>

        <!-- Left: Atomic VLM Stack -->
        <rect x="14" y="48" width="128" height="96" rx="10" fill="#EEF2FF" stroke="#818CF8" stroke-dasharray="4 3" stroke-width="1.2" />
        <text x="78" y="42" text-anchor="middle" font-size="8.5" font-weight="700" fill="#3730A3">VLM Decoder ×L</text>

        <rect x="24" y="156" width="108" height="20" rx="5" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1.1" />
        <text x="78" y="169" text-anchor="middle" font-size="7.6" font-weight="700" fill="#334155">Patch Linear + ViT</text>

        <rect x="24" y="114" width="108" height="22" rx="5" fill="#F5F3FF" stroke="#A78BFA" stroke-width="1.1" />
        <text x="78" y="128" text-anchor="middle" font-size="7.8" font-weight="700" fill="#5B21B6">Masked Self-Attn</text>

        <rect x="24" y="64" width="108" height="22" rx="5" fill="#E0E7FF" stroke="#6366F1" stroke-width="1.1" />
        <text x="78" y="78" text-anchor="middle" font-size="7.6" font-weight="700" fill="#3730A3">SwiGLU FFN (3×Lin)</text>

        <rect x="24" y="8" width="108" height="22" rx="5" fill="#FEF3C7" stroke="#F59E0B" stroke-width="1.2" />
        <text x="78" y="22" text-anchor="middle" font-size="7.8" font-weight="700" fill="#92400E">LM Linear + Softmax</text>

        <path d="M78 156 L78 136 M78 114 L78 86 M78 64 L78 30" stroke="#94A3B8" stroke-width="1.3" marker-end="url(#rua-arr)" />

        <!-- Right: Zero-Param 3D Geometry + Event Loop -->
        <rect x="174" y="48" width="132" height="96" rx="10" fill="#F1F5F9" stroke="#94A3B8" stroke-dasharray="4 3" stroke-width="1.2" />
        <text x="240" y="42" text-anchor="middle" font-size="8.2" font-weight="700" fill="#475569">无参 3D 几何 (∇=0)</text>

        <rect x="184" y="60" width="112" height="22" rx="5" fill="#FFFFFF" stroke="#64748B" stroke-width="1.1" />
        <text x="240" y="74" text-anchor="middle" font-size="7.6" font-weight="700" fill="#334155">3D 射线三角化 p̂_k</text>

        <rect x="184" y="90" width="112" height="20" rx="5" fill="#FFFFFF" stroke="#64748B" stroke-width="1.1" />
        <text x="240" y="103" text-anchor="middle" font-size="7.5" font-weight="700" fill="#334155">相对轨迹 p̂_k + Δp</text>

        <rect x="184" y="118" width="112" height="20" rx="5" fill="#D1FAE5" stroke="#059669" stroke-width="1.2" />
        <text x="240" y="131" text-anchor="middle" font-size="7.5" font-weight="700" fill="#065F46">事件守卫 + 状态记忆</text>

        <path d="M132 19 L240 19 L240 60" fill="none" stroke="#7C3AED" stroke-width="1.6" marker-end="url(#rua-arr-v)" />
        <path d="M240 138 L240 166 L132 166" fill="none" stroke="#E11D48" stroke-width="1.5" stroke-dasharray="4 2.5" marker-end="url(#rua-arr-r)" />
        <text x="240" y="180" text-anchor="middle" font-size="7.2" font-weight="700" fill="#BE123C">⚡ 滑脱即中断重规划</text>
      </svg>
    `;
  }

  if (modelId === 'pi05') {
    return `
      <svg viewBox="0 0 320 190" class="cover-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <marker id="pi-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#94A3B8" />
          </marker>
          <marker id="pi-arr-v" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#7C3AED" />
          </marker>
          <marker id="pi-arr-g" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#10B981" />
          </marker>
        </defs>

        <!-- Left Tower: PaliGemma VLM ×18 -->
        <rect x="14" y="46" width="110" height="100" rx="10" fill="#EEF2FF" stroke="#818CF8" stroke-dasharray="4 3" stroke-width="1.2" />
        <text x="69" y="40" text-anchor="middle" font-size="8.2" font-weight="700" fill="#3730A3">PaliGemma ×18</text>
        <rect x="24" y="156" width="90" height="20" rx="5" fill="#F8FAFC" stroke="#94A3B8" />
        <text x="69" y="169" text-anchor="middle" font-size="7.5" font-weight="700" fill="#334155">Patch Lin + Text</text>
        <rect x="24" y="114" width="90" height="22" rx="5" fill="#F5F3FF" stroke="#A78BFA" />
        <text x="69" y="128" text-anchor="middle" font-size="7.8" font-weight="700" fill="#5B21B6">Self-Attention</text>
        <rect x="24" y="64" width="90" height="22" rx="5" fill="#E0E7FF" stroke="#6366F1" />
        <text x="69" y="78" text-anchor="middle" font-size="7.8" font-weight="700" fill="#3730A3">FFN + RMSNorm</text>
        <rect x="24" y="8" width="90" height="20" rx="5" fill="#DBEAFE" stroke="#2563EB" />
        <text x="69" y="21" text-anchor="middle" font-size="7.5" font-weight="700" fill="#1E40AF">Linear → 子任务</text>

        <!-- Right Tower: Action Expert ×18 -->
        <rect x="174" y="46" width="114" height="100" rx="10" fill="#ECFDF5" stroke="#34D399" stroke-dasharray="4 3" stroke-width="1.2" />
        <text x="231" y="40" text-anchor="middle" font-size="8.2" font-weight="700" fill="#065F46">Expert ×18 (300M)</text>
        <rect x="184" y="156" width="94" height="20" rx="5" fill="#F8FAFC" stroke="#94A3B8" />
        <text x="231" y="169" text-anchor="middle" font-size="7.3" font-weight="700" fill="#334155">q_t + x_τ Linear</text>
        <rect x="184" y="116" width="94" height="20" rx="5" fill="#EDE9FE" stroke="#7C3AED" />
        <text x="231" y="129" text-anchor="middle" font-size="7.5" font-weight="700" fill="#5B21B6">Cross/Joint Attn</text>
        <rect x="184" y="64" width="94" height="22" rx="5" fill="#D1FAE5" stroke="#10B981" />
        <text x="231" y="78" text-anchor="middle" font-size="7.6" font-weight="700" fill="#065F46">FFN + RMSNorm</text>
        <rect x="184" y="8" width="94" height="20" rx="5" fill="#FEF3C7" stroke="#F59E0B" />
        <text x="231" y="21" text-anchor="middle" font-size="7.5" font-weight="700" fill="#92400E">Linear v_θ → 50Hz</text>

        <!-- Vertical arrows -->
        <path d="M69 156 L69 136 M69 114 L69 86 M69 64 L69 28" stroke="#94A3B8" stroke-width="1.2" marker-end="url(#pi-arr)" />
        <path d="M231 156 L231 136 M231 116 L231 86 M231 64 L231 28" stroke="#94A3B8" stroke-width="1.2" marker-end="url(#pi-arr)" />

        <!-- Stop-Gradient Bridge -->
        <path d="M114 75 L149 75 L149 126 L184 126" fill="none" stroke="#7C3AED" stroke-width="1.8" marker-end="url(#pi-arr-v)" />
        <rect x="128" y="88" width="42" height="18" rx="5" fill="#FFF1F2" stroke="#E11D48" stroke-width="1.1" stroke-dasharray="3 1.5" />
        <text x="149" y="100" text-anchor="middle" font-size="7.4" font-weight="800" fill="#BE123C">🛑 sg</text>

        <!-- 10-step Euler Loop -->
        <path d="M278 18 L302 18 Q308 18 308 24 L308 160 Q308 166 302 166 L278 166" fill="none" stroke="#10B981" stroke-width="1.5" stroke-dasharray="4 2.5" marker-end="url(#pi-arr-g)" />
      </svg>
    `;
  }

  if (modelId === 'groot-n15') {
    return `
      <svg viewBox="0 0 320 190" class="cover-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <marker id="gr-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#94A3B8" />
          </marker>
          <marker id="gr-arr-v" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#7C3AED" />
          </marker>
          <marker id="gr-arr-g" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#10B981" />
          </marker>
        </defs>

        <!-- Left Tower: Frozen Eagle VLM (System 2) -->
        <rect x="14" y="64" width="110" height="84" rx="10" fill="#F1F5F9" stroke="#94A3B8" stroke-dasharray="4 3" stroke-width="1.2" />
        <text x="69" y="58" text-anchor="middle" font-size="8" font-weight="700" fill="#475569">❄️ 冻结 Eagle ×L</text>
        <rect x="24" y="156" width="90" height="20" rx="5" fill="#F1F5F9" stroke="#94A3B8" stroke-dasharray="3 2" />
        <text x="69" y="169" text-anchor="middle" font-size="7.3" font-weight="700" fill="#475569">❄️ Patch + Text</text>
        <rect x="24" y="114" width="90" height="20" rx="5" fill="#FFFFFF" stroke="#94A3B8" stroke-dasharray="3 2" />
        <text x="69" y="127" text-anchor="middle" font-size="7.5" font-weight="700" fill="#475569">❄️ Self-Attn</text>
        <rect x="24" y="76" width="90" height="20" rx="5" fill="#FFFFFF" stroke="#94A3B8" stroke-dasharray="3 2" />
        <text x="69" y="89" text-anchor="middle" font-size="7.5" font-weight="700" fill="#475569">❄️ FFN + Norm</text>
        <rect x="24" y="22" width="90" height="24" rx="6" fill="#FCE7F3" stroke="#DB2777" stroke-width="1.2" />
        <text x="69" y="37" text-anchor="middle" font-size="7.4" font-weight="700" fill="#9D174D">Adapter Lin+LN</text>

        <!-- Right Tower: DiT ×16 (System 1) -->
        <rect x="174" y="42" width="114" height="106" rx="10" fill="#ECFDF5" stroke="#34D399" stroke-dasharray="4 3" stroke-width="1.2" />
        <text x="231" y="36" text-anchor="middle" font-size="8.2" font-weight="700" fill="#065F46">DiT ×16 (120Hz)</text>
        <rect x="184" y="156" width="94" height="20" rx="5" fill="#EEF2FF" stroke="#6366F1" />
        <text x="231" y="169" text-anchor="middle" font-size="7.2" font-weight="700" fill="#3730A3">Emb Enc Linear</text>
        <rect x="184" y="118" width="94" height="20" rx="5" fill="#F5F3FF" stroke="#A78BFA" />
        <text x="231" y="131" text-anchor="middle" font-size="7.4" font-weight="700" fill="#5B21B6">Self-Attn + AdaLN</text>
        <rect x="184" y="86" width="94" height="20" rx="5" fill="#EDE9FE" stroke="#7C3AED" />
        <text x="231" y="99" text-anchor="middle" font-size="7.5" font-weight="700" fill="#5B21B6">Cross-Attention</text>
        <rect x="184" y="52" width="94" height="20" rx="5" fill="#D1FAE5" stroke="#10B981" />
        <text x="231" y="65" text-anchor="middle" font-size="7.5" font-weight="700" fill="#065F46">FFN + AdaLN</text>
        <rect x="184" y="6" width="94" height="20" rx="5" fill="#FEF3C7" stroke="#F59E0B" />
        <text x="231" y="19" text-anchor="middle" font-size="7.3" font-weight="700" fill="#92400E">Emb Dec Lin → DoF</text>

        <path d="M69 156 L69 134 M69 114 L69 96 M69 76 L69 46" stroke="#94A3B8" stroke-width="1.2" marker-end="url(#gr-arr)" />
        <path d="M231 156 L231 138 M231 118 L231 106 M231 86 L231 72 M231 52 L231 26" stroke="#94A3B8" stroke-width="1.2" marker-end="url(#gr-arr)" />

        <!-- Bridge K_vl, V_vl -->
        <path d="M114 34 L149 34 L149 96 L184 96" fill="none" stroke="#7C3AED" stroke-width="1.8" marker-end="url(#gr-arr-v)" />
        <rect x="131" y="56" width="36" height="16" rx="4" fill="#F5F3FF" stroke="#8B5CF6" />
        <text x="149" y="67" text-anchor="middle" font-size="7.2" font-weight="800" fill="#5B21B6">K, V</text>

        <!-- 120Hz Fast Loop -->
        <path d="M278 16 L302 16 Q308 16 308 22 L308 160 Q308 166 302 166 L278 166" fill="none" stroke="#10B981" stroke-width="1.5" stroke-dasharray="4 2.5" marker-end="url(#gr-arr-g)" />
      </svg>
    `;
  }

  if (modelId === 'ora') {
    return `
      <svg viewBox="0 0 320 190" class="cover-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <marker id="o-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#64748B" />
          </marker>
          <marker id="o-arr-g" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#059669" />
          </marker>
        </defs>

        <!-- Bottom multi-modal inputs -->
        <rect x="18" y="150" width="84" height="24" rx="5" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.2" />
        <text x="60" y="165" text-anchor="middle" font-size="8" font-weight="700" fill="#1E40AF">三路相机图像</text>
        <rect x="116" y="150" width="86" height="24" rx="5" fill="#FCE7F3" stroke="#DB2777" stroke-width="1.2" />
        <text x="159" y="165" text-anchor="middle" font-size="8" font-weight="700" fill="#9D174D">20 维状态转文本</text>
        <rect x="216" y="150" width="86" height="24" rx="5" fill="#EEF2FF" stroke="#6366F1" stroke-width="1.2" />
        <text x="259" y="165" text-anchor="middle" font-size="8" font-weight="700" fill="#3730A3">用户指令和历史</text>

        <!-- Qwen3.5-9B Hybrid Backbone -->
        <rect x="34" y="76" width="252" height="54" rx="9" fill="#F5F3FF" stroke="#7C3AED" stroke-width="1.4" />
        <text x="160" y="95" text-anchor="middle" font-size="9.5" font-weight="800" fill="#5B21B6">Qwen3.5-9B · 下方结构重复 8 组</text>
        <rect x="46" y="103" width="108" height="19" rx="5" fill="#EDE9FE" stroke="#8B5CF6" stroke-width="1" />
        <text x="100" y="115.5" text-anchor="middle" font-size="7.8" font-weight="700" fill="#5B21B6">线性注意力 × 3</text>
        <rect x="166" y="103" width="108" height="19" rx="5" fill="#FEF3C7" stroke="#D97706" stroke-width="1" />
        <text x="220" y="115.5" text-anchor="middle" font-size="7.8" font-weight="700" fill="#92400E">全注意力 × 1</text>

        <!-- Arrows in -->
        <path d="M60 150 L60 130 M159 150 L159 130 M259 150 L259 130" stroke="#64748B" stroke-width="1.2" marker-end="url(#o-arr)" />

        <!-- Top Dual Output: <think> vs 30Hz Frozen Action Decoder -->
        <rect x="24" y="16" width="114" height="36" rx="7" fill="#ECFDF5" stroke="#10B981" stroke-width="1.3" />
        <text x="81" y="31" text-anchor="middle" font-size="8.5" font-weight="800" fill="#065F46">&lt;think&gt; 动态规划</text>
        <text x="81" y="44" text-anchor="middle" font-size="7.5" fill="#047857">拼回单流继续自回归</text>

        <rect x="166" y="16" width="132" height="36" rx="7" fill="#F1F5F9" stroke="#64748B" stroke-dasharray="4 2" stroke-width="1.3" />
        <text x="232" y="31" text-anchor="middle" font-size="8.2" font-weight="800" fill="#334155">❄️ 12.6M 冻结解码</text>
        <text x="232" y="44" text-anchor="middle" font-size="7.5" fill="#059669">5 个码 → 5 步双臂目标</text>

        <path d="M110 76 L81 52" stroke="#059669" stroke-width="1.5" marker-end="url(#o-arr-g)" />
        <path d="M210 76 L232 52" stroke="#64748B" stroke-width="1.5" marker-end="url(#o-arr)" />
      </svg>
    `;
  }

  if (modelId === 'skydive-duo') return duoCover();

  if (modelId === 'fast-wam') {
    return `
      <svg viewBox="0 0 320 190" class="cover-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <marker id="fw-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#94A3B8" />
          </marker>
          <marker id="fw-arr-v" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#7C3AED" />
          </marker>
          <marker id="fw-arr-g" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#10B981" />
          </marker>
        </defs>

        <!-- Left Tower: Wan2.2-5B Video DiT -->
        <rect x="14" y="48" width="110" height="98" rx="10" fill="#EEF2FF" stroke="#818CF8" stroke-dasharray="4 3" stroke-width="1.2" />
        <rect x="24" y="156" width="90" height="20" rx="5" fill="#DBEAFE" stroke="#2563EB" />
        <text x="69" y="169" text-anchor="middle" font-size="7.4" font-weight="700" fill="#1E40AF">当前帧 + 指令</text>
        <rect x="24" y="112" width="90" height="22" rx="5" fill="#F5F3FF" stroke="#A78BFA" />
        <text x="69" y="126" text-anchor="middle" font-size="7.5" font-weight="700" fill="#5B21B6">当前帧自注意力</text>
        <rect x="24" y="64" width="90" height="22" rx="5" fill="#E0E7FF" stroke="#6366F1" />
        <text x="69" y="78" text-anchor="middle" font-size="7.5" font-weight="700" fill="#3730A3">Video FFN (3072)</text>
        <rect x="24" y="8" width="90" height="22" rx="5" fill="#F1F5F9" stroke="#94A3B8" stroke-dasharray="3 2" />
        <text x="69" y="22" text-anchor="middle" font-size="7.2" font-weight="700" fill="#64748B">✂️ 未来视频(仅训)</text>

        <!-- Right Tower: Action Expert 1B -->
        <rect x="174" y="48" width="114" height="98" rx="10" fill="#ECFDF5" stroke="#34D399" stroke-dasharray="4 3" stroke-width="1.2" />
        <rect x="184" y="156" width="94" height="20" rx="5" fill="#F8FAFC" stroke="#94A3B8" />
        <text x="231" y="169" text-anchor="middle" font-size="7.2" font-weight="700" fill="#334155">带噪动作 + 指令</text>
        <rect x="184" y="112" width="94" height="22" rx="5" fill="#EDE9FE" stroke="#7C3AED" />
        <text x="231" y="126" text-anchor="middle" font-size="7.2" font-weight="700" fill="#5B21B6">查询图像与动作</text>
        <rect x="184" y="64" width="94" height="22" rx="5" fill="#D1FAE5" stroke="#10B981" />
        <text x="231" y="78" text-anchor="middle" font-size="7.4" font-weight="700" fill="#065F46">Action FFN (1024)</text>
        <rect x="184" y="8" width="94" height="22" rx="5" fill="#FEF3C7" stroke="#F59E0B" />
        <text x="231" y="22" text-anchor="middle" font-size="7.4" font-weight="700" fill="#92400E">连续动作序列</text>

        <path d="M69 156 L69 134 M69 112 L69 86" stroke="#94A3B8" stroke-width="1.2" marker-end="url(#fw-arr)" />
        <path d="M69 64 L69 30" stroke="#94A3B8" stroke-width="1.1" stroke-dasharray="3 2" />
        <path d="M231 156 L231 134 M231 112 L231 86 M231 64 L231 30" stroke="#94A3B8" stroke-width="1.2" marker-end="url(#fw-arr)" />

        <!-- Tower Title Pills rendered above arrows -->
        <rect x="30" y="38" width="78" height="14" rx="7" fill="#EEF2FF" stroke="#818CF8" stroke-width="0.9" />
        <text x="69" y="47.5" text-anchor="middle" font-size="7.6" font-weight="700" fill="#3730A3">Wan2.2-5B ×30</text>
        <rect x="191" y="38" width="80" height="14" rx="7" fill="#ECFDF5" stroke="#34D399" stroke-width="0.9" />
        <text x="231" y="47.5" text-anchor="middle" font-size="7.6" font-weight="700" fill="#065F46">Action ×30 (1B)</text>

        <!-- Shared KV Bridge -->
        <path d="M114 123 L184 123" stroke="#7C3AED" stroke-width="1.8" marker-end="url(#fw-arr-v)" />
        <rect x="128" y="96" width="44" height="17" rx="4" fill="#FFF1F2" stroke="#E11D48" stroke-dasharray="3 1.5" />
        <text x="150" y="107" text-anchor="middle" font-size="7" font-weight="800" fill="#BE123C">同层 K、V</text>

        <!-- Right 10-step Euler Loop -->
        <path d="M278 19 L302 19 Q308 19 308 25 L308 160 Q308 166 302 166 L278 166" fill="none" stroke="#10B981" stroke-width="1.5" stroke-dasharray="4 2.5" marker-end="url(#fw-arr-g)" />
      </svg>
    `;
  }

  if (modelId === 'ellsa') {
    return `
      <svg viewBox="0 0 320 190" class="cover-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <marker id="el-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#94A3B8" />
          </marker>
          <marker id="el-arr-v" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#7C3AED" />
          </marker>
          <marker id="el-arr-g" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#10B981" />
          </marker>
        </defs>

        <!-- Left Expert: Speech (LLaMA-3.1-8B) -->
        <rect x="14" y="48" width="110" height="98" rx="10" fill="#EEF2FF" stroke="#818CF8" stroke-dasharray="4 3" stroke-width="1.2" />
        <rect x="24" y="156" width="90" height="20" rx="5" fill="#DBEAFE" stroke="#2563EB" />
        <text x="69" y="169" text-anchor="middle" font-size="7.4" font-weight="700" fill="#1E40AF">👂 5Hz 语音听入</text>
        <rect x="24" y="112" width="90" height="22" rx="5" fill="#EDE9FE" stroke="#7C3AED" />
        <text x="69" y="126" text-anchor="middle" font-size="7.4" font-weight="700" fill="#5B21B6">SA-MoE 统一 Attn</text>
        <rect x="24" y="64" width="90" height="22" rx="5" fill="#E0E7FF" stroke="#6366F1" />
        <text x="69" y="78" text-anchor="middle" font-size="7.4" font-weight="700" fill="#3730A3">Speech SwiGLU</text>
        <rect x="24" y="8" width="90" height="22" rx="5" fill="#D1FAE5" stroke="#059669" />
        <text x="69" y="22" text-anchor="middle" font-size="7.3" font-weight="700" fill="#065F46">🗣️ CosyVoice2 播音</text>

        <!-- Right Expert: Action (UniVLA / Emu3) -->
        <rect x="174" y="48" width="114" height="98" rx="10" fill="#ECFDF5" stroke="#34D399" stroke-dasharray="4 3" stroke-width="1.2" />
        <rect x="184" y="156" width="94" height="20" rx="5" fill="#DBEAFE" stroke="#2563EB" />
        <text x="231" y="169" text-anchor="middle" font-size="7.4" font-weight="700" fill="#1E40AF">👀 1FPS 视觉帧</text>
        <rect x="184" y="112" width="94" height="22" rx="5" fill="#EDE9FE" stroke="#7C3AED" />
        <text x="231" y="126" text-anchor="middle" font-size="7.4" font-weight="700" fill="#5B21B6">SA-MoE 统一 Attn</text>
        <rect x="184" y="64" width="94" height="22" rx="5" fill="#D1FAE5" stroke="#10B981" />
        <text x="231" y="78" text-anchor="middle" font-size="7.4" font-weight="700" fill="#065F46">Action SwiGLU</text>
        <rect x="184" y="8" width="94" height="22" rx="5" fill="#FEF3C7" stroke="#F59E0B" />
        <text x="231" y="22" text-anchor="middle" font-size="7.3" font-weight="700" fill="#92400E">④ 生成动作编号</text>

        <path d="M69 156 L69 134 M69 112 L69 86 M69 64 L69 30" stroke="#94A3B8" stroke-width="1.2" marker-end="url(#el-arr)" />
        <path d="M231 156 L231 134 M231 112 L231 86 M231 64 L231 30" stroke="#94A3B8" stroke-width="1.2" marker-end="url(#el-arr)" />

        <!-- Expert Title Pills rendered above arrows -->
        <rect x="24" y="38" width="90" height="14" rx="7" fill="#EEF2FF" stroke="#818CF8" stroke-width="0.9" />
        <text x="69" y="47.5" text-anchor="middle" font-size="7.4" font-weight="700" fill="#3730A3">Speech · LLaMA ×32</text>
        <rect x="185" y="38" width="92" height="14" rx="7" fill="#ECFDF5" stroke="#34D399" stroke-width="0.9" />
        <text x="231" y="47.5" text-anchor="middle" font-size="7.4" font-weight="700" fill="#065F46">Action · UniVLA ×32</text>

        <path d="M114 19 H184" stroke="#7c3aed" marker-end="url(#el-arr-v)"/><text x="149" y="14" font-size="8" text-anchor="middle">文本在前</text>
        <path d="M114 119 L184 119" stroke="#7C3AED" stroke-width="1.6" marker-end="url(#el-arr-v)" />
        <path d="M184 127 L114 127" stroke="#7C3AED" stroke-width="1.6" marker-end="url(#el-arr-v)" />
        <rect x="128" y="92" width="44" height="17" rx="4" fill="#F5F3FF" stroke="#8B5CF6" />
        <text x="150" y="103" text-anchor="middle" font-size="7" font-weight="800" fill="#5B21B6">共享 KV</text>

        <!-- 1-second streaming loop -->
        <path d="M278 19 L302 19 Q308 19 308 25 L308 160 Q308 166 302 166 L278 166" fill="none" stroke="#10B981" stroke-width="1.5" stroke-dasharray="4 2.5" marker-end="url(#el-arr-g)" />
      </svg>
    `;
  }

  if (modelId === 'vit') {
    return `
      <svg viewBox="0 0 320 190" class="cover-svg cover-muted" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g transform="translate(24, 58)">
          <rect x="0" y="0" width="66" height="66" rx="6" fill="#F1F5F9" stroke="#94A3B8" stroke-width="1.2" />
          <line x1="22" y1="0" x2="22" y2="66" stroke="#CBD5E1" />
          <line x1="44" y1="0" x2="44" y2="66" stroke="#CBD5E1" />
          <line x1="0" y1="22" x2="66" y2="22" stroke="#CBD5E1" />
          <line x1="0" y1="44" x2="66" y2="44" stroke="#CBD5E1" />
          <text x="33" y="82" text-anchor="middle" font-size="8.5" font-weight="600" fill="#64748B">Image Patches</text>
        </g>
        <path d="M96 91 L122 91" stroke="#94A3B8" stroke-width="1.4" />
        <rect x="124" y="64" width="54" height="54" rx="8" fill="#EEF2FF" stroke="#A5B4FC" stroke-width="1.2" />
        <text x="151" y="88" text-anchor="middle" font-size="8.5" font-weight="700" fill="#4338CA">Linear</text>
        <text x="151" y="102" text-anchor="middle" font-size="8" fill="#6366F1">+ [CLS]</text>
        <path d="M178 91 L198 91" stroke="#94A3B8" stroke-width="1.4" />
        <rect x="200" y="48" width="96" height="86" rx="10" fill="#F8FAFC" stroke="#94A3B8" stroke-dasharray="4 3" stroke-width="1.2" />
        <text x="248" y="76" text-anchor="middle" font-size="9" font-weight="700" fill="#334155">Transformer</text>
        <text x="248" y="92" text-anchor="middle" font-size="9" font-weight="700" fill="#334155">Encoder ×L</text>
        <rect x="216" y="104" width="64" height="18" rx="4" fill="#FEF3C7" stroke="#FCD34D" />
        <text x="248" y="116" text-anchor="middle" font-size="8" font-weight="700" fill="#92400E">MLP Head</text>
      </svg>
    `;
  }

  return `
    <svg viewBox="0 0 320 190" class="cover-svg cover-muted" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="24" y="68" width="48" height="48" rx="8" fill="#F1F5F9" stroke="#94A3B8" stroke-dasharray="3 2" />
      <text x="48" y="95" text-anchor="middle" font-size="8.5" font-weight="700" fill="#64748B">x_T 噪声</text>
      <path d="M72 92 L98 92" stroke="#94A3B8" stroke-width="1.4" />
      <path d="M102 52 L134 52 L148 118 L172 118 L186 52 L218 52 L202 142 L118 142 Z" fill="#F5F3FF" stroke="#A78BFA" stroke-width="1.3" />
      <text x="160" y="132" text-anchor="middle" font-size="9" font-weight="700" fill="#5B21B6">U-Net ε_θ(x_t, t)</text>
      <path d="M134 72 L186 72" stroke="#C4B5FD" stroke-dasharray="3 2" stroke-width="1.2" />
      <path d="M214 92 L244 92" stroke="#94A3B8" stroke-width="1.4" />
      <rect x="248" y="68" width="48" height="48" rx="8" fill="#ECFDF5" stroke="#6EE7B7" />
      <text x="272" y="95" text-anchor="middle" font-size="8.5" font-weight="700" fill="#065F46">x_0 图像</text>
      <text x="160" y="166" text-anchor="middle" font-size="8.5" fill="#64748B">T 步迭代去噪采样</text>
    </svg>
  `;
}

export function renderBoardView() {
  const readyCount = MODEL_REGISTRY.filter((m) => m.status === 'ready').length;
  return `
    <div class="board-page">
      <div class="board-hero">
        <div>
          <h2 class="board-heading">模型图解画板 · Model Board</h2>
          <p class="board-sub">点击任意模型卡片进入：查看输入输出数据格式，切换「推理时序高亮图」与「训练 Forward + Loss 计算」，并透视每层输入/权重/偏置/斜率。</p>
        </div>
        <span class="board-count">${readyCount} 个完整可交互模型</span>
      </div>

      ${MODEL_GROUPS.map((group) => {
        const items = MODEL_REGISTRY.filter((m) => m.group === group.id);
        return `
          <section class="board-group">
            <div class="board-group-head">
              <div>
                <h3 class="board-group-title">${group.title}</h3>
                <p class="board-group-sub">${group.subtitle}</p>
              </div>
              <span class="pill ${group.id === 'embodied' ? 'pill-emerald' : group.id === 'multimodal' ? 'pill-rose' : 'pill-indigo'}">${items.length} 个模型</span>
            </div>

            <div class="model-board-grid">
              ${items
                .map((model) => {
                  const isReady = model.status === 'ready';
                  const isEmbodied = model.group === 'embodied' || model.group === 'multimodal';
                  return `
                    <article
                      class="model-block ${isReady ? 'is-ready' : 'is-planned'} ${isEmbodied ? 'is-embodied' : ''}"
                      data-open-model="${model.id}"
                      role="button"
                      tabindex="0"
                      aria-label="打开 ${model.name}"
                    >
                      <div class="block-cover">
                        ${renderCoverSvg(model.id)}
                      </div>

                      <div class="block-body">
                        <div class="block-title-row">
                          <div class="block-name-line">
                            <h3 class="block-name">${model.name}</h3>
                            <span class="cover-status-inline ${isEmbodied ? 'status-embodied' : isReady ? 'status-ready' : 'status-planned'}">
                              ${model.badge}
                            </span>
                          </div>
                          <span class="block-paper">${model.subtitle}</span>
                        </div>
                        <p class="block-desc">${model.summary}</p>
                        <div class="block-footer">
                          <span class="block-category">${model.category}</span>
                          ${
                            isReady
                              ? `<span class="block-cta">进入图解 ${icon('arrowRight', 14)}</span>`
                              : `<span class="block-soon">敬请期待</span>`
                          }
                        </div>
                      </div>
                    </article>
                  `;
                })
                .join('')}
            </div>
          </section>
        `;
      }).join('')}
    </div>
  `;
}
