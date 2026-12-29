// Interactive publication-grade SVG Transformer Architecture Diagram
// Supports 3 modes:
//   - 'overview': all blocks crisp & selectable; clicking/hovering inspects plain-language details
//   - 'inference': chronological highlighting of active blocks, pulsing glow, animated flowing data edges, live token chips
//   - 'backprop': visualizes reverse gradient flow from Loss down through Decoder, Residual highways, and Cross-Attention into Encoder

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const NODE_LAYOUT = [
  // Encoder column (left, x=80..294)
  { id: 'src-input', x: 80, y: 706, w: 214, h: 44, title: '源文本输入 & 分词', sub: 'Input Tokens', theme: 'io' },
  { id: 'src-embed', x: 80, y: 642, w: 214, h: 38, title: '词嵌入 (Embedding)', sub: '[1, 4] → [1, 4, 512]', theme: 'encoder' },
  { id: 'src-pos', x: 80, y: 580, w: 214, h: 36, title: '+ 位置编码 (Positional Enc)', sub: '注入词序波形', theme: 'encoder' },
  { id: 'enc-mha', x: 80, y: 482, w: 214, h: 48, title: 'Multi-Head Self-Attention', sub: '多头自注意力 · Q/K/V 同源', theme: 'attention' },
  { id: 'enc-norm1', x: 80, y: 432, w: 214, h: 28, title: 'Add & Norm', sub: '', theme: 'norm' },
  { id: 'enc-ffn', x: 80, y: 350, w: 214, h: 46, title: 'Feed-Forward (FFN)', sub: '独立思考 · 512→2048→512', theme: 'encoder' },
  { id: 'enc-norm2', x: 80, y: 298, w: 214, h: 28, title: 'Add & Norm', sub: '', theme: 'norm' },
  { id: 'enc-memory', x: 80, y: 192, w: 214, h: 46, title: '原文表示 H', sub: '编码器输出 · 推理只算 1 次', theme: 'bridge' },

  // Decoder column (right, x=412..626)
  { id: 'tgt-input', x: 412, y: 706, w: 214, h: 44, title: '目标端输入', sub: '开始符 + 前面的词', theme: 'io' },
  { id: 'tgt-embed', x: 412, y: 642, w: 214, h: 38, title: '目标端词嵌入', sub: 'Output Embedding', theme: 'decoder' },
  { id: 'tgt-pos', x: 412, y: 580, w: 214, h: 36, title: '+ 位置编码 (Positional Enc)', sub: '注入目标词序', theme: 'decoder' },
  { id: 'dec-masked-mha', x: 412, y: 490, w: 214, h: 46, title: 'Masked Self-Attention', sub: '带因果掩码 · 防偷看未来', theme: 'attention' },
  { id: 'dec-norm1', x: 412, y: 442, w: 214, h: 28, title: 'Add & Norm', sub: '', theme: 'norm' },
  { id: 'dec-cross-mha', x: 412, y: 366, w: 214, h: 48, title: 'Cross-Attention (交叉注意力)', sub: 'Q 来自解码器 · K,V 来自左桥', theme: 'bridge' },
  { id: 'dec-norm2', x: 412, y: 318, w: 214, h: 28, title: 'Add & Norm', sub: '', theme: 'norm' },
  { id: 'dec-ffn', x: 412, y: 250, w: 214, h: 42, title: 'Feed-Forward (FFN)', sub: '组织措辞 · 512→2048→512', theme: 'decoder' },
  { id: 'dec-norm3', x: 412, y: 202, w: 214, h: 28, title: 'Add & Norm', sub: '', theme: 'norm' },

  // Output head (top right)
  { id: 'linear-proj', x: 412, y: 106, w: 214, h: 40, title: 'Linear 线性投影', sub: '512 维 → 词表 V 维 Logits', theme: 'output' },
  { id: 'softmax-out', x: 412, y: 34, w: 214, h: 44, title: 'Softmax 概率输出', sub: '选出下一个词 / 终止于 <EOS>', theme: 'output' },
];

