import { h, onLeave } from './dom.js';
import { ICONS } from './icons.js';
import { play, unlockAudio } from './audio.js';

// A second tap landing just after a screen change would hit a button nobody has read yet,
// and could skip a player's secret. Ignore taps for a moment after every change.
let changedAt = 0;
export const markChange = () => { changedAt = performance.now(); };
const tooSoon = () => performance.now() - changedAt < (globalThis.__fastTaps ? 0 : 300);

export function button(label, onTap, { kind = '', sound = 'tap', sub, ...attrs } = {}) {
  return h('button.btn', {
    type: 'button', class: kind, ...attrs,
    onclick: (e) => {
      if (tooSoon()) return;
      if (sound) play(sound);
      onTap(e);
    },
  }, h('span.btn-label', label), sub && h('span.btn-sub', sub));
}

export function iconButton(name, label, onTap, attrs = {}) {
  return h('button.icon', { type: 'button', 'aria-label': label, svg: ICONS[name], ...attrs, onclick: (e) => { play('tap'); onTap(e); } });
}

export const bar = ({ left, title, right }) =>
  h('header.bar', h('div.bar-side', left), h('div.bar-title', title), h('div.bar-side.end', right));

export function screen({ cls = '', head, body, foot }) {
  return h('div.screen', { class: cls }, head, h('main.main', body), foot && h('footer.foot', foot));
}

// ---- Options -------------------------------------------------------------------------------
export function stepper({ label, hint, value, min, max, step = 1, format = String, onChange }) {
  const out = h('output', format(value));
  const set = (v) => {
    value = Math.min(max, Math.max(min, v));
    out.textContent = format(value);
    less.disabled = value <= min;
    more.disabled = value >= max;
    onChange(value);
  };
  const less = iconButton('minus', `Less: ${label}`, () => set(value - step));
  const more = iconButton('plus', `More: ${label}`, () => set(value + step));
  less.disabled = value <= min;
  more.disabled = value >= max;
  return h('div.opt.row', h('div.opt-text', h('span.opt-label', label), hint && h('span.opt-hint', hint)), h('div.stepper', less, out, more));
}

export function choice({ label, hint, options, value, onChange }) {
  const buttons = options.map(([v, text]) =>
    h('button', {
      type: 'button', role: 'radio', 'aria-checked': String(v === value),
      onclick: async () => {
        play('tap');
        const ok = await onChange(v);
        if (ok === false) return;
        buttons.forEach((b, i) => b.setAttribute('aria-checked', String(options[i][0] === v)));
      },
    }, text));
  return h('div.opt', h('div.opt-text', h('span.opt-label', label), hint && h('span.opt-hint', hint)),
    h('div.seg', { role: 'radiogroup', 'aria-label': label, style: { '--n': options.length } }, buttons));
}

export function toggle({ label, hint, value, onChange }) {
  const sw = h('button.switch', {
    type: 'button', role: 'switch', 'aria-checked': String(!!value), 'aria-label': label,
    onclick: async () => {
      play('tap');
      const ok = await onChange(!value);
      if (ok === false) return;
      value = !value;
      sw.setAttribute('aria-checked', String(value));
    },
  }, h('i'));
  return h('div.opt.row', h('div.opt-text', h('span.opt-label', label), hint && h('span.opt-hint', hint)), sw);
}

// Any number of answers, but always at least one.
export function many({ label, hint, options, value, onChange }) {
  const on = new Set(value);
  const chips = options.map(([v, text]) => h('button.chip', {
    type: 'button', 'aria-pressed': String(on.has(v)),
    onclick: (e) => {
      if (on.has(v) && on.size === 1) return toast('Keep at least one.');
      play('tap');
      if (on.has(v)) on.delete(v); else on.add(v);
      e.currentTarget.setAttribute('aria-pressed', String(on.has(v)));
      onChange(options.map(([x]) => x).filter((x) => on.has(x)));
    },
  }, text));
  return h('div.opt', h('div.opt-text', h('span.opt-label', label), hint && h('span.opt-hint', hint)), h('div.chips', { role: 'group', 'aria-label': label }, chips));
}

// ---- Sheets --------------------------------------------------------------------------------
const clocks = new Set();
export function sheet(build, { label = 'Panel', onClose } = {}) {
  const paused = [...clocks].filter((c) => c.running);
  paused.forEach((c) => c.pause());
  const d = h('dialog.sheet', { 'aria-label': label });
  const close = () => { if (d.open) d.close(); };
  d.append(h('div.sheet-in', build(close)));
  d.addEventListener('click', (e) => { if (e.target === d) close(); });
  d.addEventListener('close', () => { d.remove(); paused.forEach((c) => c.start()); onClose?.(); });
  document.body.append(d);
  d.showModal();
  return close;
}

export function ask({ title, text, yes, no = 'Cancel', danger = false }) {
  return new Promise((resolve) => {
    let answer = false;
    sheet((close) => [
      h('h2.sheet-title', title),
      text && h('p.lead', text),
      h('div.stack', button(yes, () => { answer = true; close(); }, { kind: danger ? 'danger' : '' }), button(no, close, { kind: 'quiet' })),
    ], { label: title, onClose: () => resolve(answer) });
  });
}

let toastTimer = 0;
export function toast(text) {
  document.querySelector('.toast')?.remove();
  clearTimeout(toastTimer);
  const t = h('div.toast', { role: 'status' }, text);
  document.body.append(t);
  toastTimer = setTimeout(() => t.remove(), 3200);
}

