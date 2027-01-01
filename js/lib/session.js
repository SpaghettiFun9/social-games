// A running game. Its state is plain data saved after every step, so a phone call or a dead app never loses the game.
import { h, show, listNames } from './dom.js';
import { button, iconButton, bar, screen, sheet, ask, scoreList, steps, markChange } from './ui.js';
import { load, save, drop } from './store.js';
import { keepAwake } from './device.js';
import { hush, mute, play } from './audio.js';

export const nav = { home() {}, setup() {} }; // filled in by main.js

export class Session {
  constructor({ game, players = [], teams = [], opts = {}, state = {} }) {
    Object.assign(this, { game, players, teams, opts, state });
  }
  get s() { return this.state; }
  get n() { return this.players.length; }
  // Background games run all night behind the others, so they are kept apart.
  get key() { return this.game.background ? 'background' : 'session'; }

  begin() {
    this.state = {}; // nothing carries over from the last game
    this.state = this.game.start(this);
    keepAwake(true);
    this.persist();
    this.draw();
  }
  resume() {
    const safe = this.game.safe?.[this.state.screen];
    if (safe) this.state.screen = safe;
    keepAwake(true);
    this.draw();
  }
  persist() {
    save(this.key, { game: this.game.id, players: this.players, teams: this.teams, opts: this.opts, state: this.state, at: Date.now() });
  }
  go(name, patch) {
    Object.assign(this.state, patch, { screen: name });
    this.persist();
    this.draw();
  }
  set(patch) { Object.assign(this.state, patch); this.persist(); }
  draw() {
    const view = this.game.screens[this.state.screen] || SHARED[this.state.screen];
    show(() => view(this), { theme: this.game.colors });
    markChange();
  }

  // Standard in-game frame: quit on the left, rules on the right.
  frame({ title = this.game.name, body, foot, cls = '', right }) {
    return screen({
      cls,
      head: bar({
        left: iconButton('close', 'End game', () => this.quit()),
        title,
        right: [right, iconButton('help', 'How to play', () => this.rules())],
      }),
      body, foot,
    });
  }
  rules() {
    sheet((close) => [h('h2.sheet-title', this.game.name), steps(this.game.how), button('Back to the game', close)], { label: 'How to play' });
  }
  async quit() {
    if (this.game.endless) return this.leave(); // nothing to lose
    const yes = await ask({ title: 'End this game?', text: 'The scores so far will be lost.', yes: 'End game', no: 'Keep playing', danger: true });
    if (yes) this.leave();
  }
  leave() {
    drop(this.key);
    this.park();
  }
  // Back to the home screen with the game still saved.
  park() {
    hush();
    mute(false);
    keepAwake(false);
    nav.home();
  }
  again() { hush(); this.begin(); }

  // rows: [{ name, score, note }], winners: names of people, used for tonight's tally.
  finish({ title, lead, rows, winners = [], unit, units, extra }) {
    logWin(this.game.id, winners);
    this.go('finale', { final: { title, lead, rows, unit, units, extra } });
  }
  // Works out the winners from a list of sides with scores.
  finishSides(sides, { lead, unit, units } = {}) {
    const best = Math.max(...sides.map((x) => x.score));
    const top = sides.filter((x) => x.score === best);
    const all = top.length === sides.length && sides.length > 1;
    this.finish({
      title: all ? 'It’s a tie' : `${listNames(top.map((x) => x.name))} ${top.length > 1 || sides[0].members ? 'win' : 'wins'}`,
      lead,
      rows: sides.map((x) => ({ name: x.name, score: x.score, note: x.members?.length ? x.members.join(', ') : x.note })),
      winners: all ? [] : top.flatMap((x) => (x.members?.length ? x.members : [x.name])),
      unit, units,
    });
  }
}

const SHARED = {
  finale(c) {
    const f = c.s.final;
    play('win');
    return c.frame({
      title: c.game.name,
      cls: 'finale',
      body: [
        h('h1.mega.small', f.title),
        f.lead && h('p.lead', f.lead),
        f.rows?.length > 0 && scoreList(f.rows, { unit: f.unit, units: f.units }),
        f.extra?.length > 0 && h('div.lines', f.extra.map((x) => h('div.line', h('span', h('b', x.title), x.text && h('small', x.text))))),
      ],
      foot: [button('Play again', () => c.again(), { kind: 'pop', id: 'again' }), button('All games', () => c.leave(), { kind: 'alt', id: 'home' })],
    });
  },
};

// ---- Tonight's tally -----------------------------------------------------------------------
const NIGHT = 14 * 3600 * 1000;
export function tonight() {
  const t = load('night', null);
  return t && Date.now() - t.at < NIGHT ? t : { at: Date.now(), wins: {}, played: 0 };
}
function logWin(gameId, winners) {
  const t = tonight();
  t.at = Date.now();
  t.played++;
  t.last = gameId;
  for (const w of new Set(winners)) t.wins[w] = (t.wins[w] || 0) + 1;
  save('night', t);
}
export const savedSession = (key = 'session') => load(key, null);
