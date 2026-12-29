// Color-coded Matrix Multiplication, Trainable Weight, Bias, and Slope (γ / ReLU) Visualizers
// Color Legend (strictly consistent across every module):
//   Input / Activation : Blue    (#2563EB / #DBEAFE)
//   Trainable Weight W : Amber   (#D97706 / #FEF3C7)
//   Trainable Bias b / Slope γ,β : Rose-Pink (#DB2777 / #FCE7F3)
//   Fixed Constant / No Params   : Slate     (#475569 / #F1F5F9)
//   Output Activation  : Emerald (#059669 / #D1FAE5)

import { esc } from './escape.js';

export function renderColorLegend() {
  return `
    <div class="math-color-legend">
      <span class="mcl-item"><i class="mcl-swatch sw-in"></i>输入/中间激活</span>
      <span class="mcl-item"><i class="mcl-swatch sw-w"></i>可训练权重 W</span>
      <span class="mcl-item"><i class="mcl-swatch sw-b"></i>可训练偏置 b / 斜率 γ,β</span>
      <span class="mcl-item"><i class="mcl-swatch sw-fix"></i>固定/无参数</span>
      <span class="mcl-item"><i class="mcl-swatch sw-out"></i>输出激活</span>
    </div>
  `;
}

// Helper: draw a neat mini matrix block with optional subtle grid cells inside SVG
function svgMatrix({ x, y, w, h, fill, stroke, textColor, label, shape, cols = 3, rows = 3 }) {
  const cellLines = [];
  for (let c = 1; c < cols; c++) {
    const lx = x + (w * c) / cols;
    cellLines.push(`<line x1="${lx.toFixed(1)}" y1="${y}" x2="${lx.toFixed(1)}" y2="${y + h}" stroke="${stroke}" stroke-opacity="0.28" stroke-width="0.8" />`);
  }
  for (let r = 1; r < rows; r++) {
    const ly = y + (h * r) / rows;
    cellLines.push(`<line x1="${x}" y1="${ly.toFixed(1)}" x2="${x + w}" y2="${ly.toFixed(1)}" stroke="${stroke}" stroke-opacity="0.28" stroke-width="0.8" />`);
  }
  const cx = x + w / 2;
  const cy = y + h / 2;
  return `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${fill}" stroke="${stroke}" stroke-width="1.4" />
      ${cellLines.join('')}
      <text x="${cx}" y="${cy + 3.5}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${textColor}">${esc(label)}</text>
      ${shape ? `<text x="${cx}" y="${y + h + 13}" text-anchor="middle" font-size="9" font-family="var(--font-mono)" fill="#64748B">${esc(shape)}</text>` : ''}
    </g>
  `;
}

// Helper: draw a thin pink bias bar (1 × dim)
function svgBiasBar({ x, y, w = 14, h = 44, label = 'b', shape = '' }) {
  const cx = x + w / 2;
  return `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#FCE7F3" stroke="#DB2777" stroke-width="1.4" />
      <text x="${cx}" y="${y + h / 2 + 3.5}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#9D174D">${esc(label)}</text>
      ${shape ? `<text x="${cx}" y="${y + h + 13}" text-anchor="middle" font-size="8.5" font-family="var(--font-mono)" fill="#BE185D">${esc(shape)}</text>` : ''}
    </g>
  `;
}

function svgOp(x, y, sym) {
  return `<text x="${x}" y="${y}" text-anchor="middle" font-size="13" font-weight="800" fill="#334155">${esc(sym)}</text>`;
}

