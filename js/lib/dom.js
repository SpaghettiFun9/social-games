// h('button.btn.big', { onclick }, 'Start') builds a DOM node. Strings are always inserted as text.
export function h(spec, props, ...kids) {
  const [tag, ...classes] = spec.split('.');
  const el = document.createElement(tag || 'div');
  if (classes.length) el.className = classes.join(' ');
  if (props != null && (typeof props !== 'object' || props instanceof Node || Array.isArray(props))) {
    kids.unshift(props);
    props = null;
  }
  for (const key in props) {
    const v = props[key];
    if (v == null || v === false) continue;
    if (key === 'class') el.className = el.className ? `${el.className} ${v}` : v;
    else if (key === 'style') {
      if (typeof v === 'string') el.style.cssText = v;
      else for (const p in v) if (v[p] != null) el.style.setProperty(p.startsWith('--') ? p : p.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()), v[p]);
    } else if (key.startsWith('on')) el.addEventListener(key.slice(2).toLowerCase(), v);
    else if (key === 'svg') el.innerHTML = v; // only ever used with artwork from this codebase
    else if (key === 'value' || key === 'checked' || key === 'disabled' || key === 'hidden') el[key] = v;
    else el.setAttribute(key, v === true ? '' : v);
  }
  append(el, kids);
  return el;
}

function append(el, kids) {
  for (const k of kids) {
    if (k == null || k === false || k === true) continue;
    if (Array.isArray(k)) append(el, k);
    else el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  }
}

// ---- Screens -------------------------------------------------------------------------------
const leaving = [];
export const onLeave = (fn) => { leaving.push(fn); };
function runLeaving() {
  while (leaving.length) {
    try { leaving.pop()(); } catch (err) { console.error(err); }
  }
}

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function setTheme(colors) {
  const root = document.documentElement;
  for (const k of ['ground', 'ink', 'pop', 'popink']) root.style.setProperty(`--${k}`, colors[k]);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', colors.ground);
}

// Replace the whole screen. `build` runs after the old screen has cleaned up, so timers never overlap.
export function show(build, { theme, morph = false, scroll = 0 } = {}) {
  const swap = () => {
    runLeaving();
    document.querySelectorAll('dialog.sheet').forEach((d) => d.remove());
    if (theme) setTheme(theme);
    const node = build();
    document.getElementById('app').replaceChildren(node);
    window.scrollTo(0, scroll);
    node.dispatchEvent(new CustomEvent('shown'));
  };
  if (morph && document.startViewTransition && !calm()) document.startViewTransition(swap);
  else swap();
}

// Text with a long word or name in it gets smaller, so nobody's name is ever chopped in half.
const inside = (el) => { const css = getComputedStyle(el); return el.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight); };
function tame(el) {
  if (el.dataset.tamed === el.textContent || (el.style.fontSize && !el.dataset.tamed)) return;
  el.style.fontSize = '';
  el.style.overflowWrap = 'normal';
  const text = document.createRange();
  text.selectNodeContents(el);
  const room = Math.min(inside(el), inside(el.parentElement));
  const need = text.getBoundingClientRect().width;
  if (room > 0) {
    if (need > room + 1) el.style.fontSize = `${Math.floor((parseFloat(getComputedStyle(el).fontSize) * room * 2) / need) / 2}px`;
    el.dataset.tamed = el.textContent;
  }
  el.style.overflowWrap = '';
}
if (typeof document !== 'undefined') new MutationObserver(() => document.querySelectorAll('.mega, .title, .sheet-title, .name').forEach(tame)).observe(document.body, { childList: true, subtree: true });

// Shrinks text until it fits its box. The box must have a fixed size.
export function fit(el, max, min = 16) {
  const box = el.parentElement;
  if (!box) return;
  let lo = min;
  let hi = max;
  const fits = (px) => {
    el.style.fontSize = `${px}px`;
    return el.scrollWidth <= box.clientWidth + 1 && el.scrollHeight <= box.clientHeight + 1 && el.offsetWidth <= box.clientWidth + 1;
  };
  if (fits(hi)) return;
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (fits(mid)) lo = mid;
    else hi = mid;
  }
  fits(lo);
}

// A block of text that always fills its box as large as it can.
export function bigText(text, max = 120, cls = '') {
  const inner = h('span.fit-text', text);
  const box = h('div.fit', { class: cls }, inner);
  const run = () => fit(inner, max);
  requestAnimationFrame(run);
  const ro = new ResizeObserver(run);
  ro.observe(box);
  onLeave(() => ro.disconnect());
  box.setText = (t) => { inner.textContent = t; run(); };
  box.refit = run;
  return box;
}

export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
export const listNames = (names) =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
