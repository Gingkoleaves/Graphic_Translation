import {ellsaStep} from './EllsaOrder.js';
import { fastLab } from './FastActionLab.js';
import { fastWamDetail } from './FastWamDiagram.js';
import { oraDetail } from './OraDiagram.js';
import { duoDetail } from './DuoDiagram.js';
// Color-coded Matrix / Kernel / Weight / Bias / Slope Visualizers for Foundational Models (MLP, CNN, RNN, ResNet)
// Shares the exact same 5-color legend as Transformer's ModuleMathViz.js!

import { esc } from './escape.js';
import { renderColorLegend, renderModuleMathViz } from './ModuleMathViz.js';
import { renderEmbodiedMathViz } from './EmbodiedMathViz.js';

function svgMatrix({ x, y, w, h, fill, stroke, textColor, label, shape, cols = 3, rows = 3 }) {
  const lines = [];
  for (let c = 1; c < cols; c++) {
    const lx = x + (w * c) / cols;
    lines.push(`<line x1="${lx.toFixed(1)}" y1="${y}" x2="${lx.toFixed(1)}" y2="${y + h}" stroke="${stroke}" stroke-opacity="0.26" stroke-width="0.8" />`);
  }
  for (let r = 1; r < rows; r++) {
    const ly = y + (h * r) / rows;
    lines.push(`<line x1="${x}" y1="${ly.toFixed(1)}" x2="${x + w}" y2="${ly.toFixed(1)}" stroke="${stroke}" stroke-opacity="0.26" stroke-width="0.8" />`);
  }
  const cx = x + w / 2;
  const cy = y + h / 2;
  return `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${fill}" stroke="${stroke}" stroke-width="1.4" />
      ${lines.join('')}
      <text x="${cx}" y="${cy + 3.5}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${textColor}">${esc(label)}</text>
      ${shape ? `<text x="${cx}" y="${y + h + 13}" text-anchor="middle" font-size="9" font-family="var(--font-mono)" fill="#64748B">${esc(shape)}</text>` : ''}
    </g>
  `;
}

