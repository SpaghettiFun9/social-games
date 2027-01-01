import { h, show, listNames, plural } from '../lib/dom.js';
import { button, iconButton, bar } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { pick } from '../lib/random.js';
import { present } from '../lib/roster.js';
import { savedSession, Session, tonight } from '../lib/session.js';
import { COLORS, FAMILIES } from '../games/meta.js';
import { GAMES, findGame } from '../games/index.js';
import { allPacks, countWords } from '../lib/words.js';
import { openRoster } from './roster.js';
import { setupPage } from './setup.js';
import { settingsPage } from './settings.js';
import { toolsPage } from './tools.js';
import { packsPage } from './packs.js';
import { nightPage } from './night.js';

let family = 'all';
let scroll = 0;
let fresh = true;
let lastDealt = null;

export function fitsGroup(game, n) {
  if (game.teamsOnly && n === 0) return true;
  return n >= game.min && n <= game.max;
}

export function homePage({ keepScroll = true } = {}) {
  show(build, { theme: COLORS.box, morph: !fresh, scroll: keepScroll ? scroll : 0 });
  fresh = false;
}

function open(game, card) {
  scroll = window.scrollY;
  play('flip');
  card?.classList.add('morph');
  setupPage(game.id);
}

function build() {
  const names = present();
  const n = names.length;
  const saved = savedSession();
  const savedGame = saved && findGame(saved.game);
  const quiet = savedSession('background');
  const quietGame = quiet && findGame(quiet.game);
  const night = tonight();
  const deck = h('div.deck');
  const drawDeck = () => {
    const games = GAMES.filter((g) => family === 'all' || g.family === family);
    deck.replaceChildren(...games.map((g, i) => {
      const fits = fitsGroup(g, n);
      const need = n < g.min ? `Needs ${g.min} or more players` : `Up to ${g.max} players`;
      const card = h('button.gcard', {
        type: 'button', 'data-game': g.id,
        style: { '--ground': g.colors.ground, '--ink': g.colors.ink, '--pop': g.colors.pop, '--popink': g.colors.popink, '--i': i },
        onclick: () => open(g, card),
      },
      h('span.gcard-name', g.name), h('span.gcard-tag', g.tag), (!fits || n === 0) && h('span.gcard-fit', n === 0 && !g.teamsOnly ? `${g.min} or more players` : fits ? '' : need),
      h('span.art', { svg: g.art }));
      return card;
    }));
  };
  const tabs = h('nav.tabs', { 'aria-label': 'Kinds of game' }, [{ id: 'all', short: 'All' }, ...FAMILIES].map((f) =>
    h('button', {
      type: 'button', 'aria-pressed': String(family === f.id),
      onclick: (e) => {
        play('tap');
        family = f.id;
        tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
        drawDeck();
        const top = deck.getBoundingClientRect().top + window.scrollY - tabs.offsetHeight + 24;
        if (window.scrollY > top) window.scrollTo(0, top);
      },
    }, f.short)));
  drawDeck();

  const deal = () => {
    const pool = GAMES.filter((g) => fitsGroup(g, n || 6) && g.id !== lastDealt && (family === 'all' || g.family === family));
    const g = pick(pool.length ? pool : GAMES);
    lastDealt = g.id;
    open(g);
  };

  return h('div.screen.home', { class: fresh ? 'fresh' : '' },
    h('div.box',
      bar({
        left: iconButton('cup', 'Tonight’s scores', () => { scroll = window.scrollY; nightPage(); }),
        title: '',
        right: [iconButton('tools', 'Toolbox', () => { scroll = window.scrollY; toolsPage(); }), iconButton('stack', 'Word packs', () => { scroll = window.scrollY; packsPage(); }), iconButton('gear', 'Settings', () => { scroll = window.scrollY; settingsPage(); })],
      }),
      h('h1.wordmark', 'Ringleader'),
      savedGame && h('div.resume',
        h('span', h('b', `${savedGame.name} is still going`), h('small', 'Pick up where you left off.')),
        button('Resume', () => new Session({ ...saved, game: savedGame }).resume(), { kind: 'slim', id: 'resume' })),
      quietGame && h('div.resume',
        h('span', h('b', `${quietGame.name} is running`), h('small', 'Did it, or got caught? Check in.')),
        button('Check in', () => new Session({ ...quiet, game: quietGame }).resume(), { kind: 'slim', id: 'check-in' })),
      h('button.roster-strip', { type: 'button', id: 'roster', onclick: () => { play('tap'); openRoster(() => homePage()); } },
        h('span', h('b', n ? `${plural(n, 'player')} tonight` : 'Who’s playing?'), h('small', n ? listNames(names) : 'Add names once for every game.')),
        h('u', n ? 'Edit' : 'Add')),
      button(n ? 'Deal us a game' : 'Deal me a game', deal, { kind: 'pop', sound: 'flip', id: 'deal' })),
    tabs, deck,
    h('div.home-foot',
      h('p.note', `${GAMES.length} games and ${countWords(allPacks()).toLocaleString()} words and phrases, all stored on this phone.`),
      night.played > 0 && h('p.note', `${plural(night.played, 'game')} finished tonight.`)));
}
