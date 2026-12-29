
import { esc } from './escape.js';
import { renderTransformerDiagram } from './TransformerDiagram.js';
import { TRANSFORMER_MODULES } from '../models/transformer/data.js';
import { renderModuleMathViz } from './ModuleMathViz.js';
import { renderInferenceTab } from './InferenceTab.js';
import { renderTrainingTab } from './TrainingTab.js';

function renderQuickModuleCard(nodeId, state) {
  if (!nodeId || !TRANSFORMER_MODULES[nodeId]) return '';
  const mod = TRANSFORMER_MODULES[nodeId];
  const isTrain = state.detailMode === 'training';
  const tTgt = isTrain ? 5 : Math.max(1, state.inferStepIdx >= 10 ? state.inferStepIdx - 8 : 1);
  const mathSvg = renderModuleMathViz(nodeId, { tSrc: 4, tTgt, tLen: nodeId.startsWith('dec') || nodeId.startsWith('tgt') || nodeId === 'linear-proj' || nodeId === 'softmax-out' ? tTgt : 4 });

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
          <p class="qnd-analogy"><strong>类比：</strong>${esc(mod.analogy)}</p>
          <div class="qnd-meta">
            <span><strong>形状：</strong><code>${esc(mod.inputShape)} → ${esc(mod.outputShape)}</code></span>
            <span><strong>公式：</strong><code>${esc(mod.formula)}</code></span>
          </div>
        </div>
        ${mathSvg ? `<div class="qnd-math-col">${mathSvg}</div>` : ''}
      </div>
    </div>
  `;
}

export function renderModelDetailView(state, example) {
  const isInference = state.detailMode === 'inference';

  const overview = state.detailMode === 'overview';
  const tabs = [
    ['overview', '01　整体架构', '输入什么，最后得到什么？'],
    ['inference', '02　推理', '没有答案时，怎样逐词翻译？'],
    ['training', '03　训练与损失', '有了标准答案，怎样改进预测？'],
  ];
  const [first, second] = example.tgtTokens.map(esc);
  return `
    <div class="detail-page">
      <nav class="mode-switcher-bar" aria-label="学习步骤">
        ${tabs.map(([id, title, hint]) => `
          <button class="mode-switch-btn ${state.detailMode === id ? 'active' : ''}"
            data-switch-mode="${id}" aria-pressed="${state.detailMode === id}">
            <span class="msb-text"><strong>${title}</strong><span>${hint}</span></span>
          </button>`).join('')}
      </nav>
      <div class="demo-note">教学示例 · 词编号、注意力和预测分数为预设数据。图中每个词算一个 token（模型处理的文本单位）。</div>
      <!-- Optional Quick Node Explanation Drawer (appears when user clicks any block in SVG) -->
      ${renderQuickModuleCard(state.inspectedNodeId, state)}

      <!-- 3. Active Mode Content -->
      ${
        overview ? `
          <section class="split-layout overview">
            <div class="card diagram-panel">
              <h2 class="panel-title">从左下角开始，沿箭头往上读</h2>
              ${renderTransformerDiagram({mode: 'overview', srcTokens: example.srcTokens, selectedNodeId: state.inspectedNodeId})}
            </div>
            <aside class="card lesson">
              <span class="eyebrow">翻译任务 · ${esc(example.taskType)}</span>
              <h2>${esc(example.sourceSentence)} → ${esc(example.targetSentence)}</h2>
              <h3>① 左侧编码器读原文</h3>
              <p>输入的四个词先换成编号 <code>[${example.srcIds.join(', ')}]</code>。每个编号查出一行 512 个数。经过 6 层处理，每一行都包含了上下文信息。</p>
              <h3>② 中间箭头把这四行送到右侧</h3>
              <p>右侧的解码器一共有 6 层。每层都能用交叉注意力查阅同一份原文信息，决定这次要多参考哪些词。</p>
              <h3>③ 右侧解码器每轮选一个词</h3>
              <p>先给开始符 <code>&lt;BOS&gt;</code>，选出 <b>${first}</b>。下一轮给 <code>&lt;BOS&gt; ${first}</code>，选出 <b>${second}</b>。这样接着写，直到选出结束符 <code>&lt;EOS&gt;</code>。本例共选 5 次，译文有 4 个词。</p>
              <details><summary>怎样读图里的数字和形状？</summary>
                <p>编码器输出 [1, 4, 512] 表示 1 句话、4 个位置、每处 512 个数。图中的 ×6 表示同一种结构依次执行六层，每层有自己的参数。</p>
                <p>以词表大小 V = 37,000 为例。推理每轮取最后一个位置的概率 [1, V]，选概率最大的词。训练同时给 5 个位置打分，概率形状是 [1, 5, V]。</p>
              </details>
              <button class="btn btn-primary" data-switch-mode="inference">跟着图走一遍推理 →</button>
            </aside>
          </section>` : isInference
          ? renderInferenceTab({
              example,
              currentStepIdx: state.inferStepIdx,
              isPlaying: state.isPlaying && isInference,
              playSpeed: state.playSpeed,
              selectedNodeId: state.inspectedNodeId,
            })
          : renderTrainingTab({
              example,
              trainStepIdx: state.trainStepIdx,
              isPlaying: state.isPlaying && !isInference,
              playSpeed: state.playSpeed,
              selectedNodeId: state.inspectedNodeId,
              causalMode: state.causalMode,
              causalSelectedRow: state.causalSelectedRow,
              lossPosIdx: state.lossPosIdx,
              useLabelSmoothing: state.useLabelSmoothing,
              sandboxProb: state.sandboxProb,
            })
      }
    </div>
  `;
}