function svgBias({ x, y, w = 32, h = 42, label = 'b', shape = '' }) {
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

// 1. Generic Fully-Connected Linear Layer (X × W + b = Z)
function renderLinearViz({ inLabel = 'X', inShape = '[1×4]', wLabel = 'W₁', wShape = '[4×8]', bLabel = 'b₁', bShape = '[8]', outLabel = 'Z₁', outShape = '[1×8]', title = '全连接矩阵乘法：输入 × 可训练权重 W + 偏置 b' }) {
  return `
    <div class="math-viz-card">
      <div class="mv-title">${esc(title)}</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 470 100" class="math-svg">
        ${svgMatrix({ x: 10, y: 18, w: 72, h: 46, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: inLabel, shape: inShape, cols: 4, rows: 2 })}
        ${svgOp(96, 45, '×')}
        ${svgMatrix({ x: 110, y: 14, w: 94, h: 54, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: wLabel, shape: wShape, cols: 4, rows: 3 })}
        ${svgOp(218, 45, '+')}
        ${svgBias({ x: 232, y: 18, w: 42, h: 46, label: bLabel, shape: bShape })}
        ${svgOp(288, 45, '=')}
        ${svgMatrix({ x: 304, y: 18, w: 152, h: 46, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: outLabel, shape: outShape, cols: 5, rows: 2 })}
      </svg>
    </div>
  `;
}

// 2. ReLU Activation Slope Visualizer (Zero Trainable Params, Slope 0 vs Slope 1)
function renderReluViz({ shape = '[1×8]' }) {
  return `
    <div class="math-viz-card">
      <div class="mv-title">ReLU 非线性激活：无训练参数 · 靠「分段斜率 (0 / 1)」打破纯线性</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 496 116" class="math-svg">
        ${svgMatrix({ x: 8, y: 26, w: 72, h: 46, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: '输入 Z', shape, cols: 4, rows: 2 })}
        ${svgOp(95, 53, '→')}

        <!-- ReLU Coordinate Plot -->
        <g transform="translate(110, 10)">
          <rect x="0" y="0" width="260" height="94" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.2" />
          <g transform="translate(12, 12)">
            <line x1="0" y1="54" x2="104" y2="54" stroke="#94A3B8" stroke-width="1" />
            <line x1="52" y1="4" x2="52" y2="66" stroke="#94A3B8" stroke-width="1" />
            <!-- x < 0: flat slope 0 -->
            <line x1="6" y1="54" x2="52" y2="54" stroke="#64748B" stroke-width="2.5" />
            <!-- x > 0: slope 1 -->
            <line x1="52" y1="54" x2="96" y2="10" stroke="#DB2777" stroke-width="2.8" />
            <circle cx="52" cy="54" r="3" fill="#DB2777" />
            <text x="27" y="45" text-anchor="middle" font-size="8.2" font-weight="700" fill="#475569">斜率 = 0</text>
            <text x="72" y="14" text-anchor="middle" font-size="8.2" font-weight="700" fill="#BE185D">斜率 = 1</text>
          </g>
          <text x="128" y="27" font-size="9.8" font-weight="800" fill="#334155">ReLU(z) = max(0, z)</text>
          <text x="128" y="46" font-size="8.8" fill="#475569">• 负数归零（过滤噪声）</text>
          <text x="128" y="62" font-size="8.8" fill="#475569">• 正数斜率=1，防梯度消失</text>
          <text x="128" y="78" font-size="8.8" fill="#64748B">• 无可训练参数</text>
        </g>

        ${svgOp(385, 53, '→')}
        ${svgMatrix({ x: 400, y: 26, w: 88, h: 46, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: '激活 H', shape, cols: 4, rows: 2 })}
      </svg>
    </div>
  `;
}

// 3. Conv2d Sliding Kernel + Bias Visualizer (Blue Patch ∗ Amber 3x3 Kernel + Pink Scalar b = Green Feature Cell)
function renderConv2dViz({ inShape = '[1×28×28]', kernelShape = '[6×1×3×3]', bShape = '[6]', outShape = '[6×26×26]', title = '2D 卷积解剖：局部蓝色像素窗 ∗ 橙色 3×3 共享卷积核 + 粉色标量 Bias' }) {
  return `
    <div class="math-viz-card">
      <div class="mv-title">${esc(title)}</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 470 132" class="math-svg">
        <!-- 5x5 Input Pixel Patch with highlighted 3x3 receptive field -->
        <g transform="translate(14, 14)">
          <rect x="0" y="0" width="80" height="80" rx="5" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.4" />
          ${[16, 32, 48, 64]
            .map(
              (p) =>
                `<line x1="${p}" y1="0" x2="${p}" y2="80" stroke="#2563EB" stroke-opacity="0.22" /><line x1="0" y1="${p}" x2="80" y2="${p}" stroke="#2563EB" stroke-opacity="0.22" />`
            )
            .join('')}
          <!-- Highlighted 3x3 sliding window -->
          <rect x="16" y="16" width="48" height="48" fill="#93C5FD" fill-opacity="0.55" stroke="#1D4ED8" stroke-width="2" />
          <text x="40" y="43" text-anchor="middle" font-size="9" font-weight="800" fill="#1E3A8A">3×3 窗</text>
          <text x="40" y="96" text-anchor="middle" font-size="8.8" font-family="var(--font-mono)" fill="#64748B">输入 ${esc(inShape)}</text>
        </g>

        ${svgOp(110, 58, '∗')}

        <!-- 3x3 Trainable Kernel (Amber) -->
        <g transform="translate(126, 22)">
          <rect x="0" y="0" width="66" height="66" rx="5" fill="#FEF3C7" stroke="#D97706" stroke-width="1.6" />
          <line x1="22" y1="0" x2="22" y2="66" stroke="#D97706" stroke-opacity="0.35" />
          <line x1="44" y1="0" x2="44" y2="66" stroke="#D97706" stroke-opacity="0.35" />
          <line x1="0" y1="22" x2="66" y2="22" stroke="#D97706" stroke-opacity="0.35" />
          <line x1="0" y1="44" x2="66" y2="44" stroke="#D97706" stroke-opacity="0.35" />
          ${[
            ['+1', '0', '-1'],
            ['+2', '0', '-2'],
            ['+1', '0', '-1'],
          ]
            .map((row, r) =>
              row
                .map(
                  (v, c) =>
                    `<text x="${11 + c * 22}" y="${14 + r * 22}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#92400E">${v}</text>`
                )
                .join('')
            )
            .join('')}
          <text x="33" y="84" text-anchor="middle" font-size="8.8" font-family="var(--font-mono)" fill="#B45309">核 K ${esc(kernelShape)}</text>
          <text x="33" y="97" text-anchor="middle" font-size="8" font-weight="700" fill="#D97706">全图共享可训练</text>
        </g>

        ${svgOp(208, 58, '+')}
        ${svgBias({ x: 222, y: 32, w: 34, h: 44, label: 'b_c', shape: bShape })}
        ${svgOp(272, 58, '=')}

        <!-- Output Feature Map (Green) -->
        <g transform="translate(288, 18)">
          <rect x="0" y="0" width="72" height="72" rx="5" fill="#D1FAE5" stroke="#059669" stroke-width="1.5" />
          ${[18, 36, 54]
            .map(
              (p) =>
                `<line x1="${p}" y1="0" x2="${p}" y2="72" stroke="#059669" stroke-opacity="0.26" /><line x1="0" y1="${p}" x2="72" y2="${p}" stroke="#059669" stroke-opacity="0.26" />`
            )
            .join('')}
          <rect x="18" y="18" width="18" height="18" fill="#10B981" fill-opacity="0.55" stroke="#047857" stroke-width="1.6" />
          <text x="27" y="30" text-anchor="middle" font-size="8.5" font-weight="800" fill="#064E3B">y</text>
          <text x="36" y="89" text-anchor="middle" font-size="8.8" font-family="var(--font-mono)" fill="#047857">特征图 ${esc(outShape)}</text>
        </g>

        <!-- Plain Note -->
        <g transform="translate(372, 22)">
          <text x="0" y="14" font-size="9.5" font-weight="700" fill="#334155">逐格点积求和</text>
          <text x="0" y="32" font-size="8.8" fill="#475569">y = Σ(像素×K) + b</text>
          <text x="0" y="50" font-size="8.5" fill="#B45309">每个卷积核只占</text>
          <text x="0" y="64" font-size="8.5" fill="#B45309">9 个权重 + 1 个 b！</text>
        </g>
      </svg>
    </div>
  `;
}

// 4. MaxPool 2x2 (Zero Trainable Parameters)
function renderMaxPoolViz({ inShape = '[6×26×26]', outShape = '[6×13×13]' }) {
  const vals = [
    [1.2, 0.4, 0.1, 0.8],
    [0.3, 2.9, 1.5, 0.2],
    [0.6, 1.1, 0.9, 3.4],
    [2.1, 0.5, 0.7, 1.8],
  ];
  return `
    <div class="math-viz-card">
      <div class="mv-title">2×2 最大池化 (MaxPool)：每 4 格取最大值下采样（零可训练参数！）</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 470 118" class="math-svg">
        <!-- 4x4 Blue Input -->
        <g transform="translate(22, 12)">
          <rect x="0" y="0" width="88" height="88" rx="5" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.4" />
          <line x1="44" y1="0" x2="44" y2="88" stroke="#1D4ED8" stroke-width="1.6" stroke-dasharray="3 2" />
          <line x1="0" y1="44" x2="88" y2="44" stroke="#1D4ED8" stroke-width="1.6" stroke-dasharray="3 2" />
          ${vals
            .map((row, r) =>
              row
                .map((v, c) => {
                  const isMax = (r === 1 && c === 1) || (r === 1 && c === 2) || (r === 3 && c === 0) || (r === 2 && c === 3);
                  return `<text x="${11 + c * 22}" y="${15 + r * 22}" text-anchor="middle" font-size="8.5" font-weight="${isMax ? '800' : '500'}" fill="${isMax ? '#1D4ED8' : '#64748B'}">${v}</text>`;
                })
                .join('')
            )
            .join('')}
          <text x="44" y="103" text-anchor="middle" font-size="8.8" font-family="var(--font-mono)" fill="#64748B">${esc(inShape)}</text>
        </g>

        <g transform="translate(132, 34)">
          <rect x="0" y="0" width="114" height="40" rx="8" fill="#F1F5F9" stroke="#64748B" stroke-width="1.2" />
          <text x="57" y="17" text-anchor="middle" font-size="9.5" font-weight="800" fill="#334155">max(2×2 窗口)</text>
          <text x="57" y="32" text-anchor="middle" font-size="8.5" fill="#64748B">无权重 · 无 Bias</text>
        </g>

        ${svgOp(264, 58, '=')}

        <!-- 2x2 Green Output -->
        <g transform="translate(284, 24)">
          <rect x="0" y="0" width="64" height="64" rx="5" fill="#D1FAE5" stroke="#059669" stroke-width="1.5" />
          <line x1="32" y1="0" x2="32" y2="64" stroke="#059669" stroke-opacity="0.4" />
          <line x1="0" y1="32" x2="64" y2="32" stroke="#059669" stroke-opacity="0.4" />
          <text x="16" y="20" text-anchor="middle" font-size="10" font-weight="800" fill="#065F46">2.9</text>
          <text x="48" y="20" text-anchor="middle" font-size="10" font-weight="800" fill="#065F46">1.5</text>
          <text x="16" y="52" text-anchor="middle" font-size="10" font-weight="800" fill="#065F46">2.1</text>
          <text x="48" y="52" text-anchor="middle" font-size="10" font-weight="800" fill="#065F46">3.4</text>
          <text x="32" y="81" text-anchor="middle" font-size="8.8" font-family="var(--font-mono)" fill="#047857">${esc(outShape)}</text>
        </g>

        <text x="364" y="48" font-size="9.2" font-weight="700" fill="#334155">高宽减半 (÷2)</text>
        <text x="364" y="66" font-size="8.6" fill="#475569">保留最强激活特征，</text>
        <text x="364" y="80" font-size="8.6" fill="#475569">抗微小平移抖动！</text>
      </svg>
    </div>
  `;
}

// 5. Flatten (Zero Trainable Params)
function renderFlattenViz({ inShape = '[6×13×13]', outShape = '[1×1014]' }) {
  return `
    <div class="math-viz-card">
      <div class="mv-title">Flatten 展平层：3D 特征图拉直成 1D 向量（仅重排内存，无训练参数）</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 470 96" class="math-svg">
        ${svgMatrix({ x: 18, y: 18, w: 88, h: 52, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: '3D 特征图', shape: inShape, cols: 4, rows: 3 })}
        <g transform="translate(128, 26)">
          <rect x="0" y="0" width="96" height="36" rx="7" fill="#F1F5F9" stroke="#64748B" stroke-width="1.2" />
          <text x="48" y="16" text-anchor="middle" font-size="9.5" font-weight="700" fill="#334155">reshape 展平</text>
          <text x="48" y="29" text-anchor="middle" font-size="8" fill="#64748B">无权重 · 无 Bias</text>
        </g>
        ${svgOp(240, 48, '→')}
        ${svgMatrix({ x: 256, y: 30, w: 196, h: 28, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: '1D 特征长向量', shape: outShape, cols: 8, rows: 1 })}
      </svg>
    </div>
  `;
}

// 6. RNN Shared Cell: h_t = tanh(x_t·W_x + h_{t-1}·W_h + b) + tanh Slope Saturation Curve!
function renderRnnCellViz({ stepT = 1, word = '这' }) {
  return `
    <div class="math-viz-card">
      <div class="mv-title">RNN 单元解剖 (t=${stepT}「${esc(word)}」)：双矩阵乘 (时间共享 W_x, W_h) + Bias + tanh 斜率</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 486 178" class="math-svg">
        <!-- Row 1: x_t * W_x + h_{t-1} * W_h + b -->
        ${svgMatrix({ x: 8, y: 12, w: 54, h: 38, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: `x_${stepT}`, shape: '[1×64]', cols: 2, rows: 2 })}
        ${svgOp(70, 35, '×')}
        ${svgMatrix({ x: 78, y: 10, w: 58, h: 42, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: 'W_x', shape: '[64×128]', cols: 3, rows: 2 })}
        ${svgOp(146, 35, '+')}
        ${svgMatrix({ x: 156, y: 12, w: 62, h: 38, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: `h_${stepT - 1}`, shape: '[1×128]', cols: 3, rows: 2 })}
        ${svgOp(228, 35, '×')}
        ${svgMatrix({ x: 238, y: 10, w: 62, h: 42, fill: '#FEF3C7', stroke: '#D97706', textColor: '#92400E', label: 'W_h', shape: '[128×128]', cols: 3, rows: 3 })}
        ${svgOp(310, 35, '+')}
        ${svgBias({ x: 320, y: 12, w: 30, h: 38, label: 'b_h', shape: '[128]' })}
        ${svgOp(361, 35, '→')}
        <rect x="372" y="16" width="44" height="30" rx="6" fill="#FCE7F3" stroke="#DB2777" stroke-width="1.3" />
        <text x="394" y="34.5" text-anchor="middle" font-size="9.5" font-weight="800" fill="#9D174D">tanh</text>
        ${svgOp(426, 35, '=')}
        ${svgMatrix({ x: 436, y: 12, w: 42, h: 38, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: `h_${stepT}`, shape: '[1×128]', cols: 2, rows: 2 })}

        <!-- Row 2: tanh S-curve & Slope explanation -->
        <g transform="translate(10, 76)">
          <rect x="0" y="0" width="466" height="92" rx="8" fill="#FDF2F8" stroke="#FBCFE8" stroke-width="1.2" />
          <g transform="translate(14, 14)">
            <line x1="0" y1="32" x2="112" y2="32" stroke="#94A3B8" stroke-width="1" />
            <line x1="56" y1="2" x2="56" y2="62" stroke="#94A3B8" stroke-width="1" />
            <!-- Smooth tanh S-curve -->
            <path d="M 6 56 C 28 56, 40 52, 56 32 C 72 12, 84 8, 106 8" fill="none" stroke="#DB2777" stroke-width="2.4" />
            <circle cx="56" cy="32" r="3" fill="#DB2777" />
            <text x="62" y="45" font-size="8" font-weight="700" fill="#BE185D">中心斜率=1</text>
            <text x="86" y="18" text-anchor="middle" font-size="7.5" fill="#64748B">两端斜率→0</text>
          </g>
          <text x="142" y="23" font-size="10" font-weight="800" fill="#9D174D">关键直觉：权重共享 &amp; tanh 斜率导致梯度消失</text>
          <text x="142" y="42" font-size="9.2" fill="#475569">• 无论读到第几个词，都复用同一份橙色权重 W_x、W_h 与偏置 b_h；</text>
          <text x="142" y="58" font-size="9.2" fill="#475569">• tanh 导数 (斜率) 恒 ≤ 1，两端饱和趋近 0；</text>
          <text x="142" y="74" font-size="9.2" fill="#475569">• 反向传播跨多步连乘小数斜率 → 远距离词梯度衰减消失！</text>
        </g>
      </svg>
    </div>
  `;
}

// 7. BatchNorm (γ slope & β bias — ResNet)
function renderBatchNormViz({ shape = '[64×56×56]' }) {
  return `
    <div class="math-viz-card">
      <div class="mv-title">BatchNorm 解剖：跨 Batch 标准化 + 逐通道可训练「斜率 γ」与「偏置 β」</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 470 164" class="math-svg">
        ${svgMatrix({ x: 8, y: 12, w: 84, h: 42, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: 'Conv 特征图', shape, cols: 3, rows: 2 })}
        <text x="134" y="30" text-anchor="middle" font-size="8.5" font-weight="700" fill="#475569">减 Batch 均值 μ_B</text>
        <text x="134" y="42" text-anchor="middle" font-size="8.5" font-weight="700" fill="#475569">÷ Batch 标准差 σ_B</text>
        <path d="M 96 34 L 172 34" stroke="#64748B" stroke-width="1.3" stroke-dasharray="3 2" />
        ${svgMatrix({ x: 178, y: 12, w: 72, h: 42, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: '标准 x̂', shape: 'μ=0, σ=1', cols: 3, rows: 2 })}

        ${svgOp(262, 37, '⊙')}
        ${svgBias({ x: 274, y: 12, w: 40, h: 42, label: '斜率 γ', shape: '[C=64]' })}
        ${svgOp(326, 37, '+')}
        ${svgBias({ x: 338, y: 12, w: 40, h: 42, label: '偏置 β', shape: '[C=64]' })}
        ${svgOp(390, 37, '=')}
        ${svgMatrix({ x: 402, y: 12, w: 58, h: 42, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: 'BN 输出', shape, cols: 2, rows: 2 })}

        <!-- Mini affine slope + bias plot -->
        <g transform="translate(12, 74)">
          <rect x="0" y="0" width="446" height="80" rx="8" fill="#FDF2F8" stroke="#FBCFE8" stroke-width="1.2" />
          <g transform="translate(16, 12)">
            <line x1="0" y1="44" x2="100" y2="44" stroke="#94A3B8" stroke-width="1" />
            <line x1="50" y1="2" x2="50" y2="54" stroke="#94A3B8" stroke-width="1" />
            <line x1="10" y1="50" x2="90" y2="10" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="3 2" />
            <line x1="16" y1="48" x2="84" y2="2" stroke="#DB2777" stroke-width="2.3" />
            <circle cx="50" cy="25" r="3" fill="#DB2777" />
            <text x="56" y="28" font-size="8.5" font-weight="700" fill="#BE185D">截距 β</text>
            <text x="68" y="12" font-size="8.5" font-weight="700" fill="#BE185D">斜率 γ</text>
          </g>
          <text x="134" y="22" font-size="10" font-weight="800" fill="#9D174D">BN 与 LayerNorm 的共同点：都靠「斜率 γ + 偏置 β」恢复表达力</text>
          <text x="134" y="40" font-size="9.2" fill="#475569">• 每个卷积通道独享 1 个可训练斜率 γ (缩放方差) 与 1 个偏置 β (平移均值)；</text>
          <text x="134" y="56" font-size="9.2" fill="#475569">• 推理时固定使用训练期滑动平均统计的均值与方差，保证单张图也能稳定预测。</text>
        </g>
      </svg>
    </div>
  `;
}

// 8. ResNet Residual Merge: Y = F(X) + X (Identity Gradient Highway)
function renderResidualAddViz({ shape = '[64×56×56]' }) {
  return `
    <div class="math-viz-card">
      <div class="mv-title">残差汇合 Y = F(X) + X：零额外权重，为梯度打通 "+1" 高速路！</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 470 116" class="math-svg">
        ${svgMatrix({ x: 10, y: 16, w: 94, h: 46, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: '主路残差 F(X)', shape, cols: 3, rows: 2 })}
        ${svgOp(118, 43, '+')}
        ${svgMatrix({ x: 132, y: 16, w: 96, h: 46, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: 'Skip 原输入 X', shape: '恒等映射(斜率=1)', cols: 3, rows: 2 })}
        ${svgOp(242, 43, '=')}
        ${svgMatrix({ x: 256, y: 16, w: 92, h: 46, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: '输出 Y', shape, cols: 3, rows: 2 })}

        <g transform="translate(358, 14)">
          <rect x="0" y="0" width="102" height="58" rx="8" fill="#FFF1F2" stroke="#FDA4AF" stroke-width="1.2" />
          <text x="51" y="18" text-anchor="middle" font-size="9.2" font-weight="800" fill="#9F1239">反向传播求导</text>
          <text x="51" y="34" text-anchor="middle" font-size="8.8" font-family="var(--font-mono)" fill="#BE123C">∂Y/∂X = 1 + ∂F/∂X</text>
          <text x="51" y="49" text-anchor="middle" font-size="8" fill="#9F1239">自带 +1 恒等通道!</text>
        </g>

        <text x="235" y="96" text-anchor="middle" font-size="9.5" font-weight="600" fill="#475569">
          即使深层 F(X) 的权重梯度很小，总梯度仍可沿 Skip 捷径「× 1」无损直达最浅层！
        </text>
      </svg>
    </div>
  `;
}

// 9. Softmax Classification Head
function renderSoftmaxHeadViz({ inShape = '[1×3]', classes = 3 }) {
  return `
    <div class="math-viz-card">
      <div class="mv-title">Softmax 概率归一化：Logits → 加和为 100% 的分类概率（无训练参数）</div>
      ${renderColorLegend()}
      <svg viewBox="0 0 470 92" class="math-svg">
        ${svgMatrix({ x: 16, y: 16, w: 108, h: 44, fill: '#DBEAFE', stroke: '#2563EB', textColor: '#1E40AF', label: '原始打分 Logits', shape: inShape, cols: Math.min(5, classes), rows: 1 })}
        <g transform="translate(144, 20)">
          <rect x="0" y="0" width="136" height="36" rx="7" fill="#F1F5F9" stroke="#64748B" stroke-width="1.2" />
          <text x="68" y="16" text-anchor="middle" font-size="9.2" font-weight="800" fill="#334155">exp(z_i) / Σ exp(z_j)</text>
          <text x="68" y="29" text-anchor="middle" font-size="8" fill="#64748B">无训练参数 · 单调保序</text>
        </g>
        ${svgOp(298, 42, '=')}
        ${svgMatrix({ x: 316, y: 16, w: 136, h: 44, fill: '#D1FAE5', stroke: '#059669', textColor: '#065F46', label: '分类概率 P', shape: `ΣP = 1.00 (${classes}类)`, cols: Math.min(5, classes), rows: 1 })}
      </svg>
    </div>
  `;
}

// Dispatcher for foundational & frontier model math specs
export function renderBasicMathViz(spec) {
  if (!spec) return '';
  switch (spec.kind) {
    case 'linear':
      return renderLinearViz(spec);
    case 'relu':
      return renderReluViz(spec);
    case 'conv2d':
      return renderConv2dViz(spec);
    case 'maxpool':
      return renderMaxPoolViz(spec);
    case 'flatten':
      return renderFlattenViz(spec);
    case 'rnn_cell':
      return renderRnnCellViz(spec);
    case 'batchnorm':
      return renderBatchNormViz(spec);
    case 'residual_add':
      return renderResidualAddViz(spec);
    case 'softmax':
      return renderSoftmaxHeadViz(spec);
    case 'ellsa-step': return ellsaStep(spec);
    case 'fast-action': return fastLab(spec.view);
    case 'fw-op': return fastWamDetail(spec);
    case 'ora-operation': return oraDetail(spec);
    case 'self_attn':
      return renderModuleMathViz('enc-mha', { tLen: spec.tLen ?? 4 });
    case 'masked_attn':
      return renderModuleMathViz('dec-masked-mha', { tLen: spec.tLen ?? 5, tTgt: spec.tLen ?? 5 });
    case 'cross_attn':
      return renderModuleMathViz('dec-cross-mha', { ...spec, tSrc: spec.tSrc ?? 4, tTgt: spec.tTgt ?? 5 });
    case 'add_norm':
      return renderModuleMathViz('enc-norm1', { tLen: spec.tLen ?? 4 });
    case 'ffn':
      return renderModuleMathViz('enc-ffn', { tLen: spec.tLen ?? 4 });
    case 'linear_softmax':
      return renderModuleMathViz('linear-proj', { tLen: spec.tLen ?? 1, tTgt: spec.tLen ?? 1 });
    case 'duo': return duoDetail(spec);
    default:
      return renderEmbodiedMathViz(spec);
  }
}