// 1. Embedding Lookup Matrix Visualization
function renderEmbeddingViz(tLen = 4) {
  return `
    <div class="math-viz-card">
      <div class="mv-title">矩阵查表解剖：离散 ID → 可训练词表权重 W_emb（无 Bias）</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 460 118" class="math-svg">
        ${svgMatrix({ x: 12, y: 24, w: 54, h: 52, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: 'IDs', shape: `[${tLen}]`, cols: 1, rows: 4 })}
        <text x="92" y="47" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">按行索引</text>
        <path d="M 70 52 L 112 52" stroke="#64748B" stroke-width="1.5" marker-end="url(#mv-arr)" />

        <!-- Trainable Embedding Table with highlighted rows -->
        <g>
          <rect x="118" y="14" width="110" height="74" rx="6" fill="#FEF3C7" stroke="#D97706" stroke-width="1.5" />
          <rect x="120" y="24" width="106" height="9" fill="#F59E0B" opacity="0.45" />
          <rect x="120" y="44" width="106" height="9" fill="#F59E0B" opacity="0.45" />
          <rect x="120" y="64" width="106" height="9" fill="#F59E0B" opacity="0.45" />
          <text x="173" y="55" text-anchor="middle" font-size="11" font-weight="800" fill="#92400E">W_emb (可训练)</text>
          <text x="173" y="102" text-anchor="middle" font-size="9" font-family="var(--font-mono)" fill="#B45309">[V=37000 × 512]</text>
        </g>

        ${svgOp(244, 55, '×')}
        ${svgMatrix({ x: 258, y: 32, w: 52, h: 36, fill: '#F1F5F9', stroke: '#64748B', textColor: '#334155', label: '√512', shape: '固定缩放', cols: 1, rows: 1 })}
        ${svgOp(326, 55, '=')}
        ${svgMatrix({ x: 340, y: 24, w: 104, h: 52, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: 'E(x)', shape: `[${tLen} × 512]`, cols: 4, rows: 4 })}

        <defs>
          <marker id="mv-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 1 L7 4 L0 7 z" fill="#64748B" />
          </marker>
        </defs>
      </svg>
    </div>
  `;
}

// 2. Positional Encoding Visualization (Fixed Matrix Add, Zero Trainable Weights)
function renderPosEncViz(tLen = 4) {
  return `
    <div class="math-viz-card">
      <div class="mv-title">矩阵加法解剖：词嵌入 + 固定位置矩阵（无权重、无 Bias）</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 460 104" class="math-svg">
        ${svgMatrix({ x: 18, y: 20, w: 112, h: 52, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: '输入 E(x)', shape: `[${tLen} × 512]`, cols: 4, rows: 4 })}
        ${svgOp(150, 50, '+')}
        ${svgMatrix({ x: 170, y: 20, w: 118, h: 52, fill: '#F1F5F9', stroke: '#64748B', textColor: '#334155', label: 'PE (sin/cos 固定)', shape: `[${tLen} × 512] · 不可训练`, cols: 4, rows: 4 })}
        ${svgOp(308, 50, '=')}
        ${svgMatrix({ x: 328, y: 20, w: 114, h: 52, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: '带词序输入 X', shape: `[${tLen} × 512]`, cols: 4, rows: 4 })}
      </svg>
    </div>
  `;
}