// ---- Timer ---------------------------------------------------------------------------------
// Counts down in real time. Pauses itself if the phone is locked, the app is left or a sheet is open.
export function countdown({ seconds, onEnd, onSecond, ticks = 5, auto = true, big = false }) {
  let left = seconds * 1000;
  let last = 0;
  let id = 0;
  let shown = Math.ceil(seconds);
  let over = false;
  const num = h('span.clock-num', format(shown));
  const fill = h('i.clock-fill');
  const el = h('div.clock', { class: big ? 'big' : '', role: 'timer' }, num, h('div.clock-track', fill));
  const paint = () => {
    fill.style.transform = `scaleX(${Math.max(0, left / (seconds * 1000))})`;
    el.classList.toggle('low', left <= ticks * 1000);
  };
  const step = () => {
    const now = performance.now();
    left -= now - last;
    last = now;
    const s = Math.max(0, Math.ceil(left / 1000));
    if (s !== shown) {
      shown = s;
      num.textContent = format(s);
      if (s > 0 && s <= ticks) play(s % 2 ? 'tick' : 'tock');
      onSecond?.(s);
    }
    paint();
    if (left <= 0 && !over) {
      over = true;
      stop();
      onEnd?.();
    }
  };
  const stop = () => { clearInterval(id); id = 0; };
  const api = {
    el,
    get left() { return Math.max(0, left / 1000); },
    get running() { return !!id; },
    start() { if (!id && !over) { last = performance.now(); id = setInterval(step, 80); el.classList.remove('paused'); } },
    pause() { if (id) { step(); stop(); el.classList.add('paused'); } },
    add(s) { left += s * 1000; shown = -1; if (!id) step(); },
    stop() { over = true; stop(); },
  };
  let resume = false;
  const onVis = () => {
    if (document.visibilityState === 'hidden') { resume = !!id; api.pause(); }
    else if (resume) { resume = false; api.start(); }
  };
  document.addEventListener('visibilitychange', onVis);
  onLeave(() => { over = true; stop(); clocks.delete(api); document.removeEventListener('visibilitychange', onVis); });
  clocks.add(api);
  paint();
  if (auto) api.start();
  return api;
}
function format(s) { return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s); }

// 3, 2, 1 in the middle of the screen, then `then()`.
export function threeTwoOne(el, then, words = ['3', '2', '1']) {
  let i = 0;
  const next = () => {
    if (i === words.length) { play('go'); return then(); }
    el.textContent = words[i];
    el.classList.remove('beat');
    void el.offsetWidth; // restart the animation
    el.classList.add('beat');
    play('count');
    i++;
    id = setTimeout(next, 850);
  };
  let id = setTimeout(next, 60);
  onLeave(() => clearTimeout(id));
}

// ---- Hold to peek --------------------------------------------------------------------------
// The card only shows its face while a thumb is on the pad, so nobody reads it by accident.
// With `tuck` the card is not there at all until the pad is held. `cover` is hidden while it shows.
export function peek({ front, label = 'Hold to peek', onPeeked, tuck = false, cover }) {
  const card = h('div.peek-card', h('div.peek-face.back', { 'aria-hidden': 'true' }), h('div.peek-face.front', front));
  let downAt = 0;
  const tucked = (on) => {
    if (!tuck) return;
    card.hidden = on;
    if (cover) cover.hidden = !on;
    if (!on) card.querySelectorAll('.fit').forEach((f) => f.refit());
  };
  tucked(true);
  const pad = h('button.pad', { type: 'button' }, h('span', label));
  const open = (e) => {
    if (tooSoon() || downAt) return;
    e.preventDefault?.();
    unlockAudio();
    if (e.pointerId != null) try { pad.setPointerCapture(e.pointerId); } catch { /* synthetic event */ }
    downAt = performance.now();
    tucked(false);
    card.classList.add('up');
    pad.classList.add('on');
    play('flip');
  };
  const shut = () => {
    if (!downAt) return;
    const held = performance.now() - downAt;
    downAt = 0;
    card.classList.remove('up');
    tucked(true);
    pad.classList.remove('on');
    play('flip');
    if (held > (globalThis.__fastTaps ? 0 : 350)) onPeeked?.();
  };
  pad.addEventListener('pointerdown', open);
  pad.addEventListener('pointerup', shut);
  pad.addEventListener('pointercancel', shut);
  pad.addEventListener('lostpointercapture', shut);
  pad.addEventListener('contextmenu', (e) => e.preventDefault());
  pad.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) open(e); });
  pad.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') shut(); });
  return { el: h('div.peek', card, pad), card, pad };
}

// ---- People --------------------------------------------------------------------------------
export function nameGrid({ names, onPick, off = [], tag = () => null, picked = [] }) {
  return h('div.names', { class: names.length > 14 ? 'many' : '' }, names.map((n, i) =>
    h('button.name', {
      type: 'button', disabled: off.includes(i), 'aria-pressed': String(picked.includes(i)),
      onclick: () => { if (tooSoon()) return; play('tap'); onPick(i); },
    }, h('span', n), tag(i) && h('small', tag(i)))));
}

export function scoreList(rows, { unit = 'pt', units = 'pts', lead = true } = {}) {
  const sorted = [...rows].sort((a, b) => b.score - a.score);
  const top = Math.max(1, ...sorted.map((r) => Math.abs(r.score)));
  let rank = 0;
  return h('ol.scores', sorted.map((r, i) => {
    if (i === 0 || r.score < sorted[i - 1].score) rank = i + 1;
    return h('li', { class: lead && rank === 1 && r.score > 0 ? 'lead' : '', style: { '--w': `${Math.max(0, r.score) / top * 100}%` } },
      h('span.rank', rank), h('span.who', r.name, r.note && h('small', r.note)), h('b', r.score), h('span.unit', Math.abs(r.score) === 1 ? unit : units));
  }));
}

export const steps = (items) => h('ol.steps', items.map((t) => h('li', t)));