// Directed edges with exact paths
const EDGES = [
  // Encoder forward spine
  { id: 'e-src-in-emb', d: 'M 187 706 L 187 680', kind: 'main' },
  { id: 'e-src-emb-pos', d: 'M 187 642 L 187 616', kind: 'main' },
  { id: 'e-src-pos-mha', d: 'M 187 580 L 187 530', kind: 'main' },
  // Q/K/V three-prong indicator into enc-mha
  { id: 'e-enc-qkv', d: 'M 187 546 L 136 546 L 136 530 M 187 546 L 238 546 L 238 530', kind: 'qkv' },
  { id: 'e-enc-mha-n1', d: 'M 187 482 L 187 460', kind: 'main' },
  { id: 'e-enc-res1', d: 'M 187 550 L 58 550 L 58 446 L 80 446', kind: 'residual' },
  { id: 'e-enc-n1-ffn', d: 'M 187 432 L 187 396', kind: 'main' },
  { id: 'e-enc-ffn-n2', d: 'M 187 350 L 187 326', kind: 'main' },
  { id: 'e-enc-res2', d: 'M 187 414 L 58 414 L 58 312 L 80 312', kind: 'residual' },
  { id: 'e-enc-n2-mem', d: 'M 187 298 L 187 238', kind: 'main' },

  // Cross-Attention Bridge (Encoder Memory K,V -> Decoder Cross-Attention)
  { id: 'e-mem-to-cross', d: 'M 294 215 L 346 215 L 346 390 L 412 390', kind: 'bridge' },

  // Decoder forward spine
  { id: 'e-tgt-in-emb', d: 'M 519 706 L 519 680', kind: 'main' },
  { id: 'e-tgt-emb-pos', d: 'M 519 642 L 519 616', kind: 'main' },
  { id: 'e-tgt-pos-mmha', d: 'M 519 580 L 519 536', kind: 'main' },
  { id: 'e-dec-mmha-n1', d: 'M 519 490 L 519 470', kind: 'main' },
  { id: 'e-dec-res1', d: 'M 519 550 L 642 550 L 642 456 L 626 456', kind: 'residual' },
  { id: 'e-dec-n1-cross', d: 'M 519 442 L 519 414', kind: 'main' },
  { id: 'e-dec-cross-n2', d: 'M 519 366 L 519 346', kind: 'main' },
  { id: 'e-dec-res2', d: 'M 519 428 L 642 428 L 642 332 L 626 332', kind: 'residual' },
  { id: 'e-dec-n2-ffn', d: 'M 519 318 L 519 292', kind: 'main' },
  { id: 'e-dec-ffn-n3', d: 'M 519 250 L 519 230', kind: 'main' },
  { id: 'e-dec-res3', d: 'M 519 304 L 642 304 L 642 216 L 626 216', kind: 'residual' },
  { id: 'e-dec-n3-lin', d: 'M 519 202 L 519 146', kind: 'main' },
  { id: 'e-lin-soft', d: 'M 519 106 L 519 78', kind: 'main' },

  // Autoregressive inference loop (top-right Softmax -> bottom-right Target Input)
  {
    id: 'e-autoregressive-loop',
    d: 'M 626 56 L 714 56 Q 726 56 726 68 L 726 716 Q 726 728 714 728 L 626 728',
    kind: 'loop',
  },
];

// Reverse gradient paths rendered only in Backprop mode
const BACKPROP_PATHS = [
  'M 519 78 L 519 106',
  'M 519 146 L 519 202',
  'M 519 230 L 519 250',
  'M 519 292 L 519 318',
  'M 519 346 L 519 366',
  'M 519 414 L 519 442',
  'M 519 470 L 519 490',
  'M 519 536 L 519 580',
  'M 519 616 L 519 642',
  // Residual gradient highways (Decoder)
  'M 626 216 L 642 216 L 642 304 L 519 304',
  'M 626 332 L 642 332 L 642 428 L 519 428',
  'M 626 456 L 642 456 L 642 550 L 519 550',
  // Gradient crosses back from Decoder Cross-Attention into Encoder!
  'M 412 390 L 346 390 L 346 215 L 294 215',
  // Encoder reverse gradient spine
  'M 187 238 L 187 298',
  'M 187 326 L 187 350',
  'M 187 396 L 187 432',
  'M 187 460 L 187 482',
  'M 187 530 L 187 580',
  'M 187 616 L 187 642',
  // Residual gradient highways (Encoder)
  'M 80 312 L 58 312 L 58 414 L 187 414',
  'M 80 446 L 58 446 L 58 550 L 187 550',
];

