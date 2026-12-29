import { icon } from './icons.js';
import { esc } from './escape.js';
import { renderTransformerDiagram } from './TransformerDiagram.js';
import { renderModuleMathViz } from './ModuleMathViz.js';
import { CAUSAL_RAW_SCORES, buildTrainingSteps } from '../models/transformer/data.js';

function computeSoftmax(values) {
  const finite = values.filter((v) => Number.isFinite(v));
  const maxV = finite.length ? Math.max(...finite) : 0;
  const exps = values.map((v) => (Number.isFinite(v) ? Math.exp(v - maxV) : 0));
  const sum = exps.reduce((a, b) => a + b, 0) || 1;
  return exps.map((e) => e / sum);
}

function computePositionLoss(posObj, useLabelSmoothing) {
  if (posObj.isPad) {
    return {
      probs: computeSoftmax(posObj.candidates.map((c) => c.logit)),
      targets: posObj.candidates.map(() => 0),
      terms: posObj.candidates.map(() => 0),
      loss: 0,
    };
  }
  const probs = computeSoftmax(posObj.candidates.map((c) => c.logit));
  const eps = useLabelSmoothing ? 0.1 : 0;
  const n = posObj.candidates.length;
  const targets = posObj.candidates.map((c) => (c.isTarget ? 1 - eps : eps / (n - 1)));
  const terms = targets.map((q, i) => (q > 0 ? -q * Math.log(Math.max(1e-9, probs[i])) : 0));
  const loss = terms.reduce((a, b) => a + b, 0);
  return { probs, targets, terms, loss };
}

function renderNegLogCurveSvg(prob) {
  const w = 340;
  const h = 148;
  const padL = 38;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxLoss = 3.2;

  const pts = [];
  for (let i = 0; i <= 60; i++) {
    const p = 0.045 + (i / 60) * 0.955;
    const loss = Math.min(maxLoss, -Math.log(p));
    const x = padL + p * plotW;
    const y = padT + (1 - loss / maxLoss) * plotH;
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }

  const curLoss = -Math.log(prob);
  const clampedLoss = Math.min(maxLoss, curLoss);
  const cx = padL + prob * plotW;
  const cy = padT + (1 - clampedLoss / maxLoss) * plotH;
  const tagX = Math.min(w - 102, Math.max(padL + 4, cx - 42));
  const tagY = Math.max(4, cy - 26);

  return `
    <svg viewBox="0 0 ${w} ${h}" class="curve-svg">
      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${h - padB}" stroke="#CBD5E1" stroke-width="1.2" />
      <line x1="${padL}" y1="${h - padB}" x2="${w - padR}" y2="${h - padB}" stroke="#CBD5E1" stroke-width="1.2" />
      <line x1="${padL}" y1="${padT + plotH * 0.5}" x2="${w - padR}" y2="${padT + plotH * 0.5}" stroke="#F1F5F9" stroke-dasharray="3 3" />

      <text x="${padL - 6}" y="${padT + 4}" text-anchor="end" font-size="9.5" fill="#64748B">3.2</text>
      <text x="${padL - 6}" y="${padT + plotH * 0.5 + 3}" text-anchor="end" font-size="9.5" fill="#64748B">1.6</text>
      <text x="${padL - 6}" y="${h - padB + 3}" text-anchor="end" font-size="9.5" fill="#64748B">0</text>
      <text x="${padL + plotW * 0.5}" y="${h - 6}" text-anchor="middle" font-size="10" fill="#64748B">模型给正确答案分配的概率 p</text>
      <text x="${w - padR - 4}" y="${padT + 14}" text-anchor="end" font-size="10.5" font-weight="700" fill="#E11D48">Loss = -ln(p)</text>

      <path d="${pts.join(' ')}" fill="none" stroke="#E11D48" stroke-width="2.6" stroke-linecap="round" />
      <line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${h - padB}" stroke="#FDA4AF" stroke-dasharray="3 3" />
      <line x1="${padL}" y1="${cy.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#FDA4AF" stroke-dasharray="3 3" />

      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6" fill="#E11D48" stroke="#FFFFFF" stroke-width="2" />
      <rect x="${tagX.toFixed(1)}" y="${tagY.toFixed(1)}" width="84" height="20" rx="6" fill="#0F172A" />
      <text x="${(tagX + 42).toFixed(1)}" y="${(tagY + 13.5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#FFFFFF">
        Loss = ${curLoss.toFixed(2)}
      </text>
    </svg>
  `;
}

