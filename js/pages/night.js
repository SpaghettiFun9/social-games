import { h, show, plural } from '../lib/dom.js';
import { button, iconButton, bar, scoreList, ask } from '../lib/ui.js';
import { drop } from '../lib/store.js';
import { nav, tonight } from '../lib/session.js';
import { COLORS } from '../games/meta.js';

export function nightPage() {
  const t = tonight();
  const rows = Object.entries(t.wins).map(([name, score]) => ({ name, score }));
  show(() => h('div.screen.topped',
    bar({ left: iconButton('back', 'All games', () => nav.home()), title: '' }),
    h('main.main', h('h1.mega.small', 'Tonight’s scores'),
      rows.length ? [h('p.lead', `${plural(t.played, 'game')} finished. One point for every game won.`), scoreList(rows, { unit: 'win', units: 'wins' })]
        : h('p.lead', 'Finish a game and the winners show up here. It resets by itself before your next meetup.')),
    rows.length > 0 && h('footer.foot', button('Start over', async () => {
      if (await ask({ title: 'Clear tonight’s scores?', yes: 'Clear scores', danger: true })) { drop('night'); nightPage(); }
    }, { kind: 'alt' }))), { theme: COLORS.cobalt });
}
