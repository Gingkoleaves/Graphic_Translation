import { inferenceProgress } from './InferenceProgress.js';
import { icon } from './icons.js';
import { esc } from './escape.js';
import { renderTransformerDiagram } from './TransformerDiagram.js';
import { renderModuleMathViz, renderAutoregressiveGrowthViz } from './ModuleMathViz.js';
import { buildInferenceSteps } from '../models/transformer/data.js';

function heatColor(weight, hue = 'indigo') {
  const clamped = Math.max(0.05, Math.min(1, weight));
  if (hue === 'violet') {
    return `rgba(124, 58, 237, ${(0.08 + clamped * 0.78).toFixed(2)})`;
  }
  return `rgba(79, 70, 229, ${(0.08 + clamped * 0.78).toFixed(2)})`;
}

function renderStepMathAnatomy(step) {
  const curDecLen = Math.max(1, step.decoderInputNow.length || 1);
  const type = step.microscope?.type;

  if (type === 'autoregressive_turn') {
    // During autoregressive loops, show Cross-Attention with the exact growing t_tgt dimension!
    return renderModuleMathViz('cross_attn', { tSrc: 4, tTgt: curDecLen });
  }
  if (type === 'embedding') {
    const tLen = step.phase === 'decoder' ? curDecLen : 4;
    return renderModuleMathViz('embedding', { tLen });
  }
  if (type === 'causal_mask') {
    return renderModuleMathViz('causal_mask', { tTgt: curDecLen, tLen: curDecLen });
  }
  if (type === 'cross_attn') {
    return renderModuleMathViz('cross_attn', { tSrc: 4, tTgt: curDecLen });
  }
  if (type === 'softmax') {
    return renderModuleMathViz('softmax', { tTgt: curDecLen, tLen: curDecLen });
  }
  return renderModuleMathViz(type, { tSrc: 4, tTgt: curDecLen, tLen: 4 });
}