function renderTrainingMicroscope({ step, example, causalMode, causalSelectedRow, allPosResults }) {
  const decTokens = ['<BOS>', ...example.tgtTokens];
  const targetTokens = [...example.tgtTokens, '<EOS>'];

  switch (step.microType) {
    case 'shift_align':
      return `
        <div class="micro-block">
          <div class="micro-title">Teacher Forcing 右移一位对齐（一次并行算完 5 个位置）</div>
          <div class="shift-table">
            <div class="shift-row-label">喂进 Decoder 输入 (Shifted Right)</div>
            <div class="shift-cells">
              ${decTokens.map((t) => `<span class="shift-chip shift-in">${esc(t)}</span>`).join('')}
              <span class="shift-chip shift-pad">&lt;PAD&gt;</span>
            </div>
            <div class="shift-arrows">
              ${[0, 1, 2, 3, 4, 5].map(() => `<span>↓ 预测</span>`).join('')}
            </div>
            <div class="shift-row-label">对应监督目标 (Ground Truth)</div>
            <div class="shift-cells">
              ${targetTokens.map((t) => `<span class="shift-chip shift-gt">${esc(t)}</span>`).join('')}
              <span class="shift-chip shift-pad">&lt;PAD&gt;</span>
            </div>
          </div>
          <p class="micro-note">💡 推理时要串行循环 5 次；训练时把标准答案整体右移塞进去，GPU 一次前向全部算完！</p>
        </div>
      `;

    case 'enc_attn': {
      const toks = example.srcTokens;
      return `
        <div class="micro-block">
          <div class="micro-title">Encoder 双向自注意力（4 个源词互相可见，无掩码）</div>
          <div class="heatmap-grid" style="grid-template-columns: 54px repeat(${toks.length}, 1fr);">
            <div class="hm-corner">Q \\ K</div>
            ${toks.map((t) => `<div class="hm-col-head">${esc(t)}</div>`).join('')}
            ${toks
              .map(
                (rowTok, r) => `
              <div class="hm-row-head">${esc(rowTok)}</div>
              ${example.encSelfAttn[r]
                .map(
                  (val) => `
                <div class="hm-cell" style="background:rgba(79,70,229,${(0.08 + val * 0.78).toFixed(2)});color:${val > 0.35 ? '#fff' : '#1e293b'}">
                  ${val.toFixed(2)}
                </div>
              `
                )
                .join('')}
            `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    case 'causal_mask': {
      const activeRow = Math.max(0, Math.min(4, causalSelectedRow));
      const causalMatrix = CAUSAL_RAW_SCORES.map((row, r) => {
        if (causalMode === 'raw') return row;
        const masked = row.map((v, c) => (c > r ? -Infinity : v));
        if (causalMode === 'masked') return masked;
        return computeSoftmax(masked);
      });
      const visibleToks = decTokens.slice(0, activeRow + 1).join('、');
      const blockedToks = decTokens.slice(activeRow + 1).join('、') || '无';

      return `
        <div class="micro-block">
          <div class="micro-head-inline">
            <div class="micro-title">交互式因果掩码（点击任意行查看视野）</div>
            <div class="segmented-control compact-seg">
              <button class="seg-btn ${causalMode === 'raw' ? 'active' : ''}" data-causal-mode="raw">原始分数</button>
              <button class="seg-btn ${causalMode === 'masked' ? 'active' : ''}" data-causal-mode="masked">加 -∞</button>
              <button class="seg-btn ${causalMode === 'softmax' ? 'active' : ''}" data-causal-mode="softmax">Softmax</button>
            </div>
          </div>

          <div class="causal-matrix compact-cm" style="grid-template-columns: 96px repeat(5, 1fr);">
            <div class="cm-head cm-corner">Query \\ Key</div>
            ${decTokens.map((t) => `<div class="cm-head">${esc(t)}</div>`).join('')}
            ${decTokens
              .map((rowTok, r) => {
                const isSel = r === activeRow;
                return `
                  <button class="cm-row-btn ${isSel ? 'is-selected' : ''}" data-causal-row="${r}">
                    <strong>${esc(rowTok)}</strong>
                    <small>猜 ${esc(targetTokens[r])}</small>
                  </button>
                  ${causalMatrix[r]
                    .map((val, c) => {
                      const isBlocked = c > r;
                      let display = '';
                      let cls = 'cm-cell';
                      if (isSel) cls += ' is-row-focus';
                      if (causalMode === 'raw') {
                        display = val.toFixed(1);
                        cls += isBlocked ? ' cm-warn' : ' cm-open';
                      } else if (causalMode === 'masked') {
                        display = isBlocked ? '-∞' : val.toFixed(1);
                        cls += isBlocked ? ' cm-blocked' : ' cm-open';
                      } else {
                        display = isBlocked ? '0.00' : val.toFixed(2);
                        cls += isBlocked ? ' cm-blocked-soft' : ' cm-weight';
                      }
                      const style =
                        causalMode === 'softmax' && !isBlocked
                          ? `style="background:rgba(16,185,129,${(0.14 + val * 0.75).toFixed(2)});color:${val > 0.42 ? '#fff' : '#064E3B'}"`
                          : '';
                      return `<div class="${cls}" ${style}>${display}</div>`;
                    })
                    .join('')}
                `;
              })
              .join('')}
          </div>
          <p class="micro-note highlight-note">
            第 ${activeRow + 1} 行（用 <code>${esc(decTokens[activeRow])}</code> 猜 <code>${esc(targetTokens[activeRow])}</code>）：
            可见 <b>${esc(visibleToks)}</b> ｜ 屏蔽 <b>${esc(blockedToks)}</b>
          </p>
        </div>
      `;
    }

    case 'cross_parallel': {
      return `
        <div class="micro-block">
          <div class="micro-title">Cross-Attention 并行对齐矩阵 [5 个解码位置 × 4 个源词]</div>
          <p class="micro-note">每行表示一个位置对原文的注意力权重。实际权重不一定沿对角线分布。</p>
          <div class="heatmap-grid" style="grid-template-columns: 74px repeat(4, 1fr);">
            <div class="hm-corner">Dec \\ Src</div>
            ${example.srcTokens.map((t) => `<div class="hm-col-head">${esc(t)}</div>`).join('')}
            ${decTokens
              .map(
                (dt, r) => `
              <div class="hm-row-head">${esc(dt)}</div>
              ${example.crossAttnByTurn[r]
                .map(
                  (val) => `
                <div class="hm-cell" style="background:rgba(124,58,237,${(0.08 + val * 0.82).toFixed(2)});color:${val > 0.35 ? '#fff' : '#1e293b'}">
                  ${val.toFixed(2)}
                </div>
              `
                )
                .join('')}
            `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    case 'all_probs': {
      const valid = allPosResults.filter((r) => !r.posObj.isPad);
      return `
        <div class="micro-block">
          <div class="micro-title">一次前向输出全部 5 个位置的预测概率分布 [1, 5, V]</div>
          <div class="parallel-prob-list">
            ${valid
              .map(({ posObj: p, calc }) => {
                const topProb = calc.probs[0];
                const pct = Math.round(topProb * 100);
                return `
                  <div class="pp-row">
                    <span class="pp-pair"><code>${esc(p.decInput)}</code> → <strong>${esc(p.target)}</strong></span>
                    <div class="bar-track">
                      <div class="bar-fill bar-emerald" style="width:${pct}%"></div>
                    </div>
                    <span class="pp-meta">${pct}% · Loss ${calc.loss.toFixed(2)}</span>
                  </div>
                `;
              })
              .join('')}
          </div>
          <p class="micro-note">这里与下方计算器都用每行 5 个候选词重新计算概率，便于手算。</p>
        </div>
      `;
    }

    case 'backprop_summary':
    default:
      return `
        <div class="micro-block">
          <div class="micro-title">梯度反向传播 3 条核心路径（看左图红线流动）</div>
          <ol class="bp-list compact-bp-list">
            <li><strong>顶层误差直出：</strong>交叉熵对 Logits 求导结果极其简洁：<code>∂平均损失/∂zₜ = (Pₜ − Qₜ) / 5</code>（预测概率 − 真实分布）。</li>
            <li><strong>残差高速路保梯度：</strong><code>y = x + F(x)</code> 自带 <code>+1</code> 梯度支路，6 层网络底部也能清晰收到更新信号。</li>
            <li><strong>跨桥同步更新 Encoder：</strong>梯度通过 Cross-Attention 的 <code>K_enc, V_enc</code> 流回左边，联合优化源句理解能力。</li>
          </ol>
          <div class="formula-code compact-formula">
            优化器：Adam (β₁=0.9, β₂=0.98) + Noam Warmup (前 4000 步线性热身，随后按 step⁻⁰·⁵ 衰减)
          </div>
        </div>
      `;
  }
}

function renderTrainingMathAnatomy(step) {
  switch (step.microType) {
    case 'shift_align':
      return renderModuleMathViz('embedding', { tLen: 5 });
    case 'enc_attn':
      return renderModuleMathViz('self_attn', { tLen: 4 });
    case 'causal_mask':
      return renderModuleMathViz('causal_mask', { tLen: 5, tTgt: 5 });
    case 'cross_parallel':
      return renderModuleMathViz('cross_attn', { tSrc: 4, tTgt: 5 });
    case 'all_probs':
      return renderModuleMathViz('softmax', { tLen: 5, tTgt: 5 });
    default:
      return '';
  }
}

export function renderTrainingTab({
  example,
  trainStepIdx,
  isPlaying,
  playSpeed,
  selectedNodeId,
  causalMode,
  causalSelectedRow,
  lossPosIdx,
  useLabelSmoothing,
  sandboxProb,
}) {
  const trainSteps = buildTrainingSteps(example);
  const safeStepIdx = Math.max(0, Math.min(trainSteps.length - 1, trainStepIdx));
  const step = trainSteps[safeStepIdx];
  const decTokens = ['<BOS>', ...example.tgtTokens];

  // Compute per-position losses
  const allPosResults = example.trainingPositions.map((p) => ({
    posObj: p,
    calc: computePositionLoss(p, useLabelSmoothing),
  }));
  const validResults = allPosResults.filter((r) => !r.posObj.isPad);
  const totalMeanLoss = validResults.reduce((sum, r) => sum + r.calc.loss, 0) / validResults.length;

  const selectedEntry = allPosResults[Math.max(0, Math.min(allPosResults.length - 1, lossPosIdx))];
  const { posObj, calc } = selectedEntry;

  const probVerdict =
    sandboxProb >= 0.85
      ? { text: '猜得非常稳，Loss 接近 0，几乎不扣分。', cls: 'verdict-good' }
      : sandboxProb >= 0.45
        ? { text: '信心不足，产生中等梯度提醒模型调参。', cls: 'verdict-mid' }
        : { text: '正确答案的概率越接近 0，损失增长越快。', cls: 'verdict-bad' };

  const math = renderTrainingMathAnatomy(step);
  return `
    <div class="tab-training">
      <!-- Part 1: 6-Step Training Forward State-Transition Diagram -->
      <section class="split-layout training-forward-split">
        <div class="card diagram-panel">
          <div class="panel-header">
            <div>
              <span class="phase-pill ${step.showBackprop ? 'phase-grad' : 'phase-encoder'}">
                ${step.showBackprop ? '反向传播 · 梯度更新' : '训练并行 Forward · 一次算完全句'}
              </span>
              <h3 class="panel-title">训练 · 第 ${step.step} / ${trainSteps.length} 步</h3>
            </div>
            <div class="panel-header-right">
              <span class="hint-chip">点击任意方块看模块速览</span>
              <span class="step-badge">${esc(step.badge)}</span>
            </div>
          </div>

          ${renderTransformerDiagram({
            mode: 'training',
            selectedNodeId,
            activeNodes: step.activeNodes,
            completedNodes: step.completedNodes,
            activeEdges: step.activeEdges,
            completedEdges: step.completedEdges,
            srcTokens: example.srcTokens,
            decoderInputTokens: decTokens,
            activeTensorLabel: step.activeTensorLabel,
            showBackpropAnim: step.showBackprop,
            interactive: true,
          })}

          <!-- Playback Control Bar -->
          <div class="playback-bar">
            <div class="playback-buttons">
              <button class="btn btn-ghost btn-icon" data-action="reset-step" title="回到第 1 步">
                ${icon('reset', 16)}
              </button>
              <button class="btn btn-secondary btn-icon" data-action="prev-step" ${safeStepIdx === 0 ? 'disabled' : ''} title="上一步 (←)">
                ${icon('stepBack', 16)}
              </button>
              <button class="btn btn-primary btn-play" data-action="toggle-play" title="播放 / 暂停 (空格)">
                ${isPlaying ? `${icon('pause', 16)} 暂停推演` : `${icon('play', 16)} ${safeStepIdx === trainSteps.length - 1 ? '重新播放' : '自动推演'}`}
              </button>
              <button class="btn btn-secondary btn-icon" data-action="next-step" ${safeStepIdx === trainSteps.length - 1 ? 'disabled' : ''} title="下一步 (→)">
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

            <span class="kbd-hint"><kbd>Space</kbd> 播放 · <kbd>←</kbd><kbd>→</kbd> 步进</span>
          </div>
        </div>

        <!-- Right: Current Training Step Explanation & Microscope -->
        <aside class="inference-right">
          <div class="card narration-card">
            <div class="narration-top">
              <span class="step-num-badge ${step.showBackprop ? 'badge-rose' : ''}">TRAIN STEP 0${step.step}</span>
              <span class="narration-phase">训练并行流</span>
            </div>
            <h3 class="narration-title">${esc(step.title)}</h3>
            <p class="narration-text">${esc(step.plainExplain)}</p>
          </div>

          <!-- 6-Step Quick Rail right in the training column -->
          <div class="card train-steps-card">
            <div class="train-steps-grid">
              ${trainSteps
                .map((s) => {
                  const idx = s.step - 1;
                  const st = idx === safeStepIdx ? 'is-current' : idx < safeStepIdx ? 'is-done' : '';
                  return `
                    <button class="tl-step-btn ${st}" data-goto-step="${idx}">
                      <span class="tl-num">${s.step}</span>
                      <span class="tl-text">${esc(s.shortTitle.replace(/^\d+\.\s*/, ''))}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>

          <div class="card microscope-card">
            <div class="microscope-head">
              <span>${icon('eye', 16)} 这一步的数据</span>
              <span class="micro-pill">同步联动当前步</span>
            </div>
            ${renderTrainingMicroscope({
              step,
              example,
              causalMode,
              causalSelectedRow,
              allPosResults,
            })}
            ${math ? `<details><summary>展开矩阵运算和参数</summary>${math}</details>` : ''}
          </div>
        </aside>
      </section>

      <!-- Part 2: Training Loss Calculation Method (Interactive Calculator) -->
      <section class="card training-section loss-section">
        <div class="section-header-row">
          <div>
            <span class="eyebrow">${icon('flame', 14)} 训练 LOSS 计算方法 · CROSS-ENTROPY + LABEL SMOOTHING + PADDING MASK</span>
            <h2 class="section-title">每个位置的预测概率如何与标准答案算出总 Loss？</h2>
          </div>

          <button aria-pressed="${useLabelSmoothing}" class="toggle-pill" data-action="toggle-smoothing">
            <span class="toggle-track ${useLabelSmoothing ? 'on' : ''}">
              <span class="toggle-thumb"></span>
            </span>
            <span>
              <strong>Label Smoothing (ε = ${useLabelSmoothing ? '0.1 · 已开启' : '0.0 · One-Hot'})</strong>
            </span>
          </button>
        </div>

        <div class="loss-guide">
          <p>每个位置只列 5 个候选词，在这 5 个词内重新计算概率，方便手算。这里的数值和推理页的词表概率不能直接比较。</p>
          <p>${posObj.isPad ? '第 6 格是额外的补齐示例。它不参与求和，也不增加分母。' : (() => {
            const prob = calc.probs[posObj.candidates.findIndex(c => c.isTarget)];
            return `第 ${posObj.pos} 个位置要预测「${esc(posObj.target)}」，它的概率是 ${(prob*100).toFixed(2)}%。` +
              (useLabelSmoothing
                ? `开启标签平滑后，正确词的权重为 0.9，其他四个各为 0.025。将表中最后一列相加得到 ${calc.loss.toFixed(4)}。`
                : `只看正确词，用自然对数算损失 −ln(${prob.toFixed(5)}) ≈ ${calc.loss.toFixed(4)}。概率越高，损失越小。`);
          })()}</p>
          <p>点下方各位置查看计算。结束符也要学，所以整句除以 5。额外的补齐符 &lt;PAD&gt; 不计分。</p>
        </div>
        <details><summary>展开三步公式</summary>
        <div class="loss-formula-strip">
          <div class="lfs-step">
            <span class="lfs-num">1</span>
            <div>
              <strong>Softmax 转概率</strong>
              <code>P(w) = exp(z_w) / Σ exp(z)</code>
            </div>
          </div>
          <span class="lfs-arrow">→</span>
          <div class="lfs-step">
            <span class="lfs-num">2</span>
            <div>
              <strong>逐位置交叉熵</strong>
              <code>L_t = -Σ Q_t(w) · ln P_t(w)</code>
            </div>
          </div>
          <span class="lfs-arrow">→</span>
          <div class="lfs-step">
            <span class="lfs-num">3</span>
            <div>
              <strong>忽略 &lt;PAD&gt; 求平均</strong>
              <code>Total Loss = (Σ_{t≠PAD} L_t) / N_valid</code>
            </div>
          </div>
        </div>

        </details>
        <!-- Token Position Selector & Total Mean Loss -->
        <div class="loss-overview-bar">
          <div class="loss-pos-strip">
            ${allPosResults
              .map(({ posObj: p, calc: c }, idx) => {
                const isSel = idx === lossPosIdx;
                return `
                  <button class="loss-pos-card ${isSel ? 'active' : ''} ${p.isPad ? 'is-pad' : ''}" data-loss-pos="${idx}">
                    <span class="lp-top">pos ${p.pos}</span>
                    <span class="lp-pair">${esc(p.decInput)} → <strong>${esc(p.target)}</strong></span>
                    <span class="lp-val">${p.isPad ? '忽略 (Mask=0)' : `Loss = ${c.loss.toFixed(3)}`}</span>
                  </button>
                `;
              })
              .join('')}
          </div>

          <div class="total-loss-box">
            <span class="tl-label">整句平均总 Loss</span>
            <div class="tl-big-num">${totalMeanLoss.toFixed(3)}</div>
            <span class="tl-formula">
              (${validResults.map((r) => r.calc.loss.toFixed(2)).join(' + ')}) ÷ ${validResults.length}
            </span>
          </div>
        </div>

        <!-- Deep-dive Table for Selected Position + Interactive -ln(p) Curve -->
        <div class="loss-lab-split">
          <div class="loss-table-card">
            <div class="lt-header">
              <h4>位置 ${posObj.pos} 算分拆解：输入 <code>${esc(posObj.decInput)}</code>，标准答案 <code>${esc(posObj.target)}</code></h4>
              <span class="pill ${posObj.isPad ? 'pill-slate' : 'pill-rose'}">
                ${posObj.isPad ? 'Padding Mask = 0（不计入）' : `L_${posObj.pos} = ${calc.loss.toFixed(4)}`}
              </span>
            </div>

            ${
              posObj.isPad
                ? `<div class="pad-callout">
                     <strong>🛡️ Padding Mask 生效：</strong>
                     补齐长度用的 <code>&lt;PAD&gt;</code> 设置 <code>ignore_index</code>，权重为 0，不计入总 Loss 也不反传梯度。
                   </div>`
                : ''
            }

            <table class="loss-table">
              <thead>
                <tr>
                  <th>候选词</th>
                  <th>Logit 打分</th>
                  <th>Softmax 预测 P(w)</th>
                  <th>目标 Q(w) ${useLabelSmoothing ? '(ε=0.1 平滑)' : '(One-Hot)'}</th>
                  <th>损失项 -Q·ln(P)</th>
                </tr>
              </thead>
              <tbody>
                ${posObj.candidates
                  .map((cand, i) => {
                    const pVal = calc.probs[i];
                    const qVal = calc.targets[i];
                    const term = calc.terms[i];
                    return `
                      <tr class="${cand.isTarget && !posObj.isPad ? 'row-target' : ''}">
                        <td><code>${esc(cand.token)}</code> ${cand.isTarget && !posObj.isPad ? '<span class="gt-badge">标准答案</span>' : ''}</td>
                        <td>${cand.logit.toFixed(1)}</td>
                        <td><strong>${(pVal * 100).toFixed(1)}%</strong> <small>(${pVal.toFixed(3)})</small></td>
                        <td>${qVal.toFixed(3)}</td>
                        <td class="td-loss">${term > 0 ? term.toFixed(4) : '0.0000'}</td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>

          <div class="loss-sandbox-card">
            <div class="lt-header">
              <h4>${icon('sliders', 15)} 独立练习 · 未平滑的损失 −ln(p)</h4>
              <code class="shape-chip">p = ${Math.round(sandboxProb * 100)}%</code>
            </div>
            <p class="sandbox-desc">拖动“给正确答案猜的概率 p”，直观感受猜错重罚、猜准趋近 0：</p>
            ${renderNegLogCurveSvg(sandboxProb)}
            <div class="slider-row">
              <span>5%</span>
              <input
                type="range"
                min="0.05"
                max="0.99"
                step="0.01"
                value="${sandboxProb}"
                class="gt-range"
                data-action="sandbox-prob"
              />
              <span>99%</span>
            </div>
            <div class="prob-verdict ${probVerdict.cls}">${probVerdict.text}</div>
          </div>
        </div>
      </section>
    </div>
  `;
}
