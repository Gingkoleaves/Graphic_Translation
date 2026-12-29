import { esc } from './escape.js';

export function inferenceProgress(steps, index) {
  const step = steps[index], count = steps.length;
  const caption = step.shortTitle || step.title;
  return `<div class="infer-progress">
    <strong>推理进度 <output>${index+1} / ${count}</output></strong>
    <input type="range" data-action="infer-seek" min="1" max="${count}" step="1" value="${index+1}"
      style="--done:${100*index/Math.max(1,count-1)}%"
      aria-label="拖动查看推理步骤" aria-valuetext="${index+1} / ${count} · ${esc(caption)}">
    <span title="${esc(caption)}">${esc(caption)}</span>
  </div>`;
}

// Keep the actual range mounted throughout a drag, including touch and keyboard scrubbing.
export function refreshInference(input, html) {
  const template = document.createElement('template');
  template.innerHTML = html;
  const bar = input.closest('.infer-progress');
  const next = template.content.querySelector('.infer-progress');
  const range = next.querySelector('input');
  input.style.cssText = range.style.cssText;
  input.setAttribute('aria-valuetext',range.getAttribute('aria-valuetext'));
  for (const selector of ['strong','span']) bar.querySelector(selector).replaceWith(next.querySelector(selector));
  const shell = bar.parentElement.querySelector('.diagram-shell');
  const left = shell?.scrollLeft || 0, top = shell?.scrollTop || 0;
  const expanded = bar.parentElement.querySelector('.microscope-card details')?.open;
  while (bar.nextSibling) bar.nextSibling.remove();
  const rest = document.createDocumentFragment();
  while (next.nextSibling) rest.append(next.nextSibling);
  bar.after(rest);
  const diagram = bar.parentElement.querySelector('.diagram-shell');
  if (diagram) {
    diagram.scrollLeft = left;
    diagram.scrollTop = top;
    revealOperation(diagram);
  }
  const math = bar.parentElement.querySelector('.microscope-card details');
  if (math && expanded !== undefined) math.open = expanded;
}

// Scroll only the diagram. Moving the document would displace the pointer mid-drag.
export function revealOperation(diagram) {
  const nodes = [...diagram.querySelectorAll('.op-active, [data-node-id].is-active')];
  if (!nodes.length) return;
  const frame = diagram.getBoundingClientRect();
  const boxes = nodes.map(n => n.getBoundingClientRect());
  for (const [start,end,offset] of [['top','bottom','scrollTop'],['left','right','scrollLeft']]) {
    const lo = Math.min(...boxes.map(b=>b[start])) - 12;
    const hi = Math.max(...boxes.map(b=>b[end])) + 12;
    if (hi-lo > frame[end]-frame[start]) continue;
    if (lo < frame[start]) diagram[offset] += lo-frame[start];
    else if (hi > frame[end]) diagram[offset] += hi-frame[end];
  }
}
