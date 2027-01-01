import { h } from '../lib/dom.js';
import { button, scoreList, threeTwoOne } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { pick, range, shuffle } from '../lib/random.js';
import { drawOne } from '../lib/deck.js';
import { deal, pointVote, suspense } from '../lib/pass.js';
import { TASKS } from '../data/fakers.js';

const kindOf = (id) => TASKS.find((t) => t.id === id);

function newTask(c, patch = {}) {
  const pool = c.opts.kinds.filter((k) => k !== c.s?.kind);
  const kind = pick(pool.length ? pool : c.opts.kinds);
  return { screen: 'deal', at: 0, kind, text: drawOne(`fake-${kind}`, kindOf(kind).items), ...patch };
}

// Catching the faker early is worth more. Every task they survive is worth a point to them.
export const catchPoints = (task, tasks) => tasks - task + 1;

function nextFaker(c, scores) {
  const turn = c.s.turn + 1;
  if (turn >= c.s.order.length) return c.finishSides(c.players.map((name, i) => ({ name, score: scores[i] })));
  c.go('deal', newTask(c, { turn, task: 1, scores, accused: null }));
}

export default {
  options: (n) => [
    { id: 'rounds', kind: 'step', label: 'Rounds', hint: 'A new faker each round.', value: Math.min(5, n || 5), min: 1, max: 12 },
    { id: 'tasks', kind: 'step', label: 'Tasks per round', hint: 'How many chances you get to catch each faker.', value: 3, min: 1, max: 4 },
    { id: 'kinds', kind: 'many', label: 'Kinds of task', choices: TASKS.map((t) => [t.id, t.name]), value: TASKS.map((t) => t.id) },
  ],
  start(c) {
    // Everyone takes a turn as the faker before anyone goes twice, in an order nobody can predict.
    let order = [];
    while (order.length < c.opts.rounds) order = order.concat(shuffle(range(c.n)));
    return newTask(c, { order: order.slice(0, c.opts.rounds), turn: 0, task: 1, scores: c.players.map(() => 0), accused: null });
  },
  screens: {
    deal: (c) => deal(c, {
      front(i) {
        const t = kindOf(c.s.kind);
        if (i === c.s.order[c.s.turn]) return [h('p.lead', 'You’re the'), h('h2.mega', 'Faker'), h('p.lead', t.hint)];
        return [h('p.lead', t.lead), h('p.big-lead', c.s.text)];
      },
      then: () => c.go('act', { at: 0 }),
    }),
    act(c) {
      const t = kindOf(c.s.kind);
      const num = h('div.beat-num');
      const box = h('div.stack', h('p.kicker', `Round ${c.s.turn + 1} of ${c.s.order.length}, task ${c.s.task} of ${c.opts.tasks}`), h('h1.mega', t.name), h('p.lead', 'Put the phone where everyone can see it. When the count ends, everyone does the task at the same moment, then holds still.'));
      const foot = h('div.stack', button('Count us down', () => {
        foot.replaceChildren();
        box.replaceChildren(num);
        threeTwoOne(num, () => { num.textContent = 'Now!'; num.style.fontSize = 'min(36vw, 160px)'; setTimeout(() => num.isConnected && c.go('talk'), globalThis.__fastTaps ? 20 : 2600); });
      }, { kind: 'pop tall', id: 'countdown' }));
      return c.frame({ body: box, foot });
    },
    talk: (c) => c.frame({
      body: [
        h('p.kicker', 'The task was'), h('div.slip', h('span.from', kindOf(c.s.kind).lead), h('p.big-lead', c.s.text)),
        h('p.lead', 'Explain yourselves. Who was making it up?'),
      ],
      foot: [
        button('Vote for the faker', () => c.go('vote'), { kind: 'pop tall', id: 'vote' }),
        c.s.task < c.opts.tasks && button('Not sure yet, next task', () => survive(c), { kind: 'alt', id: 'next-task' }),
      ],
    }),
    vote: (c) => pointVote(c, {
      title: 'Who’s faking it?', names: c.players, none: 'We can’t agree',
      onDone: ([i]) => (i == null ? survive(c) : c.go('verdict', { accused: i })),
    }),
    verdict(c) {
      const faker = c.s.order[c.s.turn];
      const right = c.s.accused === faker;
      const go = button('Carry on', () => {
        if (!right) return survive(c);
        const pts = catchPoints(c.s.task, c.opts.tasks);
        c.go('points', { caught: true, scores: c.s.scores.map((x, i) => (i === faker ? x : x + pts)) });
      }, { kind: 'pop', disabled: true, id: 'verdict-next' });
      return c.frame({
        body: suspense(() => { go.disabled = false; play(right ? 'reveal' : 'doom'); return [h('p.big-lead', `${c.players[c.s.accused]} is`), h('h1.mega', right ? 'The faker' : 'For real')]; }, { text: `${c.players[c.s.accused]} is…` }),
        foot: go,
      });
    },
    points(c) {
      const faker = c.s.order[c.s.turn];
      const last = c.s.turn + 1 >= c.s.order.length;
      return c.frame({
        cls: 'topped',
        body: [
          h('h1.title', c.s.caught ? 'Caught' : 'Got away with it'),
          h('p.lead', c.s.caught ? `${c.players[faker]} was the faker. ${catchPoints(c.s.task, c.opts.tasks) === 1 ? 'A point' : `${catchPoints(c.s.task, c.opts.tasks)} points`} for everyone else.` : `${c.players[faker]} was faking it the whole time.`),
          scoreList(c.players.map((name, i) => ({ name, score: c.s.scores[i] }))),
        ],
        foot: button(last ? 'Final scores' : 'Next round', () => nextFaker(c, c.s.scores), { kind: 'pop', id: 'next-round' }),
      });
    },
  },
};

// The faker lives on to the next task, or gets away if that was the last one.
function survive(c) {
  const faker = c.s.order[c.s.turn];
  const scores = c.s.scores.map((x, i) => (i === faker ? x + 1 : x));
  if (c.s.task >= c.opts.tasks) return c.go('points', { caught: false, scores });
  c.go('deal', newTask(c, { task: c.s.task + 1, scores, accused: null }));
}
