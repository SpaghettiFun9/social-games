import { h, bigText } from '../lib/dom.js';
import { button, countdown, peek } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { drawOne } from '../lib/deck.js';
import { drawWords, LEVEL_CHOICES } from '../lib/words.js';
import { startTurns, turnScreens, cardRun, whoIsUp } from '../lib/turns.js';
import { WHO, DOING, WHERE } from '../data/styles.js';

const CARDS = [
  { id: 'easy', name: 'Easy', pts: 1, level: 'easy' },
  { id: 'medium', name: 'Medium', pts: 2, level: 'justMedium' },
  { id: 'hard', name: 'Hard', pts: 3, level: 'justHard' },
  { id: 'mash', name: 'Mash-up', pts: 4 },
];

function drawFor(c, kind) {
  const card = CARDS.find((x) => x.id === kind);
  if (kind === 'mash') {
    const text = `${drawOne('mash-who', WHO)} ${drawOne('mash-doing', DOING)} ${drawOne('mash-where', WHERE)}`;
    return { kind, pts: card.pts, w: text[0].toUpperCase() + text.slice(1), pack: 'Mash-up' };
  }
  const [it] = drawWords(1, { packs: c.opts.packs, level: card.level, tag: 'act' });
  return { kind, pts: card.pts, w: it.w, pack: it.pack };
}
const actor = (c) => { const { side, person } = whoIsUp(c.s); return person || `The actor from ${side.name}`; };
const slip = (card) => h('div.slip', h('span.from', card.pack), bigText(card.w, 84));

const turns = turnScreens({
  readyText: (c) => (c.opts.style === 'speed' ? 'Act out as many cards as you can. No words, no sounds.' : 'Pick a card, then act it out. No words, no sounds.'),
  startLabel: 'I’m the actor',
  onStart: (c) => c.go(c.opts.style === 'speed' ? 'play' : 'choose', { log: [], card: null, swapped: false }),
  play(c, done) {
    if (c.opts.style === 'speed') {
      return cardRun(c, done, {
        seconds: c.opts.quick,
        next: () => drawWords(1, { packs: c.opts.packs, level: c.opts.level, tag: 'act' })[0],
        face: slip,
      });
    }
    const { card } = c.s;
    const end = (r) => { play(r ? 'good' : 'skip'); done([{ w: card.w, r, pts: card.pts }]); };
    const clock = countdown({ seconds: c.opts.seconds, big: true, onEnd: () => { play('timeup'); done([{ w: card.w, r: 0, pts: card.pts, free: true }]); } });
    const again = peek({ front: [h('span.from', card.pack), bigText(card.w, 64)], label: 'Forgot it? Hold to peek', tuck: true, cover: clock.el });
    return c.frame({
      body: [h('p.kicker.center', `${actor(c)} is acting for ${card.pts === 1 ? '1 point' : `${card.pts} points`}`), clock.el, again.el],
      foot: h('div.pair', button('Give up', () => end(0), { kind: 'alt tall', sound: '', id: 'giveup' }), button('They got it', () => end(1), { kind: 'pop tall', sound: '', id: 'got' })),
    });
  },
});

export default {
  packs: 'act',
  options: (n, o) => [
    { id: 'style', kind: 'pick', label: 'Style', choices: [['classic', 'Classic'], ['speed', 'Speed']], value: 'classic', redraw: true },
    { id: 'seconds', kind: 'step', label: 'Time to guess', value: 90, min: 30, max: 180, step: 15, format: (s) => `${s} s`, when: (x) => x.style !== 'speed' },
    { id: 'quick', kind: 'step', label: 'Time per turn', value: 60, min: 30, max: 120, step: 15, format: (s) => `${s} s`, when: (x) => x.style === 'speed' },
    { id: 'rounds', kind: 'step', label: 'Turns per team', value: 4, min: 1, max: 12 },
    { id: 'level', kind: 'pick', label: 'Level', choices: LEVEL_CHOICES, value: 'standard', when: (x) => x.style === 'speed' },
  ],
  start: (c) => startTurns(c, { rounds: c.opts.rounds }),
  safe: { play: 'ready', choose: 'ready', card: 'ready' },
  screens: {
    ...turns,
    choose: (c) => c.frame({
      body: [h('p.kicker', `Only ${actor(c)} should look now`), h('h1.title', 'Pick a card'),
        h('div.stack', CARDS.map((x) => button(x.name, () => c.go('card', { card: drawFor(c, x.id) }), {
          kind: x.id === 'mash' ? 'pop' : '', sub: x.id === 'mash' ? '4 points. Someone, doing something, somewhere odd.' : `${x.pts} ${x.pts === 1 ? 'point' : 'points'}`, sound: 'flip', id: `pick-${x.id}`,
        })))],
    }),
    card: (c) => c.frame({
      body: [h('p.kicker.center', 'Keep this to yourself'), slip(c.s.card)],
      foot: [
        !c.s.swapped && button('Swap it once', () => c.go('card', { card: drawFor(c, c.s.card.kind), swapped: true }), { kind: 'alt', sound: 'flip', id: 'swap' }),
        button('Start acting', () => c.go('play'), { kind: 'pop tall', id: 'act' }),
      ],
    }),
  },
};
