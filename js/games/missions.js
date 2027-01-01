import { h } from '../lib/dom.js';
import { button, nameGrid, scoreList } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { pick, range } from '../lib/random.js';
import { drawOne } from '../lib/deck.js';
import { deal, passAct } from '../lib/pass.js';
import { MISSIONS } from '../data/missions.js';

const give = (c, i) => drawOne('missions', MISSIONS).replaceAll('{X}', c.players[pick(range(c.n).filter((x) => x !== i))]);
const front = (text) => [h('p.lead', 'Your secret mission'), h('p.big-lead', text)];
const rows = (c) => c.players.map((name, i) => ({ name, score: c.s.scores[i], note: `${c.s.done[i]} done, ${c.s.caught[i]} blown` }));

// Ends a mission, shares out the point and hands over a new one.
function settle(c, i, by) {
  const scores = [...c.s.scores];
  const done = [...c.s.done];
  const caught = [...c.s.caught];
  if (by == null) { scores[i]++; done[i]++; } else { scores[by]++; caught[i]++; }
  play(by == null ? 'win' : 'doom');
  const mine = [...c.s.mine];
  const old = mine[i];
  mine[i] = give(c, i);
  c.go('fresh', { scores, done, caught, mine, who: i, old, by: by ?? null });
}

export default {
  background: true,
  start: (c) => ({ screen: 'deal', at: 0, mine: range(c.n).map((i) => give(c, i)), scores: c.players.map(() => 0), done: c.players.map(() => 0), caught: c.players.map(() => 0), swaps: c.players.map(() => 1), who: 0 }),
  safe: { me: 'board' },
  screens: {
    deal: (c) => deal(c, { front: (i) => front(c.s.mine[i]), then: () => c.go('board', { at: 0 }) }),
    board: (c) => c.frame({
      cls: 'topped',
      body: [
        h('h1.title', 'Missions are live'),
        h('p.lead', 'Go and play something else. Come back when someone pulls theirs off or gets caught.'),
        h('p.group-title', 'Who’s checking in?'),
        nameGrid({ names: c.players, tag: (i) => `${c.s.scores[i]} ${c.s.scores[i] === 1 ? 'pt' : 'pts'}`, onPick: (i) => c.go('me', { who: i }) }),
      ],
      foot: [button('Back to the other games', () => c.park(), { kind: 'pop', id: 'park' }), button('End it and show the scores', () => c.finishSides(rows(c)), { kind: 'quiet', id: 'finish' })],
    }),
    me(c) {
      const i = c.s.who;
      return passAct(c, {
        name: c.players[i], note: 'Your mission comes up next, so don’t let anyone look.',
        build: () => c.frame({
          body: [h('p.kicker', 'Your secret mission'), h('div.slip', h('p.big-lead', c.s.mine[i]))],
          foot: [
            h('div.pair', button('I got caught', () => c.go('catcher'), { kind: 'alt tall', id: 'caught' }), button('I did it', () => settle(c, i, null), { kind: 'pop tall', sound: '', id: 'did' })),
            c.s.swaps[i] > 0 && button('Swap it, once a night', () => {
              const mine = [...c.s.mine];
              const swaps = [...c.s.swaps];
              mine[i] = give(c, i);
              swaps[i]--;
              c.set({ mine, swaps });
              c.go('swapped');
            }, { kind: 'alt', sound: 'flip', id: 'swap' }),
            button('Just checking', () => c.go('board'), { kind: 'quiet', id: 'just' }),
          ],
        }),
      });
    },
    swapped: (c) => c.frame({
      body: [h('p.kicker', 'Your new mission'), h('div.slip', h('p.big-lead', c.s.mine[c.s.who]))],
      foot: button('Got it', () => c.go('board'), { kind: 'pop', id: 'ok' }),
    }),
    catcher: (c) => c.frame({
      cls: 'topped',
      body: [h('h1.title', 'Who caught you?'), h('p.lead', 'They get the point.'), nameGrid({ names: c.players, off: [c.s.who], onPick: (by) => settle(c, c.s.who, by) })],
      foot: button('Wait, go back', () => c.go('me'), { kind: 'alt', id: 'back' }),
    }),
    fresh: (c) => {
      const i = c.s.who;
      return c.frame({
        body: [
          h('h1.title', c.s.by == null ? `Point for ${c.players[i]}` : `Point for ${c.players[c.s.by]}`),
          h('p.lead', c.s.by == null ? 'Show everyone what you were up to:' : `${c.players[i]} was trying to:`), h('div.slip', h('p.big-lead', c.s.old)),
          scoreList(rows(c)),
        ],
        foot: button(`${c.players[i]}, see your next mission`, () => c.go('next'), { kind: 'pop', id: 'see-next' }),
      });
    },
    next: (c) => passAct(c, {
      name: c.players[c.s.who], note: 'New mission. Don’t let anyone look.',
      build: () => c.frame({ body: [h('p.kicker', 'Your secret mission'), h('div.slip', h('p.big-lead', c.s.mine[c.s.who]))], foot: button('Got it', () => c.go('board'), { kind: 'pop', id: 'ok' }) }),
    }),
  },
};
