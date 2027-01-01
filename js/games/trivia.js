import { h, plural } from '../lib/dom.js';
import { button, countdown, scoreList } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { draw } from '../lib/deck.js';
import { pick } from '../lib/random.js';
import { LEVEL_CHOICES } from '../lib/words.js';
import { whoIsUp } from '../lib/turns.js';
import { QUESTIONS, CATEGORIES, ready } from '../data/trivia/index.js';

const FITS = { easy: [1], standard: [1, 2], hard: [2, 3], all: [1, 2, 3] };
const nameOf = new Map(CATEGORIES);

// Category first, then question, so flags and capitals don’t drown out the smaller subjects.
function question(c) {
  const cats = c.opts.cats.filter((k) => k !== c.s?.item?.cat);
  const cat = pick(cats.length ? cats : c.opts.cats);
  const fits = (q) => q.cat === cat && FITS[c.opts.level].includes(q.l);
  const any = (q) => q.cat === cat;
  return ready(draw('trivia', QUESTIONS, 1, QUESTIONS.some(fits) ? fits : any)[0]);
}
const label = (c, turn) => { const { side, person } = whoIsUp(c.s, turn); return { side, person, name: person || side.name }; };

function next(c) {
  const turn = c.s.turn + 1;
  if (turn >= c.s.total) return c.finishSides(c.s.sides);
  c.go('ready', { turn, item: null, wrong: [], picked: null });
}

export default {
  options: (n, o) => {
    const solo = (o?.mode ?? (n >= 6 ? 'teams' : 'solo')) === 'solo';
    return [
      { id: 'rounds', kind: 'step', label: solo ? 'Questions each' : 'Questions per team', value: solo ? (n > 6 ? 3 : 5) : 8, min: 1, max: 20 },
      { id: 'seconds', kind: 'step', label: 'Time to answer', value: 30, min: 0, max: 90, step: 10, format: (s) => (s ? `${s} s` : 'Off') },
      { id: 'steal', kind: 'switch', label: 'Stealing', hint: 'If you miss, the next side picks from what’s left.', value: true },
      { id: 'level', kind: 'pick', label: 'Level', choices: LEVEL_CHOICES, value: 'standard' },
      { id: 'cats', kind: 'many', label: 'Subjects', choices: CATEGORIES, value: CATEGORIES.map(([k]) => k) },
    ];
  },
  start(c) {
    const sides = c.opts.mode === 'solo' ? c.players.map((name) => ({ name, score: 0 })) : c.teams.map((t) => ({ name: t.name, members: t.members, score: 0 }));
    return { screen: 'ready', sides, turn: 0, total: sides.length * c.opts.rounds, item: null, wrong: [], picked: null };
  },
  screens: {
    ready(c) {
      const { side, person, name } = label(c);
      return c.frame({
        body: [
          h('p.kicker', `Question ${c.s.turn + 1} of ${c.s.total}${person && side.members ? ` for ${side.name}` : ''}`), h('h1.mega', name),
          h('p.lead', person && side.members ? `${person} gives the final answer, but the whole team can help.` : side.members ? 'Talk it over, then pick one answer.' : 'This one’s yours. No helping.'),
          c.s.turn > 0 && scoreList(c.s.sides.map((x) => ({ name: x.name, score: x.score }))),
        ],
        foot: button('Show the question', () => c.go('ask', { item: question(c), wrong: [], picked: null, turnSide: c.s.turn % c.s.sides.length }), { kind: 'pop tall', sound: 'flip', id: 'show' }),
      });
    },
    ask(c) {
      const { item, wrong } = c.s;
      const side = c.s.sides[c.s.turnSide];
      const stealing = wrong.length > 0 || c.s.late;
      const settle = (k) => {
        if (k === item.right) { side.score++; play('good'); return c.go('answer', { picked: k, late: false, winner: side.name }); }
        play('bad');
        const now = k == null ? wrong : [...wrong, k];
        if (c.opts.steal && !stealing) return c.go('ask', { wrong: now, late: k == null, turnSide: (c.s.turnSide + 1) % c.s.sides.length });
        c.go('answer', { wrong: now, picked: null, late: false, winner: null });
      };
      const clock = c.opts.seconds ? countdown({ seconds: stealing ? Math.min(15, c.opts.seconds) : c.opts.seconds, onEnd: () => settle(null) }) : null;
      return c.frame({
        cls: 'topped',
        body: [
          clock?.el, h('p.kicker', stealing ? `${side.name} can steal it` : `${nameOf.get(item.cat)}, for ${side.name}`),
          item.flag && h('div.flag', item.flag), h('p.big-lead', item.q),
          h('div.stack', item.options.map((o, k) => button(o, () => settle(k), { kind: 'left', disabled: wrong.includes(k), sound: '', id: `opt-${k}` }))),
        ],
        foot: button(stealing ? 'Leave it' : 'No idea, pass', () => settle(null), { kind: 'quiet', sound: '', id: 'pass' }),
      });
    },
    answer(c) {
      const { item, winner } = c.s;
      const last = c.s.turn + 1 >= c.s.total;
      return c.frame({
        cls: 'topped',
        body: [
          h('h1.title', winner ? `Point for ${winner}` : 'Nobody got it'), item.flag && h('div.flag', item.flag), h('p.lead', item.q),
          h('div.lines', item.options.map((o, k) => h('div.line', { class: k === item.right ? 'hit' : c.s.wrong.includes(k) ? 'miss' : '' }, h('b', o)))),
          scoreList(c.s.sides.map((x) => ({ name: x.name, score: x.score }))),
        ],
        foot: [h('p.note.center', last ? 'That was the last one.' : `${plural(c.s.total - c.s.turn - 1, 'question')} to go.`), button(last ? 'Final scores' : 'Next', () => next(c), { kind: 'pop', id: 'next' })],
      });
    },
  },
};
