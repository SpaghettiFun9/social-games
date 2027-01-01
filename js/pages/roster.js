import { h } from '../lib/dom.js';
import { button, sheet, toast } from '../lib/ui.js';
import { ICONS } from '../lib/icons.js';
import { play } from '../lib/audio.js';
import { everyone, present, addPeople, setHere, removePerson, useNumbers, MAX_PLAYERS } from '../lib/roster.js';

export function openRoster(onClose) {
  let removing = false;
  sheet((close) => {
    const list = h('div.chips');
    const count = h('p.note');
    const title = h('h2.sheet-title', 'Who’s playing?');
    const removeLink = h('button.link', { type: 'button', onclick: () => { removing = !removing; draw(); } });
    const draw = () => {
      const all = everyone();
      const here = present().length;
      count.textContent = all.length
        ? removing ? 'Tap a name to remove it for good.' : `${here} playing. Tap a name to sit them out. Keep the order the same as the circle you’re sitting in.`
        : 'Add names in the order you’re sitting. Separate several with commas.';
      removeLink.textContent = removing ? 'Done removing' : 'Remove someone';
      removeLink.hidden = !all.length;
      list.replaceChildren(...all.map((p) => h('button.chip', {
        type: 'button', 'aria-pressed': String(p.on && !removing),
        onclick: () => { play('tap'); if (removing) removePerson(p.name); else setHere(p.name, !p.on); draw(); },
      }, p.name, removing && h('span', { svg: ICONS.close, style: 'display:flex' }))));
    };
    const input = h('input.field', { type: 'text', placeholder: 'Name', autocomplete: 'off', autocapitalize: 'words', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': 'Player name' });
    const add = () => {
      if (!input.value.trim()) return;
      if (everyone().length >= MAX_PLAYERS) toast(`That’s the limit: ${MAX_PLAYERS} people.`);
      addPeople(input.value);
      input.value = '';
      draw();
    };
    let n = Math.max(present().length, 6);
    draw();
    return [
      title,
      h('form.inline', { onsubmit: (e) => { e.preventDefault(); add(); input.focus(); } }, input, button('Add', () => {}, { kind: 'slim', type: 'submit', id: 'add-name' })),
      count, list, removeLink,
      h('div.opt.row', { style: 'border-top: 2px solid var(--line)' },
        h('div.opt-text', h('span.opt-label', 'No time for names?'), h('span.opt-hint', 'Use Player 1, Player 2 and so on.')),
        h('div.stepper', numberStep())),
      h('div.foot', button('Done', close, { id: 'roster-done' })),
    ];
    function numberStep() {
      const out = h('output', String(n));
      const go = (d) => { n = Math.max(2, Math.min(MAX_PLAYERS, n + d)); out.textContent = n; useNumbers(n); play('tap'); draw(); };
      return [
        h('button.icon', { type: 'button', 'aria-label': 'Fewer players', svg: ICONS.minus, onclick: () => go(-1) }), out,
        h('button.icon', { type: 'button', 'aria-label': 'More players', svg: ICONS.plus, onclick: () => go(1) }),
      ];
    }
  }, { label: 'Who’s playing?', onClose });
}
