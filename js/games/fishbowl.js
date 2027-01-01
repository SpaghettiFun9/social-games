import { h, bigText, plural } from '../lib/dom.js';
import { button, countdown, scoreList, markChange } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { shuffle } from '../lib/random.js';
import { drawWords } from '../lib/words.js';
import { passAct } from '../lib/pass.js';
import { flash, recapList } from '../lib/turns.js';

const ROUNDS = [
  { name: 'Describe it', how: 'Say anything you like except the words on the slip.' },
  { name: 'One word', how: 'You get one single word. You can repeat it, but you can’t add to it.' },
  { name: 'Act it out', how: 'No words and no sounds. Just act.' },
  { name: 'Sound effects', how: 'Noises only. No words and no acting.' },
  { name: 'Statue', how: 'Strike one pose and hold it. No sounds and no moving.' },
];

const upNow = (s) => {
  const side = s.sides[s.turn % s.sides.length];
  const lap = Math.floor(s.turn / s.sides.length);
  return { side, person: side.members.length ? side.members[lap % side.members.length] : null };
};
const fill = (c, n, avoid = []) => {
  const have = new Set(avoid.map((w) => w.toLowerCase()));
  return drawWords(n + avoid.length, { packs: c.opts.packs, level: c.opts.level, tag: 'act' }).map((x) => x.w).filter((w) => !have.has(w.toLowerCase())).slice(0, n);
};

