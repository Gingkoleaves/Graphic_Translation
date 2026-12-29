import { refreshInference, revealOperation } from './components/InferenceProgress.js';
import { icon } from './components/icons.js';
import { esc } from './components/escape.js';
import { MODEL_REGISTRY } from './models/registry.js';
import {
  TRANSFORMER_EXAMPLES,
  buildInferenceSteps,
  buildTrainingSteps,
} from './models/transformer/data.js';
import { FOUNDATIONAL_MODELS } from './models/foundational/blueprints.js';
import { EMBODIED_MODELS } from './models/embodied/blueprints.js';
import { FRONTIER_MODELS } from './models/frontier/blueprints.js';
import { renderBoardView } from './components/BoardView.js';
import { renderModelDetailView } from './components/ModelDetailView.js';
import { renderGenericModelView } from './components/GenericModelView.js';

const BLUEPRINT_MODELS = {
  ...FOUNDATIONAL_MODELS,
  ...EMBODIED_MODELS,
  ...FRONTIER_MODELS,
};

const state = {
  view: 'board', // 'board' | 'model'
  activeModelId: 'transformer',
  detailMode: 'overview',
  exampleId: TRANSFORMER_EXAMPLES[0].id,
  // Quick module drawer when clicking any SVG block
  inspectedNodeId: null,
  // Timeline states (Inference / Training Forward)
  inferStepIdx: 0,
  trainStepIdx: 0,
  isPlaying: false,
  playSpeed: 6000,
  // Training interactive controls
  causalMode: 'softmax', // 'raw' | 'masked' | 'softmax'
  causalSelectedRow: 1,
  lossPosIdx: 1,
  useLabelSmoothing: false,
  sandboxProb: 0.78,
  flowTau: 0.4,
  rlReceiptId: 'ok',
  // Toast for planned models
  toastMessage: '',
};

if (typeof location!=='undefined' && location.hash==='#ellsa-inference') {
  Object.assign(state,{view:'model',activeModelId:'ellsa',detailMode:'inference'});
}
let playTimer = null;
let toastTimer = null;

function getCurrentExample() {
  return TRANSFORMER_EXAMPLES.find((e) => e.id === state.exampleId) || TRANSFORMER_EXAMPLES[0];
}

function getActiveStepCount() {
  if (state.activeModelId === 'transformer') {
    const ex = getCurrentExample();
    return state.detailMode === 'inference'
      ? buildInferenceSteps(ex).length
      : buildTrainingSteps(ex).length;
  }
  const basic = BLUEPRINT_MODELS[state.activeModelId];
  if (!basic) return 1;
  return state.detailMode === 'inference'
    ? basic.inferenceSteps.length
    : basic.trainingSteps.length;
}

function getCurrentStepIdx() {
  return state.detailMode === 'inference' ? state.inferStepIdx : state.trainStepIdx;
}

function setCurrentStepIdx(idx) {
  if (state.detailMode === 'inference') state.inferStepIdx = idx;
  else state.trainStepIdx = idx;
}

function stopPlayback() {
  if (playTimer) {
    clearInterval(playTimer);
    playTimer = null;
  }
  state.isPlaying = false;
}

function startPlayback() {
  stopPlayback();
  const total = getActiveStepCount();
  if (getCurrentStepIdx() >= total - 1) {
    setCurrentStepIdx(0);
  }
  state.isPlaying = true;
  playTimer = setInterval(() => {
    const maxIdx = getActiveStepCount() - 1;
    const cur = getCurrentStepIdx();
    if (cur < maxIdx) {
      setCurrentStepIdx(cur + 1);
      render();
    } else {
      stopPlayback();
      render();
    }
  }, state.playSpeed);
}

function showToast(msg) {
  state.toastMessage = msg;
  if (toastTimer) clearTimeout(toastTimer);
  render();
  toastTimer = setTimeout(() => {
    state.toastMessage = '';
    render();
  }, 2800);
}