// 3. Multi-Head Self-Attention (and Masked Self-Attention) — Full 3-Stage Matrix Multiplication Anatomy!
function renderSelfAttentionViz({ masked = false, tLen = 4 }) {
  const tLabel = String(tLen);
  return `
    <div class="math-viz-card mv-attention">
      <div class="mv-title">
        ${masked ? 'Masked Self-Attention' : 'Multi-Head Self-Attention'} 矩阵乘法解剖：4 组可训练 (W, b) + 2 次动态激活相乘
      </div>
      ${renderColorLegend()}

      <!-- Stage A: Linear Projections Q, K, V -->
      <div class="mv-stage-label">① 输入 X 分别乘以 3 套可训练权重 + 偏置，生成 Q / K / V（橙=权重，粉=Bias）</div>
      <svg viewBox="0 0 470 156" class="math-svg">
        <!-- Row 1: Q -->
        ${svgMatrix({ x: 8, y: 8, w: 58, h: 30, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: 'X', shape: '', cols: 3, rows: 2 })}
        ${svgOp(77, 27, '×')}
        ${svgMatrix({ x: 88, y: 6, w: 66, h: 34, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: 'W_Q', shape: '', cols: 3, rows: 3 })}
        ${svgOp(164, 27, '+')}
        ${svgBiasBar({ x: 174, y: 8, w: 28, h: 30, label: 'b_Q' })}
        ${svgOp(214, 27, '=')}
        ${svgMatrix({ x: 226, y: 8, w: 72, h: 30, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: `Q [${tLabel}×512]`, shape: '', cols: 3, rows: 2 })}
        <text x="310" y="26" font-size="9.5" fill="#475569">拆成 8 头 → [8, ${tLabel}, 64]</text>

        <!-- Row 2: K -->
        ${svgMatrix({ x: 8, y: 58, w: 58, h: 30, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: 'X', shape: '', cols: 3, rows: 2 })}
        ${svgOp(77, 77, '×')}
        ${svgMatrix({ x: 88, y: 56, w: 66, h: 34, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: 'W_K', shape: '', cols: 3, rows: 3 })}
        ${svgOp(164, 77, '+')}
        ${svgBiasBar({ x: 174, y: 58, w: 28, h: 30, label: 'b_K' })}
        ${svgOp(214, 77, '=')}
        ${svgMatrix({ x: 226, y: 58, w: 72, h: 30, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: `K [${tLabel}×512]`, shape: '', cols: 3, rows: 2 })}
        <text x="310" y="76" font-size="9.5" fill="#475569">同源输入 X，权重独立训练</text>

        <!-- Row 3: V -->
        ${svgMatrix({ x: 8, y: 108, w: 58, h: 30, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: 'X', shape: `[${tLabel}×512]`, cols: 3, rows: 2 })}
        ${svgOp(77, 127, '×')}
        ${svgMatrix({ x: 88, y: 106, w: 66, h: 34, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: 'W_V', shape: '[512×512]', cols: 3, rows: 3 })}
        ${svgOp(164, 127, '+')}
        ${svgBiasBar({ x: 174, y: 108, w: 28, h: 30, label: 'b_V', shape: '[512]' })}
        ${svgOp(214, 127, '=')}
        ${svgMatrix({ x: 226, y: 108, w: 72, h: 30, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: `V [${tLabel}×512]`, shape: `[${tLabel}×512]`, cols: 3, rows: 2 })}
        <text x="310" y="126" font-size="9.5" fill="#B45309" font-weight="600">← 这 3 组 W, b 参与梯度更新</text>
      </svg>

      <!-- Stage B: Scaled Dot-Product (Activation x Activation) -->
      <div class="mv-stage-label">② 缩放点积注意力：纯「蓝 × 蓝」激活矩阵相乘（此步无额外训练权重！）</div>
      <svg viewBox="0 0 492 98" class="math-svg">
        ${svgMatrix({ x: 8, y: 20, w: 54, h: 42, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: 'Q_h', shape: `[${tLabel}×64]`, cols: 3, rows: 3 })}
        ${svgOp(71, 44, '×')}
        ${svgMatrix({ x: 80, y: 16, w: 46, h: 50, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: 'K_hᵀ', shape: `[64×${tLabel}]`, cols: 2, rows: 3 })}

        <text x="168" y="${masked ? '27' : '33'}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#475569">÷ √64</text>
        ${masked ? `<text x="168" y="40" text-anchor="middle" font-size="8.5" font-weight="700" fill="#E11D48">+ Mask(-∞)</text>` : ''}
        <text x="168" y="${masked ? '54' : '50'}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#7C3AED">→ Softmax →</text>

        ${svgMatrix({ x: 212, y: 20, w: 56, h: 42, fill: '#EDE9FE', stroke: '#7C3AED', textColor: '#5B21B6', label: 'Attn A', shape: `[${tLabel}×${tLabel}]`, cols: 4, rows: 4 })}
        ${svgOp(279, 44, '×')}
        ${svgMatrix({ x: 290, y: 20, w: 56, h: 42, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: 'V_h', shape: `[${tLabel}×64]`, cols: 3, rows: 3 })}
        ${svgOp(357, 44, '=')}
        ${svgMatrix({ x: 368, y: 20, w: 116, h: 42, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: 'Concat(8头)', shape: `[${tLabel}×512]`, cols: 4, rows: 3 })}
      </svg>

      <!-- Stage C: Output Linear Projection W_O + b_O -->
      <div class="mv-stage-label">③ 输出融合投影：再乘第 4 个可训练权重 W_O + 偏置 b_O</div>
      <svg viewBox="0 0 470 88" class="math-svg">
        ${svgMatrix({ x: 10, y: 14, w: 96, h: 44, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: 'Concat(8头)', shape: `[${tLabel}×512]`, cols: 4, rows: 3 })}
        ${svgOp(120, 40, '×')}
        ${svgMatrix({ x: 134, y: 12, w: 78, h: 48, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: 'W_O', shape: '[512×512]', cols: 3, rows: 3 })}
        ${svgOp(226, 40, '+')}
        ${svgBiasBar({ x: 240, y: 14, w: 34, h: 44, label: 'b_O', shape: '[512]' })}
        ${svgOp(290, 40, '=')}
        ${svgMatrix({ x: 306, y: 14, w: 148, h: 44, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: 'MHA 输出', shape: `[${tLabel}×512]`, cols: 4, rows: 3 })}
      </svg>
    </div>
  `;
}

