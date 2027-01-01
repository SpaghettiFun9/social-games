import { h } from '../lib/dom.js';
import { button, peek } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { int, shuffle } from '../lib/random.js';
import { drawOne } from '../lib/deck.js';
import { suspense } from '../lib/pass.js';
import { SCALES } from '../data/meter.js';

// The dial runs from -90 (far left) to 90 (far right).
export const BANDS = [[4, 4], [10, 3], [16, 2]];
export const score = (needle, target) => BANDS.find(([w]) => Math.abs(needle - target) <= w)?.[1] || 0;

const xy = (deg, r) => { const a = (deg * Math.PI) / 180; return [(100 + r * Math.sin(a)).toFixed(2), (100 - r * Math.cos(a)).toFixed(2)]; };
const wedge = (from, to, fill, o = 1) => `<path d="M100 100L${xy(from, 96).join(' ')}A96 96 0 0 1 ${xy(to, 96).join(' ')}z" fill="${fill}" opacity="${o}"/>`;
const limit = (d) => Math.max(-90, Math.min(90, d));

// Draws the dial. `target` shows the scoring zone, `needle` the group's guess.
export function dial({ target = null, needle = null, id = 'd' } = {}) {
  const zone = target == null ? '' : `${wedge(limit(target - 16), limit(target + 16), 'var(--pop)', 0.45)}${wedge(limit(target - 10), limit(target + 10), 'var(--pop)', 0.7)}${wedge(limit(target - 4), limit(target + 4), 'var(--pop)')}`;
  const ticks = Array.from({ length: 19 }, (_, i) => i * 10 - 90).map((d) => { const [x1, y1] = xy(d, 96); const [x2, y2] = xy(d, d % 30 ? 90 : 85); return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="currentColor" stroke-width="1.4" opacity=".45"/>`; }).join('');
  const hand = needle == null ? '' : `<g class="hand" id="${id}-hand" transform="rotate(${needle} 100 100)"><path d="M100 100V14" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/><circle cx="100" cy="100" r="9" fill="currentColor"/></g>`;
  return h('div.dial', { svg: `<svg viewBox="0 0 200 110" role="img" aria-label="Dial"><path d="M4 100a96 96 0 0 1 192 0z" fill="var(--soft)"/>${zone}${ticks}<path d="M4 100a96 96 0 0 1 192 0z" fill="none" stroke="currentColor" stroke-width="3"/>${hand}</svg>` });
}
const ends = (c) => h('div.ends', h('span', c.s.scale[0]), h('span', c.s.scale[1]));
const fresh = () => ({ scale: shuffle(drawOne('scales', SCALES)), target: int(-76, 76), needle: 0, points: 0 });
const MOODS = [[0.25, 'Are you sure you’ve met?'], [0.45, 'Getting to know each other'], [0.65, 'On the same page'], [0.85, 'Finishing each other’s sentences'], [2, 'Genuinely psychic']];

export default {
  options: (n) => [{ id: 'rounds', kind: 'step', label: 'Clues each', value: n <= 3 ? 3 : n <= 6 ? 2 : 1, min: 1, max: 6 }],
  start: (c) => ({ screen: 'peek', first: int(0, c.n - 1), turn: 0, total: c.n * c.opts.rounds, scores: c.players.map(() => 0), ...fresh() }),
  screens: {
    peek(c) {
      const who = c.players[(c.s.first + c.s.turn) % c.n];
      const go = button('I’ve given my clue', () => c.go('guess'), { kind: 'pop', disabled: true, id: 'clue' });
      const p = peek({ front: [dial({ target: c.s.target }), ends(c), h('p.note', 'Say one thing that belongs right where the target is. No numbers.')], label: `${who}, hold to peek`, onPeeked: () => { go.disabled = false; } });
      return c.frame({
        cls: 'topped',
        body: [h('div.center', h('p.kicker', `Clue ${c.s.turn + 1} of ${c.s.total}. Pass the phone to`), h('h1.title', who)), p.el],
        foot: [button('Different scale', () => c.go('peek', fresh()), { kind: 'quiet', sound: 'flip', id: 'other-scale' }), go],
      });
    },
    guess(c) {
      const face = dial({ needle: c.s.needle, id: 'guess' });
      const turn = (e) => {
        const r = face.querySelector('svg').getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = r.top + (r.height * 100) / 110 - e.clientY;
        const deg = Math.round(limit((Math.atan2(dx, Math.max(dy, 0)) * 180) / Math.PI));
        c.s.needle = deg;
        face.querySelector('.hand').setAttribute('transform', `rotate(${deg} 100 100)`);
      };
      let held = false;
      face.addEventListener('pointerdown', (e) => { held = true; try { face.setPointerCapture(e.pointerId); } catch { /* synthetic event */ } turn(e); });
      face.addEventListener('pointermove', (e) => { if (held) turn(e); });
      for (const t of ['pointerup', 'pointercancel']) face.addEventListener(t, () => { held = false; c.persist(); });
      const nudge = (d) => { c.s.needle = limit(c.s.needle + d); face.querySelector('.hand').setAttribute('transform', `rotate(${c.s.needle} 100 100)`); c.persist(); };
      return c.frame({
        body: [
          h('p.lead.center', 'Everyone else: talk it over, then drag the needle to where the clue belongs.'), face, ends(c),
          h('div.pair', button('Left a bit', () => nudge(-2), { kind: 'slim alt', id: 'left' }), button('Right a bit', () => nudge(2), { kind: 'slim alt', id: 'right' })),
        ],
        foot: button('Lock it in', () => { const points = score(c.s.needle, c.s.target); const i = (c.s.first + c.s.turn) % c.n; c.go('reveal', { points, scores: c.s.scores.map((x, k) => (k === i ? x + points : x)) }); }, { kind: 'pop tall', id: 'lock' }),
      });
    },
    reveal(c) {
      const last = c.s.turn + 1 >= c.s.total;
      const sum = c.s.scores.reduce((a, b) => a + b, 0);
      const go = button(last ? 'Final score' : 'Next clue', () => {
        if (!last) return c.go('peek', { turn: c.s.turn + 1, ...fresh() });
        const share = sum / (c.s.total * 4);
        const best = Math.max(...c.s.scores);
        c.finish({
          title: `${sum} out of ${c.s.total * 4}`, lead: `${MOODS.find(([x]) => share < x)[1]}. Below is who gave the best clues.`,
          rows: c.players.map((name, i) => ({ name, score: c.s.scores[i] })), winners: best ? c.players.filter((_, i) => c.s.scores[i] === best) : [],
        });
      }, { kind: 'pop', disabled: true, id: 'next' });
      return c.frame({
        body: [suspense(() => {
          go.disabled = false;
          play(c.s.points ? 'reveal' : 'doom');
          return [dial({ target: c.s.target, needle: c.s.needle }), ends(c), h('h1.mega', c.s.points === 4 ? 'Bullseye' : c.s.points ? `+${c.s.points}` : 'Miss'), h('p.lead', `${sum} points so far.`)];
        }, { text: 'Here’s where it was…', ms: 1200 })],
        foot: go,
      });
    },
  },
};
