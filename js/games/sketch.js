import { h, bigText, onLeave } from '../lib/dom.js';
import { button, iconButton, countdown, markChange, nameGrid, peek, ask } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { int } from '../lib/random.js';
import { drawWords } from '../lib/words.js';
import { passAct } from '../lib/pass.js';

const INKS = [['#1c1720', 'Black'], ['#d8331f', 'Red'], ['#1f55c9', 'Blue'], ['#15804d', 'Green'], ['#f0a500', 'Yellow']];
const PAPER = '#fffaf0';

// A small sketch pad. Lines are kept as points, so undo works and nothing blurs when the screen changes size.
function pad() {
  const canvas = h('canvas');
  const wrap = h('div.canvas-wrap', canvas);
  const ctx = canvas.getContext('2d');
  const lines = [];
  let ink = INKS[0][0];
  let width = 0.016;
  let live = null;
  const place = (e) => { const r = wrap.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.width]; };
  const stroke = (line, from = 0) => {
    const w = wrap.clientWidth;
    const p = line.points.map(([x, y]) => [x * w, y * w]);
    ctx.strokeStyle = ctx.fillStyle = line.ink;
    ctx.lineWidth = line.width * w;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    if (p.length < 2) { ctx.arc(p[0][0], p[0][1], ctx.lineWidth / 2, 0, 7); return ctx.fill(); }
    const i0 = Math.max(0, from - 2);
    ctx.moveTo(...p[i0]);
    for (let i = i0 + 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1];
      const [bx, by] = p[i];
      ctx.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2);
    }
    ctx.lineTo(...p[p.length - 1]);
    ctx.stroke();
  };
  const redraw = () => {
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = wrap.clientWidth * dpr;
    canvas.height = wrap.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, wrap.clientWidth, wrap.clientHeight);
    lines.forEach((l) => stroke(l));
  };
  const ro = new ResizeObserver(redraw);
  ro.observe(wrap);
  onLeave(() => ro.disconnect());
  wrap.addEventListener('pointerdown', (e) => {
    if (live || wrap.classList.contains('small')) return;
    e.preventDefault();
    try { wrap.setPointerCapture(e.pointerId); } catch { /* synthetic event */ }
    live = { id: e.pointerId, line: { ink, width, points: [place(e)] } };
    lines.push(live.line);
    stroke(live.line);
  });
  wrap.addEventListener('pointermove', (e) => {
    if (live?.id !== e.pointerId) return;
    const from = live.line.points.length;
    for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) live.line.points.push(place(x));
    stroke(live.line, from);
  });
  for (const type of ['pointerup', 'pointercancel']) wrap.addEventListener(type, (e) => { if (live?.id === e.pointerId) live = null; });
  const dots = h('div.inks', INKS.map(([c, name]) => h('button.dot', {
    type: 'button', 'aria-label': name, 'aria-pressed': String(c === ink), style: { '--c': c },
    onclick: (e) => { ink = c; width = 0.016; dots.querySelectorAll('[aria-pressed]').forEach((d) => d.setAttribute('aria-pressed', String(d === e.currentTarget))); },
  }, h('i'))),
  h('button.dot', { type: 'button', 'aria-label': 'Eraser', 'aria-pressed': 'false', style: { '--c': PAPER }, onclick: (e) => { ink = PAPER; width = 0.07; dots.querySelectorAll('[aria-pressed]').forEach((d) => d.setAttribute('aria-pressed', String(d === e.currentTarget))); } }, h('i.rub')),
  iconButton('undo', 'Undo', () => { lines.pop(); redraw(); }),
  iconButton('trash', 'Start again', async () => { if (lines.length && await ask({ title: 'Rub it all out?', yes: 'Rub it out', no: 'Keep it' })) { lines.length = 0; redraw(); } }));
  return { wrap, dots, lines };
}

const artistOf = (s, n) => (s.first + s.turn) % n;
const next = (c) => {
  const turn = c.s.turn + 1;
  if (turn >= c.s.total) c.finishSides(c.players.map((name, i) => ({ name, score: c.s.scores[i] })));
  else c.go('ready', { turn, word: null });
};

export default {
  packs: 'draw',
  levels: true,
  options: (n) => [
    { id: 'seconds', kind: 'step', label: 'Time to draw', value: 90, min: 30, max: 180, step: 15, format: (s) => `${s} s` },
    { id: 'rounds', kind: 'step', label: 'Drawings each', value: n > 6 ? 1 : 2, min: 1, max: 6 },
  ],
  start: (c) => ({ screen: 'ready', first: int(0, c.n - 1), turn: 0, total: c.n * c.opts.rounds, scores: c.players.map(() => 0), word: null }),
  safe: { draw: 'ready' },
  screens: {
    ready: (c) => passAct(c, {
      name: c.players[artistOf(c.s, c.n)],
      note: `Drawing ${c.s.turn + 1} of ${c.s.total}. You’re the artist, so nobody else should look yet.`,
      build() {
        const three = drawWords(3, { packs: c.opts.packs, level: c.opts.level, tag: 'draw' });
        return c.frame({
          body: [h('h1.title', 'Pick what to draw'), h('div.stack', three.map((x, i) => button(x.w, () => c.go('draw', { word: x.w, pack: x.pack }), { kind: 'tall', sub: x.pack, sound: 'flip', id: `word-${i}` })))],
        });
      },
    }),
    draw(c) {
      const p = pad();
      const clock = countdown({ seconds: c.opts.seconds, onEnd: () => { play('timeup'); over(); } });
      const look = peek({ front: bigText(c.s.word, 60), label: 'Your word', tuck: true });
      const row = h('div.look', look.card, look.pad);
      // The drawing stays up, smaller, while the group says who got it.
      const over = () => {
        const i = artistOf(c.s, c.n);
        p.wrap.classList.add('small');
        view.querySelector('.main').replaceChildren(p.wrap, h('p.kicker.center', `It was “${c.s.word}”. Who got it?`), nameGrid({
          names: c.players, off: [i],
          onPick: (w) => { c.s.scores[w]++; c.s.scores[i]++; play('good'); next(c); },
        }));
        view.querySelector('.foot').replaceChildren(button('Nobody', () => next(c), { kind: 'alt', id: 'nobody' }));
        markChange();
      };
      const view = c.frame({
        cls: 'drawing',
        body: [clock.el, p.wrap, p.dots, row],
        foot: button('Someone got it', () => { clock.stop(); over(); }, { kind: 'pop', id: 'someone' }),
      });
      return view;
    },
  },
};