export function renderTransformerDiagram({
  mode = 'inference',
  selectedNodeId = null,
  activeNodes = [],
  completedNodes = [],
  activeEdges = [],
  completedEdges = [],
  srcTokens = ['我', '爱', '深度', '学习'],
  decoderInputTokens = [],
  generatedTokens = [],
  activeTensorLabel = '',
  showBackpropAnim = false,
  interactive = true,
}) {
  const activeNodeSet = new Set(activeNodes);
  const completedNodeSet = new Set(completedNodes);
  const activeEdgeSet = new Set(activeEdges);
  const completedEdgeSet = new Set(completedEdges);
  const isTrainingMode = mode === 'training' || mode === 'backprop';
  const showGradLayer = mode === 'backprop' || (mode === 'training' && showBackpropAnim);

  const srcPreview = srcTokens.join(' · ');
  const decPreview =
    mode === 'inference'
      ? decoderInputTokens.length > 0
        ? decoderInputTokens.join(' ')
        : '等待 Encoder 完成...'
      : isTrainingMode
        ? decoderInputTokens.length > 0
          ? `${decoderInputTokens.join(' ')} (并行)`
          : '<BOS> + 右移标准答案 (并行)'
        : '开始符 + 前面的词';

  const outPreview =
    mode === 'inference' && generatedTokens.length > 0
      ? `已输出: ${generatedTokens.join(' ')}`
      : isTrainingMode
        ? '一次输出全位置概率 → 算 Loss'
        : '选出下一个词 / <EOS>';

  const isLoopActive = activeEdgeSet.has('e-autoregressive-loop');
  const isBridgeActive = activeEdgeSet.has('e-mem-to-cross');

  // Render edges
  const edgesSvg = EDGES.map((edge) => {
    const isActive = activeEdgeSet.has(edge.id);
    const isCompleted = completedEdgeSet.has(edge.id);
    const classes = ['diag-edge', `edge-${edge.kind}`];

    if (showGradLayer) {
      classes.push('is-dim');
    } else if (mode === 'inference' || mode === 'training') {
      if (isTrainingMode && edge.kind === 'loop') {
        classes.push('is-unused-loop');
      } else if (isActive) {
        classes.push('is-active');
      } else if (isCompleted) {
        classes.push('is-completed');
      } else {
        classes.push('is-dim');
      }
    }

    const markerEnd =
      edge.kind === 'qkv'
        ? ''
        : isActive
          ? 'url(#arrow-active)'
          : edge.kind === 'bridge'
            ? 'url(#arrow-bridge)'
            : edge.kind === 'loop'
              ? 'url(#arrow-loop)'
              : 'url(#arrow-default)';

    return `
      <g class="diag-edge-group">
        <path
          id="${edge.id}"
          d="${edge.d}"
          class="${classes.join(' ')}"
          fill="none"
          ${markerEnd ? `marker-end="${markerEnd}"` : ''}
        />
        ${
          !showGradLayer && (mode === 'inference' || mode === 'training') && isActive
            ? `<path d="${edge.d}" class="diag-edge-flow edge-${edge.kind}" fill="none" />`
            : ''
        }
      </g>
    `;
  }).join('');

  // Render backprop overlay edges when active
  const backpropSvg = showGradLayer
    ? `
      <g class="backprop-layer anim-on">
        ${BACKPROP_PATHS.map(
          (d) => `
          <path d="${d}" class="backprop-edge" fill="none" marker-end="url(#arrow-grad)" />
          <path d="${d}" class="backprop-flow" fill="none" />
        `
        ).join('')}
        <!-- Top Loss Callout -->
        <g transform="translate(128, 22)">
          <rect x="0" y="0" width="234" height="58" rx="12" fill="#FFF1F2" stroke="#E11D48" stroke-width="2" />
          <text x="117" y="23" text-anchor="middle" font-size="13" font-weight="700" fill="#9F1239">Total Loss (交叉熵损失)</text>
          <text x="117" y="43" text-anchor="middle" font-size="11" fill="#BE123C">∂L/∂W 梯度沿红线逆向回传更新全部权重</text>
        </g>
        <path d="M 362 51 L 410 51" stroke="#E11D48" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#arrow-grad)" />
      </g>
    `
    : '';

  // Render nodes
  const nodesSvg = NODE_LAYOUT.map((node) => {
    const isSelected = selectedNodeId === node.id;
    const isStepped = mode === 'inference' || mode === 'training';
    const isActive = isStepped && !showGradLayer && activeNodeSet.has(node.id);
    const isCompleted = isStepped && !showGradLayer && completedNodeSet.has(node.id) && !isActive;
    const isDim = isStepped && !showGradLayer && !isActive && !isCompleted;

    const classes = ['diag-node', `theme-${node.theme}`];
    if (interactive) classes.push('is-clickable');
    if (isSelected) classes.push('is-selected');
    if (isActive) classes.push('is-active');
    if (isCompleted) classes.push('is-completed');
    if (isDim) classes.push('is-dim');

    let subText = node.sub;
    if (node.id === 'src-input') subText = srcPreview;
    if (node.id === 'tgt-input') subText = decPreview;
    if (node.id === 'softmax-out') subText = outPreview;

    const cx = node.x + node.w / 2;
    const hasSub = Boolean(subText);
    const titleY = hasSub ? node.y + node.h * 0.43 : node.y + node.h * 0.54;
    const subY = node.y + node.h * 0.76;

    return `
      <g
        class="${classes.join(' ')}"
        data-node-id="${node.id}"
        role="${interactive ? 'button' : 'img'}"
        tabindex="${interactive ? '0' : '-1'}"
        aria-label="${escapeXml(node.title)}"
      >
        ${
          isActive
            ? `<rect x="${node.x - 4}" y="${node.y - 4}" width="${node.w + 8}" height="${node.h + 8}" rx="13" class="node-pulse-ring" />`
            : ''
        }
        <rect
          x="${node.x}"
          y="${node.y}"
          width="${node.w}"
          height="${node.h}"
          rx="10"
          class="node-box"
        />
        <text x="${cx}" y="${titleY}" text-anchor="middle" dominant-baseline="middle" class="node-title">
          ${escapeXml(node.title)}
        </text>
        ${
          hasSub
            ? `<text x="${cx}" y="${subY}" text-anchor="middle" dominant-baseline="middle" class="node-sub">${escapeXml(subText)}</text>`
            : ''
        }
        ${
          isActive
            ? `<g transform="translate(${node.x + node.w - 48}, ${node.y - 10})">
                 <rect x="0" y="0" width="52" height="18" rx="9" fill="#4F46E5" />
                 <text x="26" y="12.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">计算中</text>
               </g>`
            : ''
        }
        ${
          isCompleted
            ? `<g transform="translate(${node.x + node.w - 14}, ${node.y - 6})">
                 <circle cx="7" cy="7" r="7.5" fill="#10B981" stroke="#FFFFFF" stroke-width="1.5" />
                 <path d="M 4 7.2 L 6.2 9.4 L 10.2 4.8" fill="none" stroke="#FFFFFF" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
               </g>`
            : ''
        }
      </g>
    `;
  }).join('');

  // Visual growing token boxes rendered cleanly below tgt-input during Inference Decoder steps
  const growingTokensStripSvg =
    mode === 'inference' && decoderInputTokens.length > 0
      ? (() => {
          const count = decoderInputTokens.length;
          const chipW = 40;
          const gap = 4;
          const totalW = count * chipW + (count - 1) * gap;
          const startX = 519 - totalW / 2;
          return `
            <g class="svg-growing-strip" transform="translate(0, 756)">
              ${decoderInputTokens
                .map((tok, idx) => {
                  const cx = startX + idx * (chipW + gap);
                  const isNewest = count > 1 && idx === count - 1;
                  const shortTok = tok.length > 6 ? tok.slice(0, 5) + '…' : tok;
                  return `
                    <rect x="${cx.toFixed(1)}" y="0" width="${chipW}" height="18" rx="5"
                      fill="${isNewest ? '#D1FAE5' : '#DBEAFE'}"
                      stroke="${isNewest ? '#059669' : '#2563EB'}"
                      stroke-width="${isNewest ? '1.6' : '1.1'}" />
                    <text x="${(cx + chipW / 2).toFixed(1)}" y="12.2" text-anchor="middle"
                      font-size="8.5" font-weight="700" fill="${isNewest ? '#065F46' : '#1E40AF'}">${escapeXml(shortTok)}</text>
                  `;
                })
                .join('')}
              <text x="519" y="30" text-anchor="middle" font-size="9" font-weight="700" fill="#047857">
                当前 Decoder 输入长度 L=${count} → 矩阵 [1, ${count}, 512]
              </text>
            </g>
          `;
        })()
      : '';

  return `
    <div class="diagram-shell">
      ${
        activeTensorLabel
          ? `<div class="diagram-live-banner ${showGradLayer ? 'banner-grad' : ''}">
               <span class="live-dot ${showGradLayer ? 'dot-rose' : ''}"></span>
               <span class="live-banner-label">${showGradLayer ? '反向梯度流' : '当前张量流'}</span>
               <code class="live-tensor-pill">${escapeXml(activeTensorLabel)}</code>
             </div>`
          : ''
      }
      <svg class="transformer-svg mode-${mode}" viewBox="0 0 760 796" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arrow-default" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#94A3B8" />
          </marker>
          <marker id="arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#4F46E5" />
          </marker>
          <marker id="arrow-bridge" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#7C3AED" />
          </marker>
          <marker id="arrow-loop" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#059669" />
          </marker>
          <marker id="arrow-grad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#E11D48" />
          </marker>
        </defs>

        <!-- Encoder Stack Container -->
        <g class="stack-group">
          <rect x="42" y="274" width="272" height="284" rx="18" class="stack-box stack-encoder" />
          <g transform="translate(56, 260)">
            <rect x="0" y="0" width="166" height="24" rx="12" fill="#EEF2FF" stroke="#818CF8" stroke-width="1.2" />
            <text x="83" y="15.5" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3730A3">Encoder × 6 · 读懂原文</text>
          </g>
        </g>

        <!-- Decoder Stack Container -->
        <g class="stack-group">
          <rect x="386" y="182" width="272" height="376" rx="18" class="stack-box stack-decoder" />
          <g transform="translate(400, 168)">
            <rect x="0" y="0" width="176" height="24" rx="12" fill="#ECFDF5" stroke="#34D399" stroke-width="1.2" />
            <text x="88" y="15.5" text-anchor="middle" font-size="11.5" font-weight="700" fill="#065F46">Decoder × 6 · 逐词生成</text>
          </g>
        </g>

        <!-- Edges Layer -->
        <g class="edges-layer">
          ${edgesSvg}
        </g>

        <!-- Semantic Annotations on Key Bridges -->
        <g class="bridge-labels">
          <!-- Q K V tiny tags cleanly positioned beside the 3 prongs (zero arrow overlap) -->
          <g class="qkv-pills">
            <rect x="115" y="534" width="16" height="14" rx="4" fill="#EEF2FF" stroke="#A5B4FC" stroke-width="0.9" />
            <text x="123" y="544" text-anchor="middle" font-size="9.5" font-weight="700" fill="#4338CA">Q</text>

            <rect x="166" y="534" width="16" height="14" rx="4" fill="#EEF2FF" stroke="#A5B4FC" stroke-width="0.9" />
            <text x="174" y="544" text-anchor="middle" font-size="9.5" font-weight="700" fill="#4338CA">K</text>

            <rect x="244" y="534" width="16" height="14" rx="4" fill="#EEF2FF" stroke="#A5B4FC" stroke-width="0.9" />
            <text x="252" y="544" text-anchor="middle" font-size="9.5" font-weight="700" fill="#4338CA">V</text>
          </g>

          <!-- Cross-Attention K, V Bridge Pill -->
          <g transform="translate(306, 290)" class="${isBridgeActive ? 'bridge-pill-active' : ''}">
            <rect x="0" y="0" width="80" height="34" rx="8" fill="${isBridgeActive ? '#7C3AED' : '#F5F3FF'}" stroke="#8B5CF6" stroke-width="1.3" />
            <text x="40" y="14" text-anchor="middle" font-size="10.5" font-weight="700" fill="${isBridgeActive ? '#FFFFFF' : '#5B21B6'}">H → K, V</text>
            <text x="40" y="27" text-anchor="middle" font-size="9" fill="${isBridgeActive ? '#EDE9FE' : '#7C3AED'}">源句参考笔记</text>
          </g>

          <!-- Q tag entering Cross-Attention from below (placed left of vertical spine, clear of right residual line) -->
          <rect x="464" y="420" width="44" height="17" rx="6" fill="#ECFDF5" stroke="#34D399" stroke-width="1" />
          <text x="486" y="431.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="#047857">Q_dec</text>

          <!-- Residual tags with crisp white pill backgrounds centered on skip lines -->
          <g transform="translate(58, 498)">
            <rect x="-10" y="-26" width="20" height="52" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1" />
            <text x="0" y="0" text-anchor="middle" dominant-baseline="middle" font-size="9" font-weight="700" fill="#64748B" transform="rotate(-90)">残差 Add</text>
          </g>
          <g transform="translate(58, 364)">
            <rect x="-10" y="-26" width="20" height="52" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1" />
            <text x="0" y="0" text-anchor="middle" dominant-baseline="middle" font-size="9" font-weight="700" fill="#64748B" transform="rotate(-90)">残差 Add</text>
          </g>
          <g transform="translate(642, 382)">
            <rect x="-10" y="-26" width="20" height="52" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1" />
            <text x="0" y="0" text-anchor="middle" dominant-baseline="middle" font-size="9" font-weight="700" fill="#64748B" transform="rotate(90)">残差 Add</text>
          </g>

          <!-- Autoregressive Loop Tag -->
          <g transform="translate(726, 392)" class="${isLoopActive ? 'loop-pill-active' : ''}" opacity="${isTrainingMode ? '0.45' : '1'}">
            <rect x="-13" y="-92" width="26" height="184" rx="13" fill="${isLoopActive ? '#059669' : isTrainingMode ? '#F1F5F9' : '#ECFDF5'}" stroke="${isTrainingMode ? '#CBD5E1' : '#10B981'}" stroke-width="1.3" />
            <text x="0" y="0" text-anchor="middle" dominant-baseline="middle" font-size="10.5" font-weight="700" fill="${isLoopActive ? '#FFFFFF' : isTrainingMode ? '#64748B' : '#047857'}" transform="rotate(90 0 0)">
              ${isTrainingMode ? '训练无需回环（一次并行算完）' : '推理自回归回环（输出拼回输入）'}
            </text>
          </g>
        </g>

        <!-- Nodes Layer -->
        <g class="nodes-layer">
          ${nodesSvg}
        </g>

        <!-- Growing Decoder Input Token Blocks (Inference Mode) -->
        ${growingTokensStripSvg}

        <!-- Backprop Gradient Overlay -->
        ${backpropSvg}
      </svg>

      <!-- Compact Diagram Legend -->
      <div class="diagram-legend">
        <span class="legend-item"><i class="dot dot-encoder"></i>Encoder (理解原文)</span>
        <span class="legend-item"><i class="dot dot-attention"></i>Attention (词间沟通)</span>
        <span class="legend-item"><i class="dot dot-bridge"></i>Cross-Attn (跨语桥梁)</span>
        <span class="legend-item"><i class="dot dot-decoder"></i>Decoder (自回归生成)</span>
        <span class="legend-item"><i class="dot dot-output"></i>词表打分 &amp; 输出</span>
        ${
          showGradLayer
            ? '<span class="legend-item"><i class="dot dot-grad"></i>梯度逆向传播 ∂L/∂W</span>'
            : ''
        }
      </div>
    </div>
  `;
}
