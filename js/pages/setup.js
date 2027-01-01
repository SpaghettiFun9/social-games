import { h, show, listNames, plural } from '../lib/dom.js';
import { button, iconButton, bar, stepper, choice, toggle, many, steps, ask, toast } from '../lib/ui.js';
import { load, save, settings, setSetting } from '../lib/store.js';
import { present } from '../lib/roster.js';
import { splitTeams } from '../lib/teams.js';
import { Session, nav, savedSession } from '../lib/session.js';
import { play, unlockAudio } from '../lib/audio.js';
import { findGame } from '../games/index.js';
import { usablePacks, countWords, LEVEL_CHOICES } from '../lib/words.js';
import { openRoster } from './roster.js';
import { choosePacks } from './packs.js';

// Turning on 18+ cards anywhere asks once.
export async function allowAdult() {
  if (settings.adult) return true;
  const yes = await ask({ title: 'Adults only?', text: 'This adds drinking, dating and innuendo. You can turn it off again in Settings.', yes: 'Everyone here is 18+', no: 'Keep it clean' });
  if (yes) setSetting('adult', true);
  return yes;
}

// Works out the final options: defaults for this group size, then whatever the host last chose.
export function resolveOptions(game, n, chosen) {
  const opts = {};
  for (const o of game.options?.(n, chosen) || []) {
    let v = chosen[o.id] ?? o.value;
    if (o.kind === 'step') v = Math.min(o.max, Math.max(o.min, v));
    if (o.kind === 'pick' && !o.choices.some(([x]) => x === v)) v = o.value;
    if (o.kind === 'many') { v = v.filter((x) => o.choices.some(([y]) => y === x)); if (!v.length) v = o.value; }
    opts[o.id] = v;
  }
  if (game.levels) opts.level = chosen.level ?? (typeof game.levels === 'string' ? game.levels : 'standard');
  if (game.packs) opts.packs = chosen.packs ?? game.defaultPacks ?? [];
  if (game.spicy) opts.cards = settings.adult ? chosen.cards ?? 'clean' : 'clean';
  if (game.teams) { opts.mode = game.teamsOnly ? 'teams' : chosen.mode ?? (n >= 6 ? 'teams' : 'solo'); opts.teamCount = game.twoTeams ? 2 : chosen.teamCount ?? 2; }
  return opts;
}

const memory = {}; // teams picked this session, per game

