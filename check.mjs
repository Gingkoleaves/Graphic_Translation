import assert from 'node:assert/strict';
import { MODEL_REGISTRY } from './src/models/registry.js';
import { FOUNDATIONAL_MODELS } from './src/models/foundational/blueprints.js';
import { EMBODIED_MODELS } from './src/models/embodied/blueprints.js';
import { FRONTIER_MODELS } from './src/models/frontier/blueprints.js';
import { TRANSFORMER_EXAMPLES, buildInferenceSteps, buildTrainingSteps } from './src/models/transformer/data.js';

// Exercise the app's delegated click handlers without a browser or DOM dependency.
const handlers = {};
const root = {};
globalThis.document = {
  getElementById: () => root,
  addEventListener(key, handler) { handlers[key] = handler; },
};
globalThis.window = { scrollTo() {} };
await import('./src/app.js');

function click(dataset) {
  handlers.click({ target: { closest: () => ({ dataset }) } });
  assert.ok(!/NaN|undefined/.test(root.innerHTML), JSON.stringify(dataset));
}

const models = { ...FOUNDATIONAL_MODELS, ...EMBODIED_MODELS, ...FRONTIER_MODELS };
const ready = MODEL_REGISTRY.filter(m => m.status === 'ready').map(m => m.id);
assert.deepEqual([...ready].sort(), [...Object.keys(models), 'transformer'].sort());

for (const id of ready) {
  const model = models[id];
  for (const example of model ? [null] : TRANSFORMER_EXAMPLES) {
    click({ openModel: id });
    if (example) click({ selectExample: example.id });
    assert.ok(root.innerHTML.includes('class="card lesson"'), id);
    for (const mode of ['inference', 'training']) {
      click({ switchMode: mode });
      const steps = model ? model[mode + 'Steps']
        : mode === 'inference' ? buildInferenceSteps(example) : buildTrainingSteps(example);
      assert.ok(steps.length, id + mode);
      for (let i = 0; i < steps.length; i++) {
        click({ gotoStep: String(i) });
        assert.ok(root.innerHTML.includes('第 ' + (i + 1) + ' / ' + steps.length + ' 步'), id + mode + i);
      }
    }
    if (example) {
      assert.ok(root.innerHTML.includes('loss-sandbox-card'));
      for (let pass = 0; pass < 2; pass++) {
        for (const i of example.trainingPositions.keys()) click({ lossPos: String(i) });
        assert.ok(root.innerHTML.includes('第 6 格'));
        click({ action: 'toggle-smoothing' });
      }
    }
    click({ action: 'back-to-board' });
    console.log(id, example?.id || '', 'OK');
  }
}