export default {
  packs: 'act',
  levels: true,
  options: (n) => [
    { id: 'source', kind: 'pick', label: 'Words', choices: n ? [['packs', 'From the packs'], ['write', 'Everyone writes']] : [['packs', 'From the packs']], value: 'packs', redraw: true },
    { id: 'size', kind: 'step', label: 'Slips in the bowl', value: Math.max(20, Math.min(40, n * 4 || 30)), min: 10, max: 100, step: 5, when: (o) => o.source === 'packs' },
    { id: 'each', kind: 'step', label: 'Slips each', value: n > 8 ? 3 : 4, min: 1, max: 8, when: (o) => o.source === 'write' },
    { id: 'seconds', kind: 'step', label: 'Time per turn', value: 45, min: 30, max: 90, step: 15, format: (s) => `${s} s` },
    { id: 'rounds', kind: 'step', label: 'Rounds', hint: 'Round 4 is sound effects, round 5 is statues.', value: 3, min: 2, max: 5 },
  ],
  start(c) {
    const writing = c.opts.source === 'write' && c.n > 0;
    const bowl = writing ? [] : fill(c, c.opts.size);
    return {
      screen: writing ? 'write' : 'round', writer: 0, bowl, left: bowl, roundNo: 0, turn: 0, carry: 0, log: [],
      sides: c.teams.map((t) => ({ name: t.name, members: t.members, score: 0 })),
    };
  },
  safe: { play: 'ready' },
  screens: {
    write: (c) => passAct(c, {
      name: c.players[c.s.writer],
      note: `Write ${plural(c.opts.each, 'slip')} for the bowl. Keep them secret.`,
      build() {
        const boxes = Array.from({ length: c.opts.each }, (_, i) => h('input.field', { type: 'text', maxlength: 40, placeholder: i ? `Slip ${i + 1}` : 'A person, a film, an in-joke, anything', 'aria-label': `Slip ${i + 1}`, autocomplete: 'off', enterkeyhint: 'next' }));
        boxes.forEach((b, i) => b.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); (boxes[i + 1] || b).focus(); if (!boxes[i + 1]) b.blur(); } }));
        return c.frame({
          cls: 'topped',
          body: [h('h1.title', 'Your slips'), h('div.stack', boxes), h('p.note', 'Leave any empty and the phone fills them in.')],
          foot: button('Drop them in the bowl', () => {
            const mine = boxes.map((b) => b.value.trim()).filter(Boolean);
            const bowl = [...c.s.bowl];
            for (const w of mine) if (!bowl.some((x) => x.toLowerCase() === w.toLowerCase())) bowl.push(w);
            const want = c.opts.each * (c.s.writer + 1);
            if (bowl.length < want) bowl.push(...fill(c, want - bowl.length, bowl));
            const writer = c.s.writer + 1;
            c.go(writer < c.n ? 'write' : 'round', { bowl, left: bowl, writer });
          }, { kind: 'pop', sound: 'flip', id: 'drop-slips' }),
        });
      },
    }),
    round(c) {
      const r = ROUNDS[c.s.roundNo];
      const { side, person } = upNow(c.s);
      play('reveal');
      return c.frame({
        body: [
          h('p.kicker', `Round ${c.s.roundNo + 1} of ${c.opts.rounds}`), h('h1.mega', r.name), h('p.lead', r.how),
          h('p.note', c.s.carry ? `${person || side.name} emptied the bowl with ${c.s.carry} seconds left, so they start this round with them.`
            : c.s.roundNo ? 'Same slips, all back in the bowl.' : `${plural(c.s.bowl.length, 'slip')} in the bowl. They all come back every round, so listen out.`),
          c.s.roundNo > 0 && scoreList(c.s.sides.map((x) => ({ name: x.name, score: x.score }))),
        ],
        foot: button('Let’s go', () => c.go('ready'), { kind: 'pop tall', id: 'round-go' }),
      });
    },
    ready(c) {
      const { side, person } = upNow(c.s);
      return c.frame({
        body: [h('p.kicker', person ? `${side.name} are up. Pass the phone to` : 'Next team up'), h('h1.mega', person || side.name),
          h('p.lead', `${ROUNDS[c.s.roundNo].name}. ${ROUNDS[c.s.roundNo].how}`),
          scoreList(c.s.sides.map((x) => ({ name: x.name, score: x.score })))],
        foot: [h('p.note.center', `${plural(c.s.left.length, 'slip')} left. ${c.s.carry || c.opts.seconds} seconds on the clock.`), button('Start the clock', () => c.go('play', { log: [] }), { kind: 'pop tall', id: 'start' })],
      });
    },
    play(c) {
      const queue = shuffle(c.s.left);
      const log = [];
      const word = bigText('', 92);
      const count = h('span');
      const skip = button('Skip', () => { play('skip'); queue.push(queue.shift()); paint(); }, { kind: 'alt tall', sound: '', id: 'skip' });
      const paint = () => {
        word.setText(queue[0]);
        count.textContent = `${plural(queue.length, 'slip')} left`;
        skip.disabled = queue.length < 2;
        markChange();
      };
      const finish = (carry) => c.go('recap', { log, carry });
      const clock = countdown({ seconds: c.s.carry || c.opts.seconds, onEnd: () => { play('timeup'); log.push({ w: queue[0], r: 0, free: true }); finish(0); } });
      const got = button('Got it', () => {
        play('good');
        flash('good', 'Got it');
        log.push({ w: queue.shift(), r: 1 });
        c.set({ log });
        if (queue.length) return paint();
        const spare = Math.round(clock.left);
        clock.stop();
        finish(spare >= 5 ? spare : 0);
      }, { kind: 'pop tall', sound: '', id: 'got' });
      paint();
      return c.frame({
        body: [clock.el, h('div.tally', count, h('span', ROUNDS[c.s.roundNo].name)), h('div.slip', word)],
        foot: h('div.pair', skip, got),
      });
    },
    recap(c) {
      const { side } = upNow(c.s);
      const total = h('h1.mega');
      const got = () => c.s.log.filter((x) => x.r > 0).map((x) => x.w);
      const count = () => { total.textContent = got().length ? `+${got().length}` : '0'; };
      const list = recapList(c.s.log, () => { c.persist(); count(); });
      count();
      return c.frame({
        cls: 'topped',
        body: [h('div', h('p.kicker', side.name), total), h('p.note', 'Tap a slip to change it.'), list],
        foot: button('Carry on', () => {
          const done = new Set(got());
          side.score += done.size;
          const left = c.s.left.filter((w) => !done.has(w));
          if (left.length) return c.go('ready', { left, carry: 0, turn: c.s.turn + 1, log: [] });
          const roundNo = c.s.roundNo + 1;
          if (roundNo >= c.opts.rounds) return c.finishSides(c.s.sides);
          c.go('round', { left: c.s.bowl, roundNo, turn: c.s.carry ? c.s.turn : c.s.turn + 1, log: [] });
        }, { kind: 'pop', id: 'next' }),
      });
    },
  },
};