function renderTopBar() {
  if (state.view === 'board') {
    return `
      <header class="app-header board-header">
        <div class="header-inner single-bar">
          <div class="brand-block">
            <div class="brand-logo">${icon('layers', 18)}</div>
            <div class="brand-title-row">
              <h1 class="brand-name">图解模型 · Graphic Translation</h1>
              <span class="brand-tag">论文图示理解画板</span>
            </div>
          </div>
          <span class="header-slogan">Native-RUA · π₀.₅ · GR00T N1.5 · Fast-WAM · MLP · CNN · RNN · ResNet · Transformer · Ora · Skydive Duo · ELLSA</span>
        </div>
      </header>
    `;
  }

  const activeModel = MODEL_REGISTRY.find((m) => m.id === state.activeModelId) || MODEL_REGISTRY[0];
  const readyModels = MODEL_REGISTRY.filter((m) => m.status === 'ready');

  return `
    <header class="app-header detail-header">
      <div class="header-inner single-bar">
        <div class="detail-bar-left">
          <button class="btn btn-ghost btn-back" data-action="back-to-board">
            ← 返回画板
          </button>
          <span class="bar-divider"></span>
          <div class="detail-model-title">
            <strong>${esc(activeModel.name)}</strong>
            <span>${esc(activeModel.subtitle)}</span>
          </div>
        </div>

        ${
          state.activeModelId === 'transformer'
            ? `
          <div class="example-picker">
            <span class="picker-label">示例：</span>
            <div class="picker-pills">
              ${TRANSFORMER_EXAMPLES.map(
                (ex) => `
                <button
                  class="example-btn ${ex.id === state.exampleId ? 'active' : ''}"
                  data-select-example="${ex.id}"
                >
                  ${esc(ex.sourceSentence)} → ${esc(ex.targetSentence)}
                </button>
              `
              ).join('')}
            </div>
          </div>
        `
            : `
          <div class="example-picker">
            <span class="picker-label">快切模型：</span>
            <div class="picker-pills">
              ${readyModels
                .map(
                  (m) => `
                <button
                  class="example-btn ${m.id === state.activeModelId ? 'active' : ''}"
                  data-open-model="${m.id}"
                >
                  ${esc(m.shortName || m.name.split(' ')[0])}
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        `
        }
      </div>
    </header>
  `;
}

function render() {
  const root = document.getElementById('app');
  if (!root) return;

  let bodyHtml = '';
  if (state.view === 'board') {
    bodyHtml = renderBoardView();
  } else if (state.activeModelId === 'transformer') {
    bodyHtml = renderModelDetailView(state, getCurrentExample());
  } else {
    const basicModel = BLUEPRINT_MODELS[state.activeModelId];
    bodyHtml = basicModel
      ? renderGenericModelView(basicModel, state)
      : renderBoardView();
  }

  root.innerHTML = `
    ${renderTopBar()}
    <main class="app-main">
      ${bodyHtml}
    </main>
    ${state.toastMessage ? `<div class="gt-toast">${esc(state.toastMessage)}</div>` : ''}
  `;
  const diagram = root.querySelector?.('.infer-progress ~ .split-layout .diagram-shell');
  if (diagram) revealOperation(diagram);
}

// Delegated click handler
document.addEventListener('click', (e) => {
  const target = e.target.closest(
    '[data-open-model], [data-switch-mode], [data-select-example], [data-node-id], [data-action], [data-goto-step], [data-set-speed], [data-causal-mode], [data-causal-row], [data-loss-pos], [data-rl-receipt]'
  );
  if (!target) return;

  // Open a model block from the Board or quick-switch bar
  if (target.dataset.openModel) {
    const model = MODEL_REGISTRY.find((m) => m.id === target.dataset.openModel);
    if (model && model.status === 'ready') {
      stopPlayback();
      state.activeModelId = model.id;
      state.view = 'model';
      state.detailMode = 'overview';
      state.inferStepIdx = 0;
      state.trainStepIdx = 0;
      state.inspectedNodeId = null;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (model) {
      showToast(`「${model.name}」卡片已预留槽位，目前 MLP / CNN / RNN / ResNet / Transformer / Ora / Skydive Duo 均已支持完整交互！`);
    }
    return;
  }

  // Switch between Inference and Training inside Model Detail
  if (target.dataset.switchMode) {
    stopPlayback();
    state.inspectedNodeId = null;
    state.detailMode = target.dataset.switchMode;
    render();
    document.querySelector?.('.mode-switcher-bar')?.scrollIntoView({block:'start'});
    return;
  }

  // Switch concrete sentence example (Transformer)
  if (target.dataset.selectExample) {
    stopPlayback();
    state.inspectedNodeId = null;
    state.exampleId = target.dataset.selectExample;
    render();
    return;
  }

  // Click any node on the SVG diagram to show quick plain-Chinese + Matrix card
  if (target.dataset.nodeId && state.view === 'model') {
    stopPlayback();
    const clicked = target.dataset.nodeId;
    state.inspectedNodeId = state.inspectedNodeId === clicked ? null : clicked;
    render();
    document.querySelector?.('.quick-node-drawer')?.scrollIntoView({block:'nearest'});
    return;
  }

  // Jump to step (works for both Inference and Training timelines)
  if (target.dataset.gotoStep !== undefined) {
    stopPlayback();
    setCurrentStepIdx(Number(target.dataset.gotoStep));
    render();
    return;
  }

  // Change playback speed
  if (target.dataset.setSpeed !== undefined) {
    state.playSpeed = Number(target.dataset.setSpeed);
    if (state.isPlaying) startPlayback();
    render();
    return;
  }

  // Training causal mask controls
  if (target.dataset.causalMode) {
    state.causalMode = target.dataset.causalMode;
    render();
    return;
  }
  if (target.dataset.causalRow !== undefined) {
    state.causalSelectedRow = Number(target.dataset.causalRow);
    render();
    return;
  }

  // Training loss position selection
  if (target.dataset.lossPos !== undefined) {
    state.lossPosIdx = Number(target.dataset.lossPos);
    render();
    return;
  }

  // Native-RUA RL receipt selection
  if (target.dataset.rlReceipt) {
    state.rlReceiptId = target.dataset.rlReceipt;
    render();
    return;
  }

  // General actions
  const action = target.dataset.action;
  if (action) {
    const total = getActiveStepCount();
    const cur = getCurrentStepIdx();

    if (action === 'back-to-board') {
      stopPlayback();
      state.view = 'board';
      state.inspectedNodeId = null;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'close-node-info') {
      state.inspectedNodeId = null;
      render();
    } else if (action === 'toggle-play') {
      if (state.isPlaying) stopPlayback();
      else startPlayback();
      render();
    } else if (action === 'prev-step') {
      stopPlayback();
      setCurrentStepIdx(Math.max(0, cur - 1));
      render();
    } else if (action === 'next-step') {
      stopPlayback();
      setCurrentStepIdx(Math.min(total - 1, cur + 1));
      render();
    } else if (action === 'reset-step') {
      stopPlayback();
      setCurrentStepIdx(0);
      render();
    } else if (action === 'toggle-smoothing') {
      state.useLabelSmoothing = !state.useLabelSmoothing;
      render();
    }
  }
});

document.addEventListener('pointerdown', e => {
  if (e.target.dataset?.action === 'infer-seek' && state.isPlaying) {
    stopPlayback();
    e.target.closest('.infer-progress').parentElement.querySelector('.btn-play').innerHTML = icon('play',16) + ' 自动推演';
  }
});

// Range input slider handler (interactive -ln(p) curve & Flow Matching tau interpolation)
document.addEventListener('input', (e) => {
  const el = e.target;
  if (!el || !el.dataset || !el.dataset.action) return;

  if (el.dataset.action === 'infer-seek') {
    stopPlayback();
    setCurrentStepIdx(el.valueAsNumber - 1);
    const current = BLUEPRINT_MODELS[state.activeModelId];
    refreshInference(el, current ? renderGenericModelView(current, state) : renderModelDetailView(state, getCurrentExample()));
    return;
  }

  if (el.dataset.action === 'flow-tau') {
    state.flowTau = Number(el.value);
    const model = BLUEPRINT_MODELS[state.activeModelId];
    if (!model) return;
    const preview = document.createElement('template');
    preview.innerHTML = renderGenericModelView(model, state);
    const curSec = el.closest('.loss-section');
    const nextSec = preview.content.querySelector('.loss-section');
    if (curSec && nextSec) {
      curSec.replaceWith(nextSec);
      document.querySelector('[data-action="flow-tau"]')?.focus();
    } else {
      render();
    }
    return;
  }

  if (el.dataset.action !== 'sandbox-prob') return;
  state.sandboxProb = Number(el.value);
  const preview = document.createElement('template');
  const model = BLUEPRINT_MODELS[state.activeModelId];
  preview.innerHTML = model ? renderGenericModelView(model, state) : renderModelDetailView(state, getCurrentExample());
  const lab = el.closest('.loss-sandbox-card');
  for (const selector of ['.shape-chip', '.curve-svg', '.prob-verdict']) {
    lab.querySelector(selector).replaceWith(preview.content.querySelector('.loss-sandbox-card ' + selector));
  }
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
  if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

  if (state.view === 'board') {
    if (e.key === 'Enter' || e.key === ' ') {
      const card = e.target.closest('[data-open-model]');
      if (card) {
        e.preventDefault();
        card.click();
      }
    }
    return;
  }

  if (e.key === 'Escape' && state.inspectedNodeId) {
    state.inspectedNodeId = null;
    render();
    return;
  }

  if (['Enter', ' '].includes(e.key) && e.target.closest('[data-node-id]')) {
    e.preventDefault();
    e.target.closest('[data-node-id]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    return;
  }
  if (state.detailMode === 'overview' || e.target.closest('button')) return;
  const total = getActiveStepCount();
  const cur = getCurrentStepIdx();
  if (e.code === 'Space') {
    e.preventDefault();
    if (state.isPlaying) stopPlayback();
    else startPlayback();
    render();
  } else if (e.code === 'ArrowRight') {
    e.preventDefault();
    stopPlayback();
    setCurrentStepIdx(Math.min(total - 1, cur + 1));
    render();
  } else if (e.code === 'ArrowLeft') {
    e.preventDefault();
    stopPlayback();
    setCurrentStepIdx(Math.max(0, cur - 1));
    render();
  }
});

render();