export function setupPage(id) {
  const game = findGame(id);
  const chosen = load(`opts.${id}`, {});
  const keep = (k, v) => { chosen[k] = v; save(`opts.${id}`, chosen); };

  show(() => {
    const root = h('div.screen.setup.morph');
    const draw = () => {
      const names = present();
      const n = names.length;
      const opts = resolveOptions(game, n, chosen);
      const teamPlay = game.teams && opts.mode === 'teams';
      const maxTeams = Math.min(6, n ? Math.max(2, Math.floor(n / 2)) : 6);
      if (teamPlay) {
        opts.teamCount = Math.min(opts.teamCount, maxTeams);
        const m = memory[id];
        const same = m && m.length === opts.teamCount && listKey(m.flatMap((t) => t.members)) === listKey(names);
        if (!same) memory[id] = splitTeams(names, opts.teamCount);
      }
      const noNames = n === 0 && (game.teamsOnly || (game.teams && teamPlay));
      const short = !noNames && n < game.min;
      const over = n > game.max;
      const ready = !short && !over;

      const start = () => {
        unlockAudio();
        const go = () => {
          const s = new Session({ game, players: names, teams: teamPlay ? memory[id] : [], opts });
          s.begin();
        };
        const other = savedSession(game.background ? 'background' : 'session');
        if (other && findGame(other.game)) {
          ask({ title: 'Start a new game?', text: `This ends the ${findGame(other.game).name} game you left open.`, yes: 'Start new game' }).then((y) => y && go());
        } else go();
      };

      const optionRows = (game.options?.(n, { ...opts }) || []).filter((o) => !o.when || o.when(opts)).map((o) => {
        const common = { label: o.label, hint: o.hint, value: opts[o.id] };
        const onChange = (v) => { keep(o.id, v); if (o.redraw) draw(); };
        if (o.kind === 'step') return stepper({ ...common, min: o.min, max: o.max, step: o.step, format: o.format, onChange });
        if (o.kind === 'pick') return choice({ ...common, options: o.choices, onChange });
        if (o.kind === 'many') return many({ ...common, options: o.choices, onChange });
        return toggle({ ...common, onChange });
      });

      root.replaceChildren(
        bar({ left: iconButton('back', 'All games', () => nav.home()), title: '', right: null }),
        h('div.setup-head', h('h1.title', game.name), h('p.lead', game.tag)),
        h('div.setup-art', { svg: game.art }),
        h('main.main',
          h('div.opts',
            h('div.opt.row',
              h('div.opt-text',
                h('span.opt-label', n ? plural(n, 'player') : noNames ? 'No names needed' : 'Who’s playing?'),
                h('span.opt-hint', short ? `Needs at least ${game.min}.` : over ? `Takes up to ${game.max}. Sit someone out.` : n ? listNames(names) : noNames ? 'Add names if you want the phone to call people up.' : '')),
              button(n ? 'Edit' : 'Add', () => openRoster(draw), { kind: `slim ${short || over ? 'pop' : 'alt'}`, id: 'setup-roster' })),
            game.teams && !game.teamsOnly && choice({ label: 'Play as', options: [['solo', 'Everyone for themselves'], ['teams', 'Teams']], value: opts.mode, onChange: (v) => { keep('mode', v); draw(); } }),
            teamPlay && h('div.opt',
              !game.twoTeams && h('div.opt.row', { style: 'padding:0;border:0' }, h('div.opt-text', h('span.opt-label', 'Teams')),
                stepperOnly({ label: 'Teams', value: opts.teamCount, min: 2, max: maxTeams, onChange: (v) => { keep('teamCount', v); draw(); } })),
              h('div.teams', memory[id].map((t) => h('div.team', h('b', t.name), h('span', t.members.length ? listNames(t.members) : '')))),
              h('button.link', { type: 'button', style: 'justify-self:start', onclick: () => { play('flip'); memory[id] = splitTeams(names, opts.teamCount); draw(); } }, n ? 'Shuffle teams' : 'New team names')),
            optionRows,
            game.levels && choice({ label: 'Level', options: LEVEL_CHOICES, value: opts.level, onChange: (v) => keep('level', v) }),
            game.packs && packRow(game, opts, keep, draw),
            game.spicy && choice({
              label: 'Cards', options: [['clean', 'Clean'], ['mix', 'Mix'], ['spicy', '18+ only']], value: opts.cards,
              onChange: async (v) => { if (v !== 'clean' && !(await allowAdult())) return false; keep('cards', v); return true; },
            })),
          h('h2.group-title', 'How to play'),
          steps(game.how)),
        h('footer.foot', button(ready ? 'Start' : short ? 'Add players' : 'Too many players', ready ? start : () => openRoster(draw), { kind: 'pop tall', id: 'begin' })));
    };
    draw();
    return root;
  }, { theme: game.colors, morph: true });
}

const listKey = (names) => [...names].sort().join('|');

function stepperOnly(cfg) {
  const row = stepper(cfg);
  return row.querySelector('.stepper');
}

function packRow(game, opts, keep, draw) {
  const packs = usablePacks(opts.packs, game.packs);
  const words = countWords(packs);
  const names = packs.length > 4 ? `${packs.slice(0, 3).map((p) => p.name).join(', ')} and ${packs.length - 3} more` : packs.map((p) => p.name).join(', ');
  return h('div.opt.row',
    h('div.opt-text', h('span.opt-label', `${plural(packs.length, 'word pack')}`), h('span.opt-hint', `${names}. ${words.toLocaleString()} words.`)),
    button('Change', () => choosePacks({
      tag: game.packs, picked: packs.map((p) => p.id),
      onDone: (ids) => { if (!ids.length) { toast('Pick at least one pack.'); return; } keep('packs', ids); draw(); },
    }), { kind: 'slim alt', id: 'packs' }));
}