// 4. Cross-Attention — Explicit Q from Decoder/Action vs K, V from Encoder/VLM!
function renderCrossAttentionViz({
  tSrc = 4,
  tTgt = 1,
  qBox = 'H_dec (右)',
  kvBox = 'Mem_enc (左)',
  qHint = '提问方：当前译文',
  kHint = '被查方：原文索引',
  vHint = '被查方：原文语义',
  title = 'Cross-Attention 矩阵乘法解剖：Q 来自解码器，K/V 来自编码器记忆',
}) {
  return `
    <div class="math-viz-card mv-attention">
      <div class="mv-title">${esc(title)}</div>
      ${renderColorLegend()}

      <div class="mv-stage-label">① 双来源输入 × 3 套可训练投影权重 (W_Q, W_K, W_V) + Bias</div>
      <svg viewBox="0 0 470 150" class="math-svg">
        <!-- Q from Right Tower -->
        ${svgMatrix({ x: 8, y: 8, w: 80, h: 28, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: qBox, shape: '', cols: 3, rows: 2 })}
        ${svgOp(98, 26, '×')}
        ${svgMatrix({ x: 108, y: 6, w: 58, h: 32, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: 'W_Q', shape: '', cols: 3, rows: 3 })}
        ${svgOp(176, 26, '+')}
        ${svgBiasBar({ x: 186, y: 8, w: 26, h: 28, label: 'b_Q' })}
        ${svgOp(222, 26, '=')}
        ${svgMatrix({ x: 234, y: 8, w: 82, h: 28, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: `Q [${tTgt}×512]`, shape: '', cols: 3, rows: 2 })}
        <text x="326" y="25" font-size="9" fill="#047857" font-weight="700">${esc(qHint)}</text>

        <!-- K from Left Tower -->
        ${svgMatrix({ x: 8, y: 54, w: 80, h: 28, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: kvBox, shape: '', cols: 3, rows: 2 })}
        ${svgOp(98, 72, '×')}
        ${svgMatrix({ x: 108, y: 52, w: 58, h: 32, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: 'W_K', shape: '', cols: 3, rows: 3 })}
        ${svgOp(176, 72, '+')}
        ${svgBiasBar({ x: 186, y: 54, w: 26, h: 28, label: 'b_K' })}
        ${svgOp(222, 72, '=')}
        ${svgMatrix({ x: 234, y: 54, w: 82, h: 28, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: `K [${tSrc}×512]`, shape: '', cols: 3, rows: 2 })}
        <text x="326" y="71" font-size="9" fill="#4338CA" font-weight="700">${esc(kHint)}</text>

        <!-- V from Left Tower -->
        ${svgMatrix({ x: 8, y: 100, w: 80, h: 28, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: kvBox, shape: `[${tSrc}×512]`, cols: 3, rows: 2 })}
        ${svgOp(98, 118, '×')}
        ${svgMatrix({ x: 108, y: 98, w: 58, h: 32, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: 'W_V', shape: '[512×512]', cols: 3, rows: 3 })}
        ${svgOp(176, 118, '+')}
        ${svgBiasBar({ x: 186, y: 100, w: 26, h: 28, label: 'b_V', shape: '[512]' })}
        ${svgOp(222, 118, '=')}
        ${svgMatrix({ x: 234, y: 100, w: 82, h: 28, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: `V [${tSrc}×512]`, shape: `[${tSrc}×512]`, cols: 3, rows: 2 })}
        <text x="326" y="117" font-size="9" fill="#4338CA" font-weight="700">${esc(vHint)}</text>
      </svg>

      <div class="mv-stage-label">② 跨语言对齐矩阵乘 (Q_dec × K_encᵀ) → 加权 V_enc → 乘可训练 W_O + b_O</div>
      <svg viewBox="0 0 492 88" class="math-svg">
        ${svgMatrix({ x: 8, y: 16, w: 54, h: 38, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: 'Q_dec', shape: `[${tTgt}×64]`, cols: 2, rows: 2 })}
        ${svgOp(71, 39, '×')}
        ${svgMatrix({ x: 80, y: 14, w: 46, h: 42, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: 'K_encᵀ', shape: `[64×${tSrc}]`, cols: 2, rows: 2 })}
        <text x="159" y="32" text-anchor="middle" font-size="8" font-weight="700" fill="#475569">÷ √64</text>
        <text x="159" y="45" text-anchor="middle" font-size="8.2" font-weight="700" fill="#7C3AED">→ Softmax →</text>
        ${svgMatrix({ x: 194, y: 16, w: 52, h: 38, fill: '#EDE9FE', stroke: '#7C3AED', textColor: '#5B21B6', label: 'Align', shape: `[${tTgt}×${tSrc}]`, cols: 4, rows: 2 })}
        ${svgOp(256, 39, '×')}
        ${svgMatrix({ x: 266, y: 16, w: 48, h: 38, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: 'V_enc', shape: `[${tSrc}×64]`, cols: 2, rows: 2 })}
        ${svgOp(324, 39, '×')}
        ${svgMatrix({ x: 334, y: 14, w: 46, h: 42, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: 'W_O', shape: '权重', cols: 2, rows: 2 })}
        ${svgOp(388, 39, '+')}
        ${svgBiasBar({ x: 396, y: 16, w: 24, h: 38, label: 'b_O' })}
        ${svgOp(428, 39, '=')}
        ${svgMatrix({ x: 436, y: 16, w: 48, h: 38, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: 'Out', shape: `[${tTgt}×512]`, cols: 2, rows: 2 })}
      </svg>
    </div>
  `;
}

