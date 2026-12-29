import {ellsaOrder} from './EllsaOrder.js';
import { fastLab } from './FastActionLab.js';
import { fastWamDiagram } from './FastWamDiagram.js';
import { oraDiagram } from './OraDiagram.js';
import { policyOutput } from './OutputPaths.js';
import { duoParts } from '../models/frontier/duoOps.js';
import { inferenceProgress } from './InferenceProgress.js';
import { duoDiagram } from './DuoDiagram.js';
// Universal Interactive State-Transition Diagram & Detail View Engine for Foundational Models (MLP, CNN, RNN, ResNet)

import { icon } from './icons.js';
import { esc } from './escape.js';
import { renderBasicMathViz } from './BasicMathViz.js';

function computeSoftmax(values) {
  const maxV = Math.max(...values);
  const exps = values.map((v) => Math.exp(v - maxV));
  const sum = exps.reduce((a, b) => a + b, 0) || 1;
  return exps.map((e) => e / sum);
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
      <text x="${padL + plotW * 0.5}" y="${h - 6}" text-anchor="middle" font-size="10" fill="#64748B">模型给正确类别分配的概率 p</text>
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

function renderBlueprintDiagram({ diagram, step, selectedNodeId, showBackprop }) {
  if (diagram.fastwam) return fastWamDiagram({step,selectedNodeId,showBackprop});
  if (diagram.ora) return oraDiagram({step,selectedNodeId,showBackprop});
  if (diagram.duplex) return duoDiagram({diagram,step,selectedNodeId,showBackprop});
  const activeNodeSet = new Set(step.activeNodes || []);
  const completedNodeSet = new Set(step.completedNodes || []);
  const activeEdgeSet = new Set(step.activeEdges || []);
  const completedEdgeSet = new Set(step.completedEdges || []);

  const containersBoxSvg = (diagram.containers || [])
    .map((c) => {
      const boxCls = c.style === 'frozen'
        ? 'stack-box stack-frozen'
        : c.style === 'decoder'
          ? 'stack-box stack-decoder'
          : 'stack-box stack-encoder';
      return `<rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="18" class="${boxCls}" />`;
    })
    .join('');

  const containersBadgeSvg = (diagram.containers || [])
    .map((c) => {
      const pillBg = c.style === 'frozen' ? '#F1F5F9' : c.style === 'decoder' ? '#ECFDF5' : '#EEF2FF';
      const pillStroke = c.style === 'frozen' ? '#94A3B8' : c.style === 'decoder' ? '#34D399' : '#818CF8';
      const pillText = c.style === 'frozen' ? '#334155' : c.style === 'decoder' ? '#065F46' : '#3730A3';
      const badgeW = c.badgeW || 210;
      const badgeX = c.badgeX ?? (c.x + 14);
      return `
        <g class="stack-badge" transform="translate(${badgeX}, ${c.y - 13})">
          <rect x="0" y="0" width="${badgeW}" height="24" rx="12" fill="${pillBg}" stroke="${pillStroke}" stroke-width="1.2" />
          <text x="${badgeW / 2}" y="15.5" text-anchor="middle" font-size="11" font-weight="700" fill="${pillText}">${esc(c.label)}</text>
        </g>
      `;
    })
    .join('');

  const edgesSvg = diagram.edges
    .map((edge) => {
      const isActive = !showBackprop && activeEdgeSet.has(edge.id);
      const isCompleted = !showBackprop && completedEdgeSet.has(edge.id);
      const cls = ['diag-edge', `edge-${edge.kind || 'main'}`];
      if (showBackprop) cls.push('is-dim');
      else if (isActive) cls.push('is-active');
      else if (isCompleted) cls.push('is-completed');
      else if (!step.overview) cls.push('is-dim');

      const marker =
        edge.kind === 'qkv'
          ? ''
          : isActive
            ? 'url(#bm-arrow-active)'
            : edge.kind === 'bridge'
              ? 'url(#bm-arrow-bridge)'
              : edge.kind === 'loop'
                ? 'url(#bm-arrow-loop)'
                : 'url(#bm-arrow-default)';

      return `
        <g>
          <path d="${edge.d}" class="${cls.join(' ')}" fill="none" ${marker ? `marker-end="${marker}"` : ''} />
          ${isActive ? `<path d="${edge.d}" class="diag-edge-flow edge-${edge.kind || 'main'}" fill="none" />` : ''}
        </g>
      `;
    })
    .join('');

  const pillsSvg = (diagram.pills || [])
    .map((p) => {
      const isActive = !step.overview && !showBackprop && p.edgeId && activeEdgeSet.has(p.edgeId);
      const bg = isActive ? (p.activeFill || '#7C3AED') : (p.fill || '#FFFFFF');
      const stroke = p.stroke || '#CBD5E1';
      const fg = isActive ? '#FFFFFF' : (p.color || '#475569');
      const subFg = isActive ? '#EDE9FE' : (p.subColor || fg);

      if (p.vertical) {
        return `
          <g transform="translate(${p.x}, ${p.y})">
            <rect x="${-p.w / 2}" y="${-p.h / 2}" width="${p.w}" height="${p.h}" rx="${p.rx || 11}" fill="${bg}" stroke="${stroke}" stroke-width="1.2" />
            <text x="0" y="0" text-anchor="middle" dominant-baseline="middle" font-size="${p.fontSize || 9.5}" font-weight="700" fill="${fg}" transform="rotate(${p.rotate ?? 90})">${esc(p.text)}</text>
          </g>
        `;
      }
      return `
        <g transform="translate(${p.x}, ${p.y})">
          <rect x="0" y="0" width="${p.w}" height="${p.h}" rx="${p.rx || 7}" fill="${bg}" stroke="${stroke}" stroke-width="1.2" ${p.dash ? `stroke-dasharray="${p.dash}"` : ''} />
          <text x="${p.w / 2}" y="${p.sub ? p.h * 0.42 : p.h * 0.56}" text-anchor="middle" dominant-baseline="middle" font-size="${p.fontSize || 9.8}" font-weight="700" fill="${fg}">${esc(p.text)}</text>
          ${p.sub ? `<text x="${p.w / 2}" y="${p.h * 0.78}" text-anchor="middle" dominant-baseline="middle" font-size="8.4" font-weight="600" fill="${subFg}">${esc(p.sub)}</text>` : ''}
        </g>
      `;
    })
    .join('');

  const backpropSvg = showBackprop
    ? `
      <g class="backprop-layer anim-on">
        ${diagram.backpropEdges
          .map(
            (d) => `
          <path d="${d}" class="backprop-edge" fill="none" marker-end="url(#bm-arrow-grad)" />
          <path d="${d}" class="backprop-flow" fill="none" />
        `
          )
          .join('')}
        ${
          diagram.lossCallout
            ? `
          <g transform="translate(${diagram.lossCallout.x}, ${diagram.lossCallout.y})">
            <rect x="0" y="0" width="${diagram.lossCallout.w}" height="${diagram.lossCallout.h}" rx="11" fill="#FFF1F2" stroke="#E11D48" stroke-width="2" />
            <text x="${diagram.lossCallout.w / 2}" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#9F1239">${esc(diagram.lossCallout.title || 'Cross-Entropy Loss')}</text>
            <text x="${diagram.lossCallout.w / 2}" y="38" text-anchor="middle" font-size="10" fill="#BE123C">${esc(diagram.lossCallout.subtitle || '∂L/∂W 梯度沿红线逆向回传')}</text>
          </g>
          <path d="${diagram.lossCallout.arrow}" stroke="#E11D48" stroke-width="2.4" stroke-dasharray="5 4" marker-end="url(#bm-arrow-grad)" />
        `
            : ''
        }
      </g>
    `
    : '';

  const nodesSvg = diagram.nodes
    .map((node) => {
      const isSelected = selectedNodeId === node.id;
      const isActive = !showBackprop && activeNodeSet.has(node.id);
      const isCompleted = !showBackprop && completedNodeSet.has(node.id) && !isActive;
      const isDim = !step.overview && !showBackprop && !isActive && !isCompleted;

      const cls = ['diag-node', `theme-${node.theme}`, 'is-clickable'];
      if (node.frozen) cls.push('is-frozen');
      if (isSelected) cls.push('is-selected');
      if (isActive) cls.push('is-active');
      if (isCompleted) cls.push('is-completed');
      if (isDim) cls.push('is-dim');

      const cx = node.x + node.w / 2;
      const titleY = node.sub ? node.y + node.h * 0.4 : node.y + node.h * 0.54;
      const subY = node.y + node.h * 0.74;

      return `
        <g class="${cls.join(' ')}" data-node-id="${node.id}" role="button" tabindex="0" aria-label="${esc(node.title)}">
          ${
            isActive
              ? `<rect x="${node.x - 4}" y="${node.y - 4}" width="${node.w + 8}" height="${node.h + 8}" rx="13" class="node-pulse-ring" />`
              : ''
          }
          <rect x="${node.x}" y="${node.y}" width="${node.w}" height="${node.h}" rx="10" class="node-box" />
          <text x="${cx}" y="${titleY}" text-anchor="middle" dominant-baseline="middle" class="node-title">${esc(node.title)}</text>
          ${
            node.sub
              ? `<text x="${cx}" y="${subY}" text-anchor="middle" dominant-baseline="middle" class="node-sub">${esc(node.sub)}</text>`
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
    })
    .join('');

  const annSvg = (diagram.annotations || [])
    .map(
      (a) =>
        `<text x="${a.x}" y="${a.y}" ${a.anchor ? `text-anchor="${a.anchor}"` : ''} font-size="10.5" font-weight="700" fill="${a.color || '#64748B'}">${esc(a.text)}</text>`
    )
    .join('');

  return `
    ${diagram.ellsa && (step.overview || step.phase!==undefined) ? ellsaOrder(step) : ""}
    <div class="diagram-shell">
      ${
        step.activeTensorLabel
          ? `<div class="diagram-live-banner ${showBackprop ? 'banner-grad' : ''}">
               <span class="live-dot ${showBackprop ? 'dot-rose' : ''}"></span>
               <span class="live-banner-label">${showBackprop ? '反向梯度流' : '当前张量流'}</span>
               <code class="live-tensor-pill">${esc(step.activeTensorLabel)}</code>
             </div>`
          : ''
      }
      <svg class="transformer-svg" viewBox="${diagram.viewBox}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="bm-arrow-default" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#94A3B8" />
          </marker>
          <marker id="bm-arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#4F46E5" />
          </marker>
          <marker id="bm-arrow-bridge" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#7C3AED" />
          </marker>
          <marker id="bm-arrow-loop" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#059669" />
          </marker>
          <marker id="bm-arrow-grad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#E11D48" />
          </marker>
        </defs>
        <g class="containers-layer">${containersBoxSvg}</g>
        <g class="edges-layer">${edgesSvg}</g>
        <g class="nodes-layer">${nodesSvg}</g>
        ${backpropSvg}
        <g class="stack-badges-layer">${containersBadgeSvg}</g>
        <g class="pills-layer">${pillsSvg}</g>
        <g class="annotations-layer">${annSvg}</g>
      </svg>
    </div>
  `;
}

function renderQuickModuleDrawer(model, nodeId) {
  if (!nodeId || !model.modules[nodeId]) return '';
  const mod = model.modules[nodeId];
  const mathHtml = renderBasicMathViz(mod.mathSpec);
  return `
    <div class="quick-node-drawer">
      <div class="qnd-head">
        <div>
          <span class="pill pill-role-${mod.role}">${esc(mod.badge)}</span>
          <strong>${esc(mod.title)}</strong>
          <span class="qnd-en">${esc(mod.enTitle)}</span>
        </div>
        <button class="btn btn-ghost btn-xs" data-action="close-node-info" title="关闭">✕</button>
      </div>
      <div class="qnd-grid">
        <div class="qnd-text-col">
          <p class="qnd-line"><strong>人话：</strong>${esc(mod.oneLiner)}</p>
          <p class="qnd-analogy"><strong>${(model.diagram.ora||model.diagram.fastwam)?'示例':'类比'}：</strong>${esc(mod.analogy)}</p>
          <div class="qnd-meta">
            <span><strong>形状：</strong><code>${esc(mod.inputShape)} → ${esc(mod.outputShape)}</code></span>
            <span><strong>${(model.diagram.ora||model.diagram.fastwam)?'运算':'公式'}：</strong><code>${esc(mod.formula)}</code></span>
          </div>
        </div>
        ${mathHtml ? `<div class="qnd-math-col">${mathHtml}</div>` : ''}
      </div>
    </div>
  `;
}

function renderGrowingStreamStrip(growingStream) {
  if (!growingStream) return '';
  return `
    <div class="micro-divider"></div>
    <div class="micro-block">
      <div class="micro-title">${esc(growingStream.label)}</div>
      <div class="frontier-stream-strip">
        ${growingStream.tokens
          .map(
            (t) =>
              `<span class="fs-tok fs-${t.kind} ${t.isNew ? 'fs-new' : ''}">${esc(t.text)}${t.isNew ? '<i>新生成</i>' : ''}</span>`
          )
          .join('<span class="fs-sep">→</span>')}
      </div>
    </div>
  `;
}

function renderDuplexTimeline(duplex) {
  if (!duplex) return '';
  return `
    <div class="micro-divider"></div>
    <div class="micro-block">
      <div class="micro-title">四流锁步并发实时状态（One Brain, Dual Histories）</div>
      <div class="duplex-lanes">
        ${duplex.lanes
          .map(
            (lane) => `
          <div class="duplex-lane lane-${lane.status}">
            <span class="dl-tag">${esc(lane.id)}</span>
            <span class="dl-text">${esc(lane.text)}</span>
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderFlowMatchingLossLab(model, flowTau) {
  const { eyebrow, formulaNote, extraBadge, joints } = model.lossData;
  const tau = Math.max(0, Math.min(1, Number(flowTau ?? 0.4)));

  const rows = joints.map((j) => {
    const xTau = tau * j.x1 + (1 - tau) * j.x0;
    const vTrue = j.x1 - j.x0;
    const diff = j.vPred - vTrue;
    const sqErr = diff * diff;
    return { ...j, xTau, vTrue, diff, sqErr };
  });
  const mseLoss = rows.reduce((s, r) => s + r.sqErr, 0) / rows.length;

  // Mini SVG showing straight-line interpolation from x0 to x1 at current tau
  const j0 = rows[0];
  const mapX = (v) => 42 + ((v + 1.0) / 2.0) * 246; // maps [-1, 1] -> [42, 288]
  const px0 = mapX(j0.x0);
  const px1 = mapX(j0.x1);
  const pxTau = mapX(j0.xTau);

  return `
    <section class="card training-section loss-section">
      <div class="section-header-row">
        <div>
          <span class="eyebrow">${icon('flame', 14)} ${esc(eyebrow)}</span>
          <h2 class="section-title">${esc(model.name)} 如何用 Flow Matching 速度场算出 Loss？</h2>
        </div>
        <div class="panel-header-right">
          ${extraBadge ? `<span class="pill pill-indigo">${esc(extraBadge)}</span>` : ''}
          <span class="pill pill-rose">速度场 MSE = ${mseLoss.toFixed(4)}</span>
        </div>
      </div>

      <div class="loss-guide"><p>${esc(formulaNote)}</p></div>

      <div class="loss-formula-strip">
        <div class="lfs-step">
          <span class="lfs-num">1</span>
          <div>
            <strong>直线加噪插值</strong>
            <code>x_τ = τ·x₁ + (1−τ)·x₀</code>
          </div>
        </div>
        <span class="lfs-arrow">→</span>
        <div class="lfs-step">
          <span class="lfs-num">2</span>
          <div>
            <strong>目标直线速度</strong>
            <code>v* = x₁ − x₀ (常速度)</code>
          </div>
        </div>
        <span class="lfs-arrow">→</span>
        <div class="lfs-step">
          <span class="lfs-num">3</span>
          <div>
            <strong>速度场 MSE 损失</strong>
            <code>L_flow = mean( (v_θ − v*)² )</code>
          </div>
        </div>
      </div>

      <div class="loss-lab-split">
        <div class="loss-table-card">
          <div class="lt-header">
            <h4>动作块单帧 4 个典型关节速度场算分（当前 τ = ${tau.toFixed(2)}）</h4>
            <span class="pill pill-emerald">MSE = ${mseLoss.toFixed(4)}</span>
          </div>

          <table class="loss-table">
            <thead>
              <tr>
                <th>关节维度</th>
                <th>噪声 x₀</th>
                <th>真实动作 x₁</th>
                <th>当前插值 x_τ</th>
                <th>目标速度 v*</th>
                <th>预测速度 v_θ</th>
                <th>误差² (v_θ−v*)²</th>
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (r) => `
                <tr>
                  <td><strong>${esc(r.name)}</strong></td>
                  <td><code>${r.x0.toFixed(2)}</code></td>
                  <td><code>${r.x1.toFixed(2)}</code></td>
                  <td style="color:#1D4ED8;font-weight:700"><code>${r.xTau.toFixed(2)}</code></td>
                  <td><code>${r.vTrue >= 0 ? '+' : ''}${r.vTrue.toFixed(2)}</code></td>
                  <td><code>${r.vPred >= 0 ? '+' : ''}${r.vPred.toFixed(2)}</code></td>
                  <td class="td-loss">${r.sqErr.toFixed(4)}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
          <p class="lt-footnote">
            💡 拖动右侧时间步 <code>τ</code> 滑块：<code>x_τ</code> 从纯噪声 <code>x₀</code> 沿直线匀速滑向真实动作 <code>x₁</code>，而目标速度 <code>v* = x₁ − x₀</code> 沿整条直线保持恒定——这就是 Flow Matching 只需几步就能生成丝滑动作的秘诀！
          </p>
        </div>

        <div class="loss-sandbox-card">
          <div class="lt-header">
            <h4>${icon('sliders', 15)} 拖动流时间步 τ 观察直线插值</h4>
            <code class="shape-chip">τ = ${tau.toFixed(2)}</code>
          </div>
          <p class="sandbox-desc">以「${esc(j0.name)}」为例，拖动 τ ∈ [0, 1] 观察 x_τ 如何从噪声流向目标动作：</p>
          <svg viewBox="0 0 330 120" class="curve-svg">
            <line x1="28" y1="62" x2="302" y2="62" stroke="#CBD5E1" stroke-width="1.5" />
            <line x1="${px0.toFixed(1)}" y1="62" x2="${px1.toFixed(1)}" y2="62" stroke="#4F46E5" stroke-width="4" stroke-linecap="round" />

            <!-- x0 noise point -->
            <circle cx="${px0.toFixed(1)}" cy="62" r="7" fill="#F1F5F9" stroke="#64748B" stroke-width="2" />
            <text x="${px0.toFixed(1)}" y="86" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">x₀=${j0.x0.toFixed(2)}</text>
            <text x="${px0.toFixed(1)}" y="99" text-anchor="middle" font-size="8.5" fill="#64748B">纯噪声 (τ=0)</text>

            <!-- x1 target action point -->
            <circle cx="${px1.toFixed(1)}" cy="62" r="7" fill="#D1FAE5" stroke="#059669" stroke-width="2" />
            <text x="${px1.toFixed(1)}" y="86" text-anchor="middle" font-size="9.5" font-weight="700" fill="#065F46">x₁=${j0.x1.toFixed(2)}</text>
            <text x="${px1.toFixed(1)}" y="99" text-anchor="middle" font-size="8.5" fill="#047857">真动作 (τ=1)</text>

            <!-- Moving x_tau point -->
            <circle cx="${pxTau.toFixed(1)}" cy="62" r="8.5" fill="#2563EB" stroke="#FFFFFF" stroke-width="2" />
            <rect x="${Math.max(10, Math.min(226, pxTau - 48)).toFixed(1)}" y="14" width="96" height="22" rx="6" fill="#0F172A" />
            <text x="${(Math.max(10, Math.min(226, pxTau - 48)) + 48).toFixed(1)}" y="28.5" text-anchor="middle" font-size="9.8" font-weight="700" fill="#FFFFFF">
              x_τ = ${j0.xTau.toFixed(2)}
            </text>
            <line x1="${pxTau.toFixed(1)}" y1="36" x2="${pxTau.toFixed(1)}" y2="52" stroke="#2563EB" stroke-dasharray="2 2" />
          </svg>
          <div class="slider-row">
            <span>τ=0 (纯噪声)</span>
            <input type="range" min="0" max="1" step="0.02" value="${tau}" class="gt-range" data-action="flow-tau" />
            <span>τ=1 (真动作)</span>
          </div>
          <div class="prob-verdict verdict-good">
            当前直线插值：<code>${tau.toFixed(2)}×(${j0.x1.toFixed(2)}) + ${(1 - tau).toFixed(2)}×(${j0.x0.toFixed(2)}) = ${j0.xTau.toFixed(2)}</code>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderRuaSftRlLossLab(model, rlReceiptId) {
  const { eyebrow, sftTokens, receipts } = model.lossData;
  const sftLoss =
    sftTokens.reduce((sum, t) => sum + -Math.log(Math.max(1e-6, t.prob)), 0) / sftTokens.length;
  const activeReceipt = receipts.find((r) => r.id === rlReceiptId) || receipts[0];
  const advantage = activeReceipt.reward - activeReceipt.baseline;
  const rlObj = -advantage * activeReceipt.logProb;
  const isPositive = advantage >= 0;

  return `
    <section class="card training-section loss-section">
      <div class="section-header-row">
        <div>
          <span class="eyebrow">${icon('flame', 14)} ${esc(eyebrow)}</span>
          <h2 class="section-title">Native-RUA 如何用「SFT 代码监督 + 在线物理回执 RL」算出 Loss？</h2>
        </div>
        <span class="pill pill-indigo">SFT CE = ${sftLoss.toFixed(3)} ｜ RL 优势 A = ${advantage >= 0 ? '+' : ''}${advantage.toFixed(2)}</span>
      </div>

      <div class="loss-formula-strip">
        <div class="lfs-step">
          <span class="lfs-num">1</span>
          <div>
            <strong>SFT 监督微调</strong>
            <code>L_SFT = -mean ln P_θ(2D点 &amp; Python代码)</code>
          </div>
        </div>
        <span class="lfs-arrow">→</span>
        <div class="lfs-step">
          <span class="lfs-num">2</span>
          <div>
            <strong>真机/仿真物理回执</strong>
            <code>Advantage A = R(回执) − Baseline</code>
          </div>
        </div>
        <span class="lfs-arrow">→</span>
        <div class="lfs-step">
          <span class="lfs-num">3</span>
          <div>
            <strong>在线 RL + 巩固 SFT</strong>
            <code>L = -A · ln π_θ(code) + λ·L_SFT</code>
          </div>
        </div>
      </div>

      <div class="loss-lab-split">
        <!-- Left: Stage 1 SFT Token Cross-Entropy -->
        <div class="loss-table-card">
          <div class="lt-header">
            <h4>① SFT 监督：对 2D 指点与 Python 子目标 Token 算交叉熵</h4>
            <span class="pill pill-emerald">均损失 ${sftLoss.toFixed(3)}</span>
          </div>
          <table class="loss-table">
            <thead>
              <tr>
                <th>目标代码 / 2D 指点片段</th>
                <th>VLM 预测概率 P</th>
                <th>交叉熵 -ln(P)</th>
              </tr>
            </thead>
            <tbody>
              ${sftTokens
                .map((t) => {
                  const ce = -Math.log(Math.max(1e-6, t.prob));
                  return `
                    <tr>
                      <td><code>${esc(t.token)}</code></td>
                      <td><strong>${Math.round(t.prob * 100)}%</strong></td>
                      <td class="td-loss">${ce.toFixed(4)}</td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
          <p class="lt-footnote">
            💡 因为 3D 几何三角化完全无参数，梯度无需穿过不可微的几何求解，直接监督 VLM 的 2D 网格指点与相对代码语法即可！
          </p>
        </div>

        <!-- Right: Stage 2 Interactive Online RL Receipt Selector -->
        <div class="loss-sandbox-card">
          <div class="lt-header">
            <h4>② 点击不同「物理执行回执」，体验在线 RL 策略优化</h4>
            <span class="pill ${isPositive ? 'pill-emerald' : 'pill-rose'}">
              A = ${advantage >= 0 ? '+' : ''}${advantage.toFixed(2)}
            </span>
          </div>

          <div class="rl-receipt-grid">
            ${receipts
              .map(
                (r) => `
              <button class="rl-receipt-card ${r.id === activeReceipt.id ? 'active' : ''}" data-rl-receipt="${r.id}">
                <span class="rl-tag ${r.reward > 0 ? 'rl-pos' : 'rl-neg'}">${esc(r.tag)} (R=${r.reward >= 0 ? '+' : ''}${r.reward.toFixed(1)})</span>
                <strong>${esc(r.title)}</strong>
              </button>
            `
              )
              .join('')}
          </div>

          <div class="formula-code compact-formula">${esc(activeReceipt.code)}</div>
          <div class="prob-verdict ${isPositive ? 'verdict-good' : 'verdict-bad'}">
            <strong>RL 目标项：</strong><code>-A·ln π = -(${advantage >= 0 ? '+' : ''}${advantage.toFixed(2)}) × (${activeReceipt.logProb.toFixed(2)}) = ${rlObj >= 0 ? '+' : ''}${rlObj.toFixed(3)}</code><br />
            ${esc(activeReceipt.effect)}
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderBasicLossCalculator(model, state) {
  if (model.lossData?.mode === 'flow_matching') {
    return renderFlowMatchingLossLab(model, state.flowTau);
  }
  if (model.lossData?.mode === 'rua_sft_rl') {
    return renderRuaSftRlLossLab(model, state.rlReceiptId);
  }
  const sandboxProb = state.sandboxProb;
  const { sampleDesc, candidates, eyebrow, customFormulaSteps, note } = model.lossData;
  const probs = computeSoftmax(candidates.map((c) => c.logit));
  const targetIdx = candidates.findIndex((c) => c.isTarget);
  const targetProb = probs[targetIdx] || 0.5;
  const totalLoss = -Math.log(Math.max(1e-9, targetProb));
  const formulaSteps = customFormulaSteps || [
    { title: 'Softmax 算概率', formula: 'P_c = exp(z_c) / Σ exp(z)' },
    { title: '交叉熵 Loss', formula: 'L = -ln P(正确类)' },
    { title: '求导回传', formula: '∂L/∂z = P - Q' },
  ];

  const probVerdict =
    sandboxProb >= 0.85
      ? { text: '当正确类别的概率趋近 1，损失就趋近 0。', cls: 'verdict-good' }
      : sandboxProb >= 0.45
        ? { text: '试着向右拖，观察损失怎样下降。', cls: 'verdict-mid' }
        : { text: '给正确类别的概率越接近 0，损失增长越快。', cls: 'verdict-bad' };

  return `
    <section class="card training-section loss-section">
      <div class="section-header-row">
        <div>
          <span class="eyebrow">${icon('flame', 14)} ${esc(eyebrow || '训练 LOSS 计算方法 · CROSS-ENTROPY LOSS')}</span>
          <h2 class="section-title">${esc(model.name)} 如何算出 Loss 并求梯度？</h2>
        </div>
        <span class="pill pill-rose">当前样本 CE = ${totalLoss.toFixed(4)}</span>
      </div>

      <div class="loss-guide"><p>正确目标为「${esc(candidates[targetIdx].label)}」。Softmax 归一化后概率为 ${targetProb.toFixed(5)}，负对数损失 −ln(${targetProb.toFixed(5)}) ≈ ${totalLoss.toFixed(4)}。${note ? ' ' + esc(note) : ''}</p></div>
      <div class="loss-formula-strip">
        ${formulaSteps
          .map(
            (fs, idx) => `
          ${idx > 0 ? '<span class="lfs-arrow">→</span>' : ''}
          <div class="lfs-step">
            <span class="lfs-num">${idx + 1}</span>
            <div>
              <strong>${esc(fs.title)}</strong>
              <code>${esc(fs.formula)}</code>
            </div>
          </div>
        `
          )
          .join('')}
      </div>

      <div class="loss-lab-split">
        <div class="loss-table-card">
          <div class="lt-header">
            <h4>${esc(sampleDesc)}</h4>
            <span class="pill pill-emerald">正确类概率 ${(targetProb * 100).toFixed(1)}%</span>
          </div>

          <table class="loss-table">
            <thead>
              <tr>
                <th>类别</th>
                <th>Logit z</th>
                <th>Softmax P(c)</th>
                <th>真实标签 Q(c)</th>
                <th>梯度 P - Q</th>
                <th>损失 -Q·ln(P)</th>
              </tr>
            </thead>
            <tbody>
              ${candidates
                .map((c, i) => {
                  const p = probs[i];
                  const q = c.isTarget ? 1 : 0;
                  const grad = p - q;
                  const term = q > 0 ? -Math.log(Math.max(1e-9, p)) : 0;
                  return `
                    <tr class="${c.isTarget ? 'row-target' : ''}">
                      <td><strong>${esc(c.label)}</strong> ${c.isTarget ? '<span class="gt-badge">真实类</span>' : ''}</td>
                      <td>${c.logit.toFixed(2)}</td>
                      <td><strong>${(p * 100).toFixed(1)}%</strong></td>
                      <td>${q.toFixed(1)}</td>
                      <td><code>${grad >= 0 ? '+' : ''}${grad.toFixed(3)}</code></td>
                      <td class="td-loss">${term > 0 ? term.toFixed(4) : '0.0000'}</td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
          <p class="lt-footnote">
            💡 看「梯度 P - Q」一列：真实类梯度为负（<code>${(targetProb - 1).toFixed(3)}</code>），梯度下降会<strong>拉高</strong>它的得分；错误类梯度为正，会<strong>压低</strong>它们的得分！
          </p>
        </div>

        <div class="loss-sandbox-card">
          <div class="lt-header">
            <h4>${icon('sliders', 15)} 亲手拖动感受 -ln(p) 惩罚曲线</h4>
            <code class="shape-chip">p = ${Math.round(sandboxProb * 100)}%</code>
          </div>
          <p class="sandbox-desc">拖动模型给正确类别分配的概率 p，观察交叉熵 Loss 的变化：</p>
          ${renderNegLogCurveSvg(sandboxProb)}
          <div class="slider-row">
            <span>5%</span>
            <input type="range" min="0.05" max="0.99" step="0.01" value="${sandboxProb}" class="gt-range" data-action="sandbox-prob" />
            <span>99%</span>
          </div>
          <div class="prob-verdict ${probVerdict.cls}">${probVerdict.text}</div>
        </div>
      </div>
    </section>
  `;
}

export function renderGenericModelView(model, state) {
  if (model.diagram.duplex) {
    const ops = model.inferenceSteps;
    model = {...model, inferenceSteps:ops, modules:{...model.modules,...duoParts(ops)},
      diagram:{...model.diagram, ops}};
  }
  const overview = state.detailMode === 'overview';
  const guides = {
    mlp: ['怎样根据四个测量值认出花的种类？','把四个数按不同的权重组合起来，得到一组新特征。ReLU 把负数变成 0，正数保留。','把新特征再组合成三个分数。Softmax 把它们转成总和为 1 的概率，选择最大的一项。'],
    cnn: ['怎样从像素认出手写数字？','一个小窗口在图片各处滑动，用同一组权重寻找笔画。接着把负数变成 0，每个小区域保留最大值。','把剩下的数排成一行，给 0 到 9 分别打分，再转成概率。上面只列出概率最高的三类。'],
    rnn: ['怎样判断一句评论的感情色彩？','每次读一个词，把这个词的表示和上次留下的一组数一起处理，得到新的记忆。图中四步共用同一套参数。','读到“很棒”之后，用最后的记忆给正面、负面打分，再转成两个概率。'],
    resnet: ['图里的分叉和加号有什么用？','从图片已经提取出的特征开始。主路计算需要补充的信息，旁路把原来的数直接送到加号处。两路形状一致，才能逐项相加。','这里简化为一个残差块接分类器。对各张特征图求平均，再用这些数判断图里是哪种动物。'],
  };
  const [question, process, result, trainNote] = model.overviewGuide || guides[model.id] || [
    '模型怎样把输入变成输出？',
    '沿着架构图箭头，观察数据逐步经过各层变换。',
    '在输出端形成最终预测。',
    '',
  ];
  const isInference = state.detailMode === 'inference';
  const steps = isInference ? model.inferenceSteps : model.trainingSteps;
  const rawIdx = isInference ? state.inferStepIdx : state.trainStepIdx;
  const safeIdx = Math.max(0, Math.min(steps.length - 1, rawIdx));
  const step = steps[safeIdx];
  const showBackprop = !isInference && Boolean(step.showBackprop);

  return `
    <div class="detail-page">
      <!-- 1. Compact Input / Output Data Format Card -->
      <section class="card io-format-card">
        <div class="io-format-head">
          <div class="io-format-title-group">
            <span class="eyebrow">${icon('box', 14)} 输入与输出数据格式 · I/O DATA FORMAT</span>
            <span class="io-dim-inline">${esc(model.dimGlossary)}</span>
          </div>
          <span class="pill pill-indigo">${esc(model.taskType)}</span>
        </div>

        <div class="io-compact-grid">
          <div class="io-compact-box io-in">
            <div class="io-row-top">
              <span class="io-tag tag-indigo">输入 Input</span>
              <code class="shape-chip">${esc(model.io.inShape)}</code>
            </div>
            <div class="io-tokens-inline">
              ${model.io.inChips
                .map(
                  (c) => `
                <span class="mini-tok tok-in">
                  <b>${esc(c.text)}</b>
                  <small>${esc(c.sub)}</small>
                </span>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="io-compact-arrow">
            <span class="io-model-chip">${esc(model.io.modelChip)}<small>${esc(model.io.modelSub)}</small></span>
            ${icon('arrowRight', 18)}
          </div>

          <div class="io-compact-box io-out">
            <div class="io-row-top">
              <span class="io-tag tag-emerald">输出 Output</span>
              <code class="shape-chip">${esc(model.io.outShape)}</code>
            </div>
            <div class="io-tokens-inline">
              ${model.io.outChips
                .map(
                  (c) => `
                <span class="mini-tok ${c.winner ? 'tok-out' : ''}">
                  <b>${esc(c.text)}</b>
                  <small>${esc(c.sub)}</small>
                </span>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>

      <nav class="mode-switcher-bar" aria-label="学习步骤">
        ${[['overview','01　整体架构'],['inference','02　推理'],['training','03　训练与损失']].map(([id,title]) => `
          <button class="mode-switch-btn ${state.detailMode === id ? 'active' : ''}" data-switch-mode="${id}" aria-pressed="${state.detailMode === id}"><strong>${title}</strong></button>`).join('')}
      </nav>
      <div class="demo-note">教学示例 · 图中的数值为预设数据。训练算例使用单独的示例分数。${model.id === 'cnn' ? '损失表只取四类重新计算概率，实际分类要算全部十类。' : ''}</div>
      ${model.diagram.duplex && (overview || isInference) ? '<div class="sd-jump">四流图展示语音输出。<a href="#duo-policy">查看独立的机器人动作实验 ↓</a></div>' : ''}
      ${renderQuickModuleDrawer(model, state.inspectedNodeId)}
      ${overview ? `
        <section class="split-layout overview">
          <div class="card diagram-panel">${renderBlueprintDiagram({diagram:model.diagram,step:{overview:true},selectedNodeId:state.inspectedNodeId})}</div>
          <aside class="card lesson">
            <h2>${esc(question)}</h2>
            <h3>沿箭头看输入怎样变化</h3><p>${esc(process)}</p>
            <h3>怎样得到预测？</h3><p>${esc(result)}</p>
            <h3>训练时多了什么？</h3><p>${esc(trainNote || '有了正确类别，就能看模型给它分了多少概率。概率越低，损失越大。反向传播算出每个参数怎么影响损失，优化器据此调整参数。')}</p>
            <button class="btn btn-primary" data-switch-mode="inference">逐步查看推理 →</button>
          </aside>
        </section>` : `
      ${isInference ? inferenceProgress(steps,safeIdx) : ''}
      <!-- 3. State-Transition Diagram + Right Step Narration & Matrix/Weight Anatomy -->
      <section class="split-layout training-forward-split">
        <div class="card diagram-panel">
          <div class="panel-header">
            <div>
              <span class="phase-pill ${showBackprop ? 'phase-grad' : isInference ? 'phase-decoder' : 'phase-encoder'}">
                ${showBackprop ? '反向传播 · 梯度更新权重' : isInference ? '推理时序 Forward' : '训练时序 Forward'}
              </span>
              <h3 class="panel-title">
                ${isInference ? '推理时序高亮状态转移图' : '训练时 Forward 与反传高亮图'} · 第 ${step.step} / ${steps.length} 步
              </h3>
            </div>
            <div class="panel-header-right">
              <span class="hint-chip">点击任意方块看模块速览</span>
              <span class="step-badge">${esc(step.badge)}</span>
            </div>
          </div>

          ${renderBlueprintDiagram({
            diagram: model.diagram,
            step,
            selectedNodeId: state.inspectedNodeId,
            showBackprop,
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
                ${state.isPlaying ? `${icon('pause', 16)} 暂停推演` : `${icon('play', 16)} ${safeIdx === steps.length - 1 ? '重新播放' : '自动推演'}`}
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
                    `<button class="speed-btn ${state.playSpeed === ms ? 'active' : ''}" data-set-speed="${ms}">${lbl}</button>`
                )
                .join('')}
            </div>

            <span class="kbd-hint"><kbd>Space</kbd> 播放 · <kbd>←</kbd><kbd>→</kbd> 步进</span>
          </div>
        </div>

        <aside class="inference-right">
          <div class="card narration-card">
            <div class="narration-top">
              <span class="step-num-badge ${showBackprop ? 'badge-rose' : ''}">
                ${isInference ? 'STEP' : 'TRAIN'} ${String(step.step).padStart(2,'0')}
              </span>
              <span class="narration-phase">${esc(model.name)}</span>
            </div>
            <h3 class="narration-title">${esc(step.title)}</h3>
            <p class="narration-text">${esc(step.plainExplain)}</p>
          </div>

          <!-- Step Quick Rail -->
          <div class="card train-steps-card">
            <div class="train-steps-grid">
              ${steps
                .map((s) => {
                  const idx = s.step - 1;
                  const st = idx === safeIdx ? 'is-current' : idx < safeIdx ? 'is-done' : '';
                  return `
                    <button class="tl-step-btn ${st}" data-goto-step="${idx}">
                      <span class="tl-num">${s.step}</span>
                      <span class="tl-text">${esc(s.shortTitle)}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>

          <!-- Sub-module Color-Coded Matrix / Weight / Bias / Slope Visualizer -->
          <div class="card microscope-card">
            <div class="microscope-head">
              <span>${icon('eye', 16)} 这一步的数据</span>
              <span class="micro-pill">同步联动当前步</span>
            </div>
            <details ${model.defaultOpenMath ? 'open' : ''}><summary>展开矩阵运算和参数</summary>${renderBasicMathViz(step.mathSpec)}</details>
            ${renderGrowingStreamStrip(step.growingStream)}
            ${renderDuplexTimeline(step.duplexTimeline)}
            ${
              step.bars
                ? `
              <div class="micro-divider"></div>
              <div class="micro-block">
                <div class="micro-title">${esc(step.barsTitle || '当前数值分布')}</div>
                <div class="prob-bars">
                  ${step.bars
                    .map(
                      (b) => `
                    <div class="bar-row ${b.color === 'emerald' ? 'is-winner' : ''}">
                      <span class="bar-label">${esc(b.label)}</span>
                      <div class="bar-track">
                        <div class="bar-fill bar-${b.color === 'indigo' ? 'violet' : b.color}" style="width:${Math.max(3, b.pct)}%"></div>
                      </div>
                      <span class="bar-val">${esc(b.val)}</span>
                    </div>
                  `
                    )
                    .join('')}
                </div>
              </div>
            `
                : ''
            }
          </div>
        </aside>
      </section>

      <!-- 4. Training Loss Calculator (shown in Training mode) -->
      ${!isInference ? renderBasicLossCalculator(model, state) : ''}`}
      ${model.id==='ellsa' && (!isInference || step.phase===4) ? fastLab() : ''}
      ${model.diagram.duplex && (overview || isInference) ? policyOutput() : ''}
    </div>
  `;
}
