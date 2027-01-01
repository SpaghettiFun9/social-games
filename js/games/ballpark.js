import { h } from '../lib/dom.js';
import { button, scoreList } from '../lib/ui.js';
import { ICONS } from '../lib/icons.js';
import { play } from '../lib/audio.js';
import { int, range } from '../lib/random.js';
import { drawOne } from '../lib/deck.js';
import { passAct, suspense } from '../lib/pass.js';
import { BALLPARK } from '../data/ballpark.js';

// Closest gets 2, second closest 1, spot on 5. Ties all get the points.
export function gains(guesses, answer) {
  const off = guesses.map((g) => (g == null ? Infinity : Math.abs(g - answer)));
  const ranks = [...new Set(off.filter(Number.isFinite))].sort((a, b) => a - b);
  return off.map((d) => (d === 0 ? 5 : d === ranks[0] ? 2 : d === ranks[1] ? 1 : 0));
}
// Years read wrong with a comma in them.
const show = (item, v) => (v == null ? 'No guess' : `${item.unit || v < 1000 ? v.toLocaleString('en') : v}${item.unit ? ` ${item.unit}` : ''}`);
const isYear = (item) => /^In what year/.test(item.q);

function keypad(onChange) {
  let text = '';
  const out = h('div.readout', { 'aria-live': 'polite' }, '0');
  const set = (t) => { text = t.replace(/^0+(?=\d)/, '').slice(0, 9); out.textContent = text ? (+text).toLocaleString('en') : '0'; onChange(text === '' ? null : +text); };
  const key = (label, fn, attrs = {}) => h('button', { type: 'button', onclick: () => { play('tap'); fn(); }, ...attrs }, label);
  return h('div.stack', out, h('div.keys', ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => key(d, () => set(text + d), { id: `key-${d}` })),
    key('000', () => set(text && `${text}000`)), key('0', () => set(`${text}0`), { id: 'key-0' }), key('', () => set(text.slice(0, -1)), { 'aria-label': 'Delete', svg: ICONS.back, class: 'del' })));
}

export default {
  options: (n) => [
    { id: 'rounds', kind: 'step', label: 'Questions', value: n > 8 ? 4 : 6, min: 1, max: 20 },
    { id: 'enter', kind: 'pick', label: 'Putting in guesses', choices: [['secret', 'Secretly, one by one'], ['aloud', 'Out loud']], value: 'secret' },
  ],
  start: (c) => ({ screen: 'ask', round: 1, first: int(0, c.n - 1), scores: c.players.map(() => 0), item: drawOne('ballpark', BALLPARK), at: 0, guesses: [] }),
  screens: {
    ask: (c) => c.frame({
      body: [h('p.kicker', `Question ${c.s.round} of ${c.opts.rounds}`), h('h1.title', { style: 'font-size:clamp(34px,10.5vw,48px)' }, c.s.item.q), h('p.lead', c.opts.enter === 'secret' ? 'Think of a number, then pass the phone round to type it in.' : 'Write your number down or remember it, then say them all at once.')],
      foot: [button('Different question', () => c.go('ask', { item: drawOne('ballpark', BALLPARK) }), { kind: 'quiet', sound: 'flip', id: 'other' }), button('Put in guesses', () => c.go('guess', { at: 0, guesses: [] }), { kind: 'pop tall', id: 'start' })],
    }),
    guess(c) {
      const i = (c.s.first + c.s.at) % c.n;
      const build = () => {
        let value = null;
        const ok = button('Lock it in', () => {
          const guesses = [...c.s.guesses];
          guesses[i] = value;
          if (c.s.at + 1 < c.n) return c.go('guess', { guesses, at: c.s.at + 1 });
          const gain = gains(range(c.n).map((k) => guesses[k] ?? null), c.s.item.a);
          c.go('reveal', { guesses: range(c.n).map((k) => guesses[k] ?? null), gain, scores: c.s.scores.map((x, k) => x + gain[k]) });
        }, { kind: 'pop', disabled: true, id: 'lock' });
        return c.frame({
          cls: 'topped',
          body: [h('p.kicker', `${c.players[i]}’s guess`), h('p.lead', c.s.item.q), keypad((v) => { value = v; ok.disabled = v == null; }), c.s.item.unit && h('p.note.center', `In ${c.s.item.unit}`)],
          foot: ok,
        });
      };
      return c.opts.enter === 'aloud' ? build() : passAct(c, { name: c.players[i], note: `Guess ${c.s.at + 1} of ${c.n}. Keep it to yourself.`, build });
    },
    reveal(c) {
      const { item, guesses, gain } = c.s;
      const last = c.s.round >= c.opts.rounds;
      const order = range(c.n).sort((a, b) => Math.abs((guesses[a] ?? Infinity) - item.a) - Math.abs((guesses[b] ?? Infinity) - item.a));
      const go = button(last ? 'Final scores' : 'Next question', () => (last ? c.finishSides(c.players.map((name, i) => ({ name, score: c.s.scores[i] }))) : c.go('ask', { round: c.s.round + 1, first: (c.s.first + 1) % c.n, item: drawOne('ballpark', BALLPARK) })), { kind: 'pop', disabled: true, id: 'next' });
      return c.frame({
        cls: 'topped',
        body: [h('p.lead', item.q), suspense(() => {
          go.disabled = false;
          play('reveal');
          return [
            h('h1.mega', isYear(item) ? item.a : show(item, item.a)),
            h('div.lines', order.map((i) => h('div.line', { class: gain[i] === 5 ? 'hit' : gain[i] ? 'on' : '' }, h('span', h('b', c.players[i]), h('small', isYear(item) ? String(guesses[i]) : show(item, guesses[i]))), h('b', gain[i] ? `+${gain[i]}` : '')))),
            h('p.group-title', 'Scores'), scoreList(c.players.map((name, i) => ({ name, score: c.s.scores[i] }))),
          ];
        })],
        foot: go,
      });
    },
  },
};