// 5. Add & LayerNorm — Explicitly visualizes Trainable Slope γ (scale) & Bias β (shift)!
function renderAddNormViz(tLen = 4) {
  return `
    <div class="math-viz-card">
      <div class="mv-title">Add &amp; LayerNorm 解剖：残差相加 + 归一化 + 可训练「斜率 γ」与「偏置 β」</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 470 172" class="math-svg">
        <!-- Row 1: Residual Add + Standardize -->
        ${svgMatrix({ x: 8, y: 12, w: 66, h: 42, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: '原输入 X', shape: `[${tLen}×512]`, cols: 3, rows: 2 })}
        ${svgOp(84, 37, '+')}
        ${svgMatrix({ x: 94, y: 12, w: 72, h: 42, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: '子层 F(X)', shape: `[${tLen}×512]`, cols: 3, rows: 2 })}
        <text x="202" y="31" text-anchor="middle" font-size="8.5" font-weight="700" fill="#475569">减均值 μ</text>
        <text x="202" y="43" text-anchor="middle" font-size="8.5" font-weight="700" fill="#475569">÷ 标准差 σ</text>
        <path d="M 170 35 L 232 35" stroke="#64748B" stroke-width="1.3" stroke-dasharray="3 2" />
        ${svgMatrix({ x: 238, y: 12, w: 62, h: 42, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: '标准 û', shape: 'μ=0, σ=1', cols: 3, rows: 2 })}

        <!-- Affine: × γ (slope) + β (bias) -->
        ${svgOp(310, 37, '⊙')}
        ${svgBiasBar({ x: 320, y: 12, w: 36, h: 42, label: '斜率 γ', shape: '[512]' })}
        ${svgOp(366, 37, '+')}
        ${svgBiasBar({ x: 376, y: 12, w: 36, h: 42, label: '偏置 β', shape: '[512]' })}
        ${svgOp(421, 37, '=')}
        ${svgMatrix({ x: 430, y: 12, w: 34, h: 42, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: 'Out', shape: '[512]', cols: 2, rows: 2 })}

        <!-- Mini Coordinate Plot explaining Slope γ and Bias β -->
        <g transform="translate(12, 76)">
          <rect x="0" y="0" width="446" height="86" rx="8" fill="#FDF2F8" stroke="#FBCFE8" stroke-width="1.2" />
          <!-- Small Axes -->
          <g transform="translate(16, 16)">
            <line x1="0" y1="46" x2="104" y2="46" stroke="#94A3B8" stroke-width="1" />
            <line x1="52" y1="2" x2="52" y2="54" stroke="#94A3B8" stroke-width="1" />
            <!-- Reference y = û (slope 1, bias 0) -->
            <line x1="12" y1="52" x2="92" y2="10" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="3 2" />
            <!-- Learned y = γ·û + β (steeper slope + upward shift) -->
            <line x1="16" y1="50" x2="88" y2="2" stroke="#DB2777" stroke-width="2.3" />
            <circle cx="52" cy="26" r="3" fill="#DB2777" />
            <text x="58" y="29" font-size="8.5" font-weight="700" fill="#BE185D">截距 β</text>
            <text x="72" y="12" font-size="8.5" font-weight="700" fill="#BE185D">斜率 γ</text>
            <text x="100" y="54" text-anchor="end" font-size="8" fill="#64748B">û</text>
          </g>
          <text x="134" y="22" font-size="10.2" font-weight="700" fill="#9D174D">为什么归一化后还要乘「斜率 γ」加「偏置 β」？</text>
          <text x="134" y="40" font-size="9.2" fill="#475569">• 强行拉成 μ=0、σ=1 可能压扁有用特征幅度；</text>
          <text x="134" y="56" font-size="9.2" fill="#475569">• 每通道配可训练斜率 γ (拉伸) 与偏置 β (平移)；</text>
          <text x="134" y="72" font-size="9.2" fill="#475569">• 共 512+512 参数，兼顾训练稳定与表达力。</text>
        </g>
      </svg>
    </div>
  `;
}

