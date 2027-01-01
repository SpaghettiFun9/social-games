// Shared engine for games where sides take timed turns: charades, forehead, forbidden words and friends.
import { h } from './dom.js';
import { button, scoreList, countdown, markChange } from './ui.js';
import { ICONS } from './icons.js';
import { play as sound } from './audio.js';

export function startTurns(c, { rounds, solo = false, extra = {} }) {
  const sides = solo
    ? c.players.map((name) => ({ name, score: 0 }))
    : c.teams.map((t) => ({ name: t.name, members: t.members, score: 0 }));
  return { screen: 'ready', sides, turn: 0, total: sides.length * rounds, ...extra };
}

export function whoIsUp(s, turn = s.turn) {
  const side = s.sides[turn % s.sides.length];
  const round = Math.floor(turn / s.sides.length);
  const person = side.members?.length ? side.members[round % side.members.length] : side.members ? null : side.name;
  return { side, round, person, at: turn % s.sides.length };
}

// Score for one turn's list of cards: r is 1 (got it), 0 (skipped) or -1 (buzzed). `free` marks the card the clock cut off.
export const turnPoints = (log, skipCost = 0) => log.reduce((sum, x) => sum + (x.r > 0 ? x.pts || 1 : x.r < 0 ? -1 : x.free ? 0 : -skipCost), 0) || 0;

// The cards from one turn. Tapping one puts a mistake right.
export function recapList(log, onChange) {
  const list = h('div.recap');
  const paint = () => list.replaceChildren(...log.map((x) => h('button', {
    type: 'button', class: x.r > 0 ? 'got' : '', 'aria-pressed': String(x.r > 0),
    onclick: () => { x.r = x.r > 0 ? 0 : 1; paint(); onChange(); },
  }, h('span', { svg: x.r > 0 ? ICONS.check : x.r < 0 ? ICONS.close : '' }), h('span', x.w),
  h('small', x.r > 0 ? (x.pts > 1 ? `+${x.pts}` : 'Got it') : x.r < 0 ? 'Buzzed' : x.free ? 'Time ran out' : 'Missed'))));
  paint();
  return list;
}

// A clock and a stream of cards, for the games where you get through as many as you can.
export function cardRun(c, done, { seconds, next, face, buzz = false }) {
  const log = [];
  let card = next();
  const holder = h('div.stack');
  const score = h('span', '0 so far');
  const paint = () => { holder.replaceChildren(...[face(card)].flat()); markChange(); };
  const mark = (r) => {
    log.push({ w: card.w, r });
    sound(r > 0 ? 'good' : r < 0 ? 'buzz' : 'skip');
    if (r) flash(r > 0 ? 'good' : 'bad', r > 0 ? 'Got it' : 'Buzz');
    c.set({ log });
    score.textContent = `${log.filter((x) => x.r > 0).length} so far`;
    card = next();
    paint();
  };
  const clock = countdown({
    seconds,
    onEnd: () => { sound('timeup'); log.push({ w: card.w, r: 0, free: true }); done(log); },
  });
  paint();
  return c.frame({
    cls: 'topped',
    body: [clock.el, h('div.tally', score, h('span', whoIsUp(c.s).side.name)), holder],
    foot: [
      buzz && button('Buzz! They said it', () => mark(-1), { kind: 'bad', sound: '', id: 'buzz' }),
      h('div.pair', button('Skip', () => mark(0), { kind: 'alt tall', sound: '', id: 'skip' }), button('Got it', () => mark(1), { kind: 'pop tall', sound: '', id: 'got' })),
    ],
  });
}

export function turnScreens({ readyText, startLabel = 'Start the clock', onStart, play, skipCost = () => 0, readyExtra }) {
  return {
    ready(c) {
      const { side, person, round } = whoIsUp(c.s);
      const rounds = c.s.total / c.s.sides.length;
      return c.frame({
        body: [
          person && side.members ? h('p.kicker', `${side.name} are up. Pass the phone to`) : h('p.kicker', side.members ? 'Next team up' : 'Pass the phone to'),
          h('h1.mega', person || side.name),
          h('p.lead', readyText(c, { side, person })),
          readyExtra?.(c),
          c.s.turn > 0 && scoreList(c.s.sides.map((x) => ({ name: x.name, score: x.score }))),
        ],
        foot: [h('p.note.center', `Round ${round + 1} of ${rounds}`), button(startLabel, () => (onStart ? onStart(c) : c.go('play')), { kind: 'pop tall', id: 'start' })],
      });
    },
    play(c) {
      return play(c, (log) => c.go('recap', { log }));
    },
    recap(c) {
      const { side } = whoIsUp(c.s);
      const log = c.s.log;
      const total = h('h1.mega');
      const count = () => { const p = turnPoints(log, skipCost(c)); total.textContent = p > 0 ? `+${p}` : String(p); };
      const list = recapList(log, () => { c.persist(); count(); });
      count();
      const last = c.s.turn + 1 >= c.s.total;
      return c.frame({
        cls: 'topped',
        body: [h('div', h('p.kicker', side.name), total), log.length ? [h('p.note', 'Tap a card to change it.'), list] : h('p.lead', 'No cards this time.')],
        foot: button(last ? 'Final scores' : 'Next turn', () => {
          side.score += turnPoints(log, skipCost(c));
          if (last) c.finishSides(c.s.sides);
          else c.go('ready', { turn: c.s.turn + 1, log: [] });
        }, { kind: 'pop', id: 'next' }),
      });
    },
  };
}

// A whole-screen flash the room can read from a distance.
export function flash(kind, text) {
  document.querySelector('.flash')?.remove();
  const el = h('div.flash', { class: kind, 'aria-hidden': 'true' }, text);
  el.addEventListener('animationend', () => el.remove());
  document.body.append(el);
  setTimeout(() => el.remove(), 900);
}