function renderPositionalWaveSvg(tokens) {
  // Real sine/cosine wave illustration for positions 0..3 across 4 frequency channels
  const width = 360;
  const height = 132;
  const freqs = [1.0, 0.52, 0.28, 0.14];
  const colors = ['#4F46E5', '#0EA5E9', '#10B981', '#F59E0B'];
  const labels = ['低维(快波)', '中低维', '中高维', '高维(慢波)'];

  const paths = freqs
    .map((f, idx) => {
      const pts = [];
      for (let x = 0; x <= 300; x += 6) {
        const posVal = (x / 300) * 3.4;
        const yVal = Math.sin(posVal * Math.PI * f);
        const px = 38 + x;
        const py = 58 - yVal * 34;
        pts.push(`${x === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
      }
      return `<path d="${pts.join(' ')}" fill="none" stroke="${colors[idx]}" stroke-width="2" opacity="0.9" />`;
    })
    .join('');

  const markers = tokens
    .map((tok, i) => {
      const px = 38 + (i / 3) * 265;
      return `
        <line x1="${px}" y1="14" x2="${px}" y2="98" stroke="#CBD5E1" stroke-dasharray="3 3" />
        <circle cx="${px}" cy="${(58 - Math.sin((i * 265 / 300) * 3.4 / 3 * Math.PI * 1.0) * 34).toFixed(1)}" r="3.5" fill="#4F46E5" />
        <text x="${px}" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#1E293B">pos=${i} (${tok})</text>
      `;
    })
    .join('');

  return `
    <div class="micro-block">
      <div class="micro-title">正余弦位置编码波形指纹（每个位置切面都独一无二）</div>
      <svg viewBox="0 0 ${width} ${height}" class="pos-wave-svg">
        <line x1="34" y1="58" x2="342" y2="58" stroke="#E2E8F0" stroke-width="1" />
        ${paths}
        ${markers}
      </svg>
      <div class="wave-legend">
        ${labels
          .map(
            (l, i) =>
              `<span><i style="background:${colors[i]}"></i>${l}</span>`
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderMicroscope(micro) {
  if (!micro) return '';

  switch (micro.type) {
    case 'embedding': {
      return `
        <div class="micro-block">
          <div class="micro-title">Token → ID → 512 维语义向量（展示前 4 维数值示意）</div>
          ${micro.note ? `<p class="micro-note">${esc(micro.note)}</p>` : ''}
          <div class="embed-table">
            ${micro.tokens
              .map((tok, i) => {
                const vec = micro.vectors[i] || [0.3, -0.2, 0.5, 0.1];
                return `
                  <div class="embed-row">
                    <span class="embed-tok">${esc(tok)}</span>
                    <code class="embed-id">#${micro.ids[i]}</code>
                    <div class="embed-vec">
                      ${vec
                        .map((v) => {
                          const pos = v >= 0;
                          const alpha = (0.18 + Math.min(1, Math.abs(v)) * 0.72).toFixed(2);
                          const bg = pos ? `rgba(79,70,229,${alpha})` : `rgba(225,29,72,${alpha})`;
                          return `<span class="vec-cell" style="background:${bg};color:${Math.abs(v) > 0.45 ? '#fff' : '#0f172a'}">${v >= 0 ? '+' : ''}${v.toFixed(2)}</span>`;
                        })
                        .join('')}
                      <span class="vec-ellipsis">… 512维</span>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    }

    case 'posenc':
      return renderPositionalWaveSvg(micro.tokens);

    case 'self_attn': {
      const toks = micro.tokens;
      return `
        <div class="micro-block">
          <div class="micro-title">Encoder 4×4 自注意力权重热力图（每行加起来 = 1.00）</div>
          <p class="micro-note">行 = 发起提问的词 (Query)，列 = 被关注的词 (Key)。颜色越深代表关联越强！</p>
          <div class="heatmap-grid" style="grid-template-columns: 58px repeat(${toks.length}, 1fr);">
            <div class="hm-corner">Q / K</div>
            ${toks.map((t) => `<div class="hm-col-head">${t}</div>`).join('')}
            ${toks
              .map((rowTok, r) => {
                return `
                  <div class="hm-row-head">${rowTok}</div>
                  ${micro.matrix[r]
                    .map(
                      (val) => `
                    <div class="hm-cell" style="background:${heatColor(val)};color:${val > 0.35 ? '#FFFFFF' : '#1E293B'}">
                      ${val.toFixed(2)}
                    </div>
                  `
                    )
                    .join('')}
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    }

    case 'add_norm': {
      const renderBars = (label, vals, color) => `
        <div class="norm-row">
          <span class="norm-label">${label}</span>
          <div class="norm-cells">
            ${vals
              .map(
                (v) =>
                  `<span class="norm-chip" style="border-color:${color}">${v >= 0 ? '+' : ''}${v.toFixed(2)}</span>`
              )
              .join('')}
          </div>
        </div>
      `;
      return `
        <div class="micro-block">
          <div class="micro-title">以词「${micro.token}」为例：残差相加 + 层归一化</div>
          ${renderBars('原词向量 X', micro.xVec, '#94A3B8')}
          ${renderBars('+ 注意力输出', micro.subVec, '#6366F1')}
          <div class="norm-divider">LayerNorm (均值 → 0.00，方差 → 1.00)</div>
          ${renderBars('= 稳压后输出', micro.normVec, '#10B981')}
        </div>
      `;
    }

    case 'ffn': {
      return `
        <div class="micro-block">
          <div class="micro-title">逐位置独立计算：通道先扩宽 4 倍，再提纯压回</div>
          <div class="ffn-diagram">
            <div class="ffn-stage">
              <span class="ffn-dim">512 维</span>
              <span class="ffn-sub">输入特征</span>
            </div>
            <span class="ffn-arrow">→ W₁ + ReLU →</span>
            <div class="ffn-stage ffn-wide">
              <span class="ffn-dim">2048 维</span>
              <span class="ffn-sub">高维非线性展开</span>
            </div>
            <span class="ffn-arrow">→ W₂ →</span>
            <div class="ffn-stage">
              <span class="ffn-dim">512 维</span>
              <span class="ffn-sub">输出特征</span>
            </div>
          </div>
          <div class="ffn-parallel-tokens">
            ${micro.tokens.map((t) => `<span class="ffn-tok-pill">${t} (独立过 MLP)</span>`).join('')}
          </div>
        </div>
      `;
    }

    case 'memory': {
      return `
        <div class="micro-block">
          <div class="micro-title">Encoder 语义记忆缓存 (H)</div>
          <p class="micro-note">以下 4 份深度语义向量已经锁入内存，后续 Decoder 循环 5 轮全部直接复用，左边无需再算！</p>
          <div class="memory-cards">
            ${micro.tokens
              .map(
                (t, i) => `
              <div class="memory-slot">
                <span class="mem-idx">Slot ${i}</span>
                <strong>「${t}」</strong>
                <span class="mem-tag">H 第 ${i+1} 行</span>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    case 'causal_mask': {
      const slots = ['<BOS>', '词1(未生成)', '词2(未生成)'];
      return `
        <div class="micro-block">
          <div class="micro-title">Decoder 第 1 步因果掩码视野</div>
          <p class="micro-note">当前只有 <code>&lt;BOS&gt;</code>，只能关注自己（权重 1.00）；右侧未来槽位被屏蔽。</p>
          <div class="mini-mask-row">
            ${slots
              .map((s, i) =>
                i === 0
                  ? `<div class="mask-pill mask-allow">${esc(s)}<small>权重 1.00</small></div>`
                  : `<div class="mask-pill mask-block">${esc(s)}<small>-∞ → 0.00</small></div>`
              )
              .join('')}
          </div>
        </div>
      `;
    }

    case 'cross_attn': {
      return `
        <div class="micro-block">
          <div class="micro-title">Cross-Attention 跨语言对齐：Query「${esc(micro.queryToken)}」在看原文哪个词？</div>
          <div class="cross-bars">
            ${micro.srcTokens
              .map((tok, i) => {
                const w = micro.weights[i];
                const pct = Math.round(w * 100);
                const isMax = w === Math.max(...micro.weights);
                return `
                  <div class="bar-row ${isMax ? 'is-peak' : ''}">
                    <span class="bar-label">${esc(tok)}</span>
                    <div class="bar-track">
                      <div class="bar-fill bar-violet" style="width:${pct}%"></div>
                    </div>
                    <span class="bar-val">${pct}%</span>
                  </div>
                `;
              })
              .join('')}
          </div>
          <p class="micro-note">准备基于查到的原文信息，生成目标词 <strong>“${esc(micro.nextExpected)}”</strong>。</p>
        </div>
      `;
    }

    case 'softmax': {
      return `
        <div class="micro-block">
          <div class="micro-title">Softmax 词表概率 Top-5（第 ${micro.turn} 轮生成）</div>
          <p class="micro-note">输入上下文：<code>${esc(micro.contextStr)}</code> → 词表 37,000 个词中得票前 5 名：</p>
          <div class="prob-bars">
            ${micro.candidates
              .map((c) => {
                const pct = Math.round(c.prob * 100);
                return `
                  <div class="bar-row ${c.chosen ? 'is-winner' : ''}">
                    <span class="bar-label"><code>${esc(c.token)}</code></span>
                    <div class="bar-track">
                      <div class="bar-fill ${c.chosen ? 'bar-emerald' : 'bar-slate'}" style="width:${Math.max(3, pct)}%"></div>
                    </div>
                    <span class="bar-val">${pct}% ${c.chosen ? '✓' : ''}</span>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    }

    case 'autoregressive_turn': {
      const maxW = Math.max(...micro.crossWeights);
      return `
        <div class="micro-block">
          <div class="micro-title">自回归第 ${micro.turn} 轮实时快照 ${micro.finished ? '· 翻译完成！' : ''}</div>
          <div class="ar-input-box">
            <span class="ar-label">本轮喂入 Decoder 的序列：</span>
            <div class="ar-chips">
              ${micro.decoderInput
                .map(
                  (tok, idx) =>
                    `<span class="ar-chip ${idx === micro.decoderInput.length - 1 ? 'ar-chip-new' : ''}">${esc(tok)}</span>`
                )
                .join('')}
            </div>
          </div>

          <div class="ar-split">
            <div class="ar-sub">
              <div class="ar-subtitle">① Cross-Attention 原文聚光灯</div>
              <div class="cross-bars compact">
                ${micro.srcTokens
                  .map((tok, i) => {
                    const w = micro.crossWeights[i];
                    const pct = Math.round(w * 100);
                    return `
                      <div class="bar-row ${w === maxW ? 'is-peak' : ''}">
                        <span class="bar-label">${esc(tok)}</span>
                        <div class="bar-track">
                          <div class="bar-fill bar-violet" style="width:${pct}%"></div>
                        </div>
                        <span class="bar-val">${pct}%</span>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </div>

            <div class="ar-sub">
              <div class="ar-subtitle">② Softmax 输出概率 Top-3</div>
              <div class="prob-bars compact">
                ${micro.candidates
                  .slice(0, 3)
                  .map((c) => {
                    const pct = Math.round(c.prob * 100);
                    return `
                      <div class="bar-row ${c.chosen ? 'is-winner' : ''}">
                        <span class="bar-label"><code>${esc(c.token)}</code></span>
                        <div class="bar-track">
                          <div class="bar-fill ${c.chosen ? 'bar-emerald' : 'bar-slate'}" style="width:${Math.max(4, pct)}%"></div>
                        </div>
                        <span class="bar-val">${pct}%</span>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          </div>
          <p class="micro-note highlight-note">💡 ${esc(micro.focusNote)}</p>
        </div>
      `;
    }

    default:
      return '';
  }
}

export function renderInferenceTab({ example, currentStepIdx, isPlaying, playSpeed, selectedNodeId = null }) {
  const steps = buildInferenceSteps(example);
  const safeIdx = Math.max(0, Math.min(steps.length - 1, currentStepIdx));
  const step = steps[safeIdx];

  const encoderSteps = steps.filter((s) => s.phase === 'encoder');
  const decoderSteps = steps.filter((s) => s.phase === 'decoder');

  const math = renderStepMathAnatomy(step);
  return `
    <div class="tab-inference">
      ${inferenceProgress(steps,safeIdx)}
      <!-- Live Generation Stream Status Bar -->
      <section class="card stream-status-bar">
        <div class="stream-col">
          <span class="stream-label">源句输入 (Encoder 一次读完)</span>
          <div class="stream-tokens">
            ${example.srcTokens
              .map(
                (tok) =>
                  `<span class="stream-chip chip-src ${step.phase === 'encoder' ? 'chip-active' : 'chip-done'}">${esc(tok)}</span>`
              )
              .join('')}
          </div>
        </div>

        <div class="stream-divider">${icon('arrowRight', 18)}</div>

        <div class="stream-col">
          <span class="stream-label">当前 Decoder 输入序列</span>
          <div class="stream-tokens">
            ${
              step.decoderInputNow.length === 0
                ? `<span class="stream-placeholder">Encoder 正在编码，Decoder 待命…</span>`
                : step.decoderInputNow
                    .map((tok) => `<span class="stream-chip chip-dec-in">${esc(tok)}</span>`)
                    .join('')
            }
          </div>
        </div>

        <div class="stream-divider">${icon('arrowRight', 18)}</div>

        <div class="stream-col">
          <span class="stream-label">已逐词生成的译文</span>
          <div class="stream-tokens">
            ${
              step.generatedSoFar.length === 0
                ? `<span class="stream-placeholder">还没有生成译文</span>`
                : step.generatedSoFar
                    .map((tok, i) => {
                      const isLatest = i === step.generatedSoFar.length - 1;
                      const isEos = tok === '<EOS>';
                      return `<span class="stream-chip ${isEos ? 'chip-eos' : 'chip-out'} ${isLatest ? 'chip-pop' : ''}">${esc(tok)}</span>`;
                    })
                    .join('')
            }
          </div>
        </div>
      </section>

      <!-- Main Split: Highlighted State-Transition Diagram + Live Narration & Microscope -->
      <section class="split-layout inference-split">
        <!-- Left: Live Highlighted Architecture + Controls -->
        <div class="card diagram-panel">
          <div class="panel-header">
            <div>
              <span class="phase-pill phase-${step.phase}">${esc(step.phaseLabel)}</span>
              <h3 class="panel-title">推理 · 第 ${step.step} / ${steps.length} 步</h3>
            </div>
            <div class="panel-header-right">
              <span class="hint-chip">点击任意方块看模块速览</span>
              <span class="step-badge">${esc(step.badge)}</span>
            </div>
          </div>

          ${renderTransformerDiagram({
            mode: 'inference',
            selectedNodeId,
            activeNodes: step.activeNodes,
            completedNodes: step.completedNodes,
            activeEdges: step.activeEdges,
            completedEdges: step.completedEdges,
            srcTokens: example.srcTokens,
            decoderInputTokens: step.decoderInputNow,
            generatedTokens: step.generatedSoFar,
            activeTensorLabel: step.activeTensorLabel,
            interactive: true,
          })}

          <!-- Playback Control Bar -->
          <div class="playback-bar">
            <div class="playback-buttons">
              <button class="btn btn-ghost btn-icon" data-action="reset-step" title="回到第 1 步">
                ${icon('reset', 16)}
              </button>
              <button class="btn btn-secondary btn-icon" data-action="prev-step" ${safeIdx === 0 ? 'disabled' : ''} title="上一步 (←)">
                ${icon('stepBack', 16)}
              </button>
              <button class="btn btn-primary btn-play" data-action="toggle-play" title="播放 / 暂停 (空格)">
                ${isPlaying ? `${icon('pause', 16)} 暂停推演` : `${icon('play', 16)} ${safeIdx === steps.length - 1 ? '重新播放' : '自动推演'}`}
              </button>
              <button class="btn btn-secondary btn-icon" data-action="next-step" ${safeIdx === steps.length - 1 ? 'disabled' : ''} title="下一步 (→)">
                ${icon('stepForward', 16)}
              </button>
            </div>

            <div class="speed-control">
              <span class="speed-label">速度</span>
              ${[
                [10000, '慢'],
                [6000, '中'],
                [2800, '快'],
              ]
                .map(
                  ([ms, lbl]) =>
                    `<button class="speed-btn ${playSpeed === ms ? 'active' : ''}" data-set-speed="${ms}">${lbl}</button>`
                )
                .join('')}
            </div>

            <span class="kbd-hint">快捷键：<kbd>Space</kbd> 播放 · <kbd>←</kbd><kbd>→</kbd> 步进</span>
          </div>
        </div>

        <!-- Right: Step Narration + Live Microscope -->
        <aside class="inference-right">
          <div class="card narration-card">
            <div class="narration-top">
              <span class="step-num-badge">STEP ${String(step.step).padStart(2, '0')}</span>
              <span class="narration-phase">${step.phase === 'encoder' ? 'Encoder 编码' : 'Decoder 自回归'}</span>
            </div>
            <h3 class="narration-title">${esc(step.title)}</h3>
            <p class="narration-text">${esc(step.plainExplain)}</p>
            <div class="takeaway-box">
              <div class="takeaway-head">${icon('zap', 15)} 读图提示</div>
              <p>${esc(step.keyTakeaway)}</p>
            </div>
          </div>

          <div class="card microscope-card">
            <div class="microscope-head">
              <span>${icon('eye', 16)} 这一步的数据</span>
              <span class="micro-pill">同步联动当前步</span>
            </div>
            ${renderMicroscope(step.microscope)}
            ${math ? `<details><summary>展开矩阵运算和参数</summary>${math}</details>` : ''}
          </div>
        </aside>
      </section>

      <!-- Dedicated Staircase Growing-Input Visualizer for Autoregressive Decoding -->
      ${renderAutoregressiveGrowthViz({ example, currentTurn: step.decodeTurn })}

      <!-- Full 14-Step Interactive Timeline Selector -->
      <section class="card timeline-rail-card">
        <div class="timeline-groups">
          <div class="timeline-group group-encoder">
            <div class="tl-group-head">
              <span class="dot dot-encoder"></span>
              <strong>阶段一：Encoder 一次性并行编码（Steps 1–6）</strong>
            </div>
            <div class="tl-step-grid">
              ${encoderSteps
                .map((s) => {
                  const idx = s.step - 1;
                  const state = idx === safeIdx ? 'is-current' : idx < safeIdx ? 'is-done' : '';
                  return `
                    <button class="tl-step-btn ${state}" data-goto-step="${idx}">
                      <span class="tl-num">${s.step}</span>
                      <span class="tl-text">${esc(s.shortTitle)}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>

          <div class="timeline-group group-decoder">
            <div class="tl-group-head">
              <span class="dot dot-decoder"></span>
              <strong>阶段二：Decoder 自回归逐词循环（Steps 7–14）</strong>
            </div>
            <div class="tl-step-grid">
              ${decoderSteps
                .map((s) => {
                  const idx = s.step - 1;
                  const state = idx === safeIdx ? 'is-current' : idx < safeIdx ? 'is-done' : '';
                  return `
                    <button class="tl-step-btn ${state}" data-goto-step="${idx}">
                      <span class="tl-num">${s.step}</span>
                      <span class="tl-text">${esc(s.shortTitle)}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}