// 6. Feed-Forward Network (FFN) — 2-layer MatMul (W1+b1 -> ReLU slope -> W2+b2)
function renderFfnViz(tLen = 4) {
  return `
    <div class="math-viz-card">
      <div class="mv-title">FFN 两层矩阵乘法解剖：512 → 2048 (升维+ReLU斜率门控) → 512</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 470 162" class="math-svg">
        <!-- Layer 1: 512 -> 2048 -->
        <text x="8" y="13" font-size="9.5" font-weight="700" fill="#475569">① 升维线性层 + ReLU 激活</text>
        ${svgMatrix({ x: 8, y: 20, w: 54, h: 40, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: 'X', shape: `[${tLen}×512]`, cols: 2, rows: 2 })}
        ${svgOp(72, 44, '×')}
        ${svgMatrix({ x: 82, y: 18, w: 94, h: 44, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: 'W₁ (升维权重)', shape: '[512×2048]', cols: 5, rows: 3 })}
        ${svgOp(186, 44, '+')}
        ${svgBiasBar({ x: 196, y: 20, w: 32, h: 40, label: 'b₁', shape: '[2048]' })}

        <!-- ReLU Slope Box -->
        <g transform="translate(240, 20)">
          <rect x="0" y="0" width="76" height="40" rx="6" fill="#F1F5F9" stroke="#64748B" stroke-width="1.2" />
          <line x1="12" y1="28" x2="36" y2="28" stroke="#94A3B8" stroke-width="2" />
          <line x1="36" y1="28" x2="62" y2="8" stroke="#DB2777" stroke-width="2.2" />
          <text x="38" y="38" text-anchor="middle" font-size="8" font-weight="700" fill="#334155">ReLU (斜率 0/1)</text>
        </g>

        ${svgOp(326, 44, '=')}
        ${svgMatrix({ x: 336, y: 20, w: 124, h: 40, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: 'H (隐藏激活)', shape: `[${tLen}×2048]`, cols: 6, rows: 2 })}

        <!-- Layer 2: 2048 -> 512 -->
        <text x="8" y="92" font-size="9.5" font-weight="700" fill="#475569">② 降维线性层（提炼回 512 维）</text>
        ${svgMatrix({ x: 8, y: 98, w: 112, h: 40, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: 'H', shape: `[${tLen}×2048]`, cols: 6, rows: 2 })}
        ${svgOp(132, 122, '×')}
        ${svgMatrix({ x: 144, y: 96, w: 94, h: 44, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: 'W₂ (降维权重)', shape: '[2048×512]', cols: 3, rows: 4 })}
        ${svgOp(250, 122, '+')}
        ${svgBiasBar({ x: 262, y: 98, w: 32, h: 40, label: 'b₂', shape: '[512]' })}
        ${svgOp(308, 122, '=')}
        ${svgMatrix({ x: 322, y: 98, w: 138, h: 40, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: 'FFN 输出', shape: `[${tLen}×512]`, cols: 3, rows: 2 })}
      </svg>
    </div>
  `;
}

// 7. Linear LM Head + Softmax Output
function renderLinearSoftmaxViz(tLen = 1) {
  return `
    <div class="math-viz-card">
      <div class="mv-title">输出层解剖：隐藏状态 × 词表权重 W_out + b_out → Softmax 概率</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 470 100" class="math-svg">
        ${svgMatrix({ x: 8, y: 20, w: 68, h: 44, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: 'H_dec', shape: `[${tLen}×512]`, cols: 3, rows: 2 })}
        ${svgOp(86, 46, '×')}
        ${svgMatrix({ x: 96, y: 16, w: 92, h: 52, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: 'W_out', shape: '[512×37000]', cols: 5, rows: 3 })}
        ${svgOp(198, 46, '+')}
        ${svgBiasBar({ x: 208, y: 20, w: 34, h: 44, label: 'b_out', shape: '[37000]' })}
        ${svgOp(252, 46, '=')}
        ${svgMatrix({ x: 262, y: 20, w: 68, h: 44, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: 'Logits', shape: `[${tLen}×V]`, cols: 4, rows: 2 })}
        <text x="358" y="45" text-anchor="middle" font-size="8.5" font-weight="700" fill="#475569">Softmax→</text>
        ${svgMatrix({ x: 386, y: 20, w: 76, h: 44, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: '概率 P', shape: 'ΣP=1 (无参)', cols: 4, rows: 2 })}
      </svg>
    </div>
  `;
}

// Public dispatcher by module ID or microscope type
export function renderModuleMathViz(moduleOrType, opts = {}) {
  const { tSrc = 4, tTgt = 1 } = opts;

  switch (moduleOrType) {
    case 'src-input':
    case 'tgt-input':
    case 'src-embed':
    case 'tgt-embed':
    case 'embedding':
      return renderEmbeddingViz(opts.tLen ?? tSrc);

    case 'src-pos':
    case 'tgt-pos':
    case 'posenc':
      return renderPosEncViz(opts.tLen ?? tSrc);

    case 'enc-mha':
    case 'self_attn':
      return renderSelfAttentionViz({ masked: false, tLen: opts.tLen ?? tSrc });

    case 'dec-masked-mha':
    case 'causal_mask':
      return renderSelfAttentionViz({ masked: true, tLen: opts.tLen ?? tTgt });

    case 'enc-memory':
    case 'memory':
    case 'dec-cross-mha':
    case 'cross_attn':
    case 'cross_parallel':
      return renderCrossAttentionViz({ ...opts, tSrc, tTgt });

    case 'enc-norm1':
    case 'enc-norm2':
    case 'dec-norm1':
    case 'dec-norm2':
    case 'dec-norm3':
    case 'add_norm':
      return renderAddNormViz(opts.tLen ?? tSrc);

    case 'enc-ffn':
    case 'dec-ffn':
    case 'ffn':
      return renderFfnViz(opts.tLen ?? tSrc);

    case 'linear-proj':
    case 'softmax-out':
    case 'softmax':
    case 'all_probs':
      return renderLinearSoftmaxViz(opts.tLen ?? tTgt);

    default:
      return '';
  }
}

// Staircase Autoregressive Growing-Input Visualizer!
// Explicitly draws how the Decoder input elongates step-by-step:
//   t=1: [<BOS>] -> I
//   t=2: [<BOS>, I] -> love
//   t=3: [<BOS>, I, love] -> deep
//   t=4: [<BOS>, I, love, deep] -> learning
//   t=5: [<BOS>, I, love, deep, learning] -> <EOS>
export function renderAutoregressiveGrowthViz({ example, currentTurn }) {
  const allTargets = [...example.tgtTokens, '<EOS>'];
  const turnToStepIdx = [6, 10, 11, 12, 13]; // Maps t=1..5 -> Inference step indices (Steps 7, 11, 12, 13, 14)

  const rows = [1, 2, 3, 4, 5].map((turn) => {
    const inputSeq = ['<BOS>', ...example.tgtTokens.slice(0, turn - 1)];
    const predicted = allTargets[turn - 1];
    const isCurrent = turn === currentTurn;
    const isPast = currentTurn !== null && turn < currentTurn;
    const isFuture = currentTurn === null || turn > currentTurn;

    const rowCls = isCurrent ? 'ag-row is-current' : isPast ? 'ag-row is-past' : 'ag-row is-future';

    return `
      <div class="${rowCls}" data-goto-step="${turnToStepIdx[turn - 1]}" role="button" tabindex="0" title="跳转到自回归第 ${turn} 轮">
        <div class="ag-turn">
          <span class="ag-t-badge">t=${turn}</span>
          <code class="ag-shape">[1, ${turn}, 512]</code>
        </div>

        <div class="ag-seq-bar">
          ${inputSeq
            .map((tok, i) => {
              const isNewlyAppended = turn > 1 && i === inputSeq.length - 1;
              return `<span class="ag-tok ${isNewlyAppended ? 'ag-tok-new' : ''}">${esc(tok)}${isNewlyAppended && isCurrent ? '<i>新拼入</i>' : ''}</span>`;
            })
            .join('')}
        </div>

        <div class="ag-arrow-out">
          <span class="ag-dec-tag">Decoder</span>
          <span class="ag-arr">→</span>
          <span class="ag-pred ${predicted === '<EOS>' ? 'ag-pred-eos' : ''}">${esc(predicted)}</span>
          ${turn < 5 ? '<span class="ag-loop-hint" title="拼回下一轮输入末尾">↵ 拼回下轮</span>' : '<span class="ag-stop-hint">⏹ 停机</span>'}
        </div>
      </div>
    `;
  });

  return `
    <div class="ag-growth-card">
      <div class="ag-head">
        <div>
          <strong>自回归输入逐步延长轨迹（点击任意轮次可跳转）</strong>
          <span class="ag-sub">每轮把刚预测出的词拼回 Decoder 输入末尾，矩阵行数从 <code>1×512</code> 逐轮长到 <code>5×512</code></span>
        </div>
        ${currentTurn ? `<span class="pill pill-emerald">当前第 ${currentTurn} / 5 轮</span>` : '<span class="pill pill-slate">待进入 Decoder 阶段</span>'}
      </div>
      <div class="ag-staircase">
        ${rows.join('')}
      </div>
    </div>
  `;
}
