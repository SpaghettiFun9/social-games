import { h, show, onLeave, plural } from '../lib/dom.js';
import { button, iconButton, bar, sheet, choice, toggle, ask, toast } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { nav } from '../lib/session.js';
import { COLORS } from '../games/meta.js';
import { allPacks, packsFor, packItems, countWords, myPacks, savePack, deletePack, addExtra, extraCount, clearExtra, split } from '../lib/words.js';
import { aiSupported, aiReady, downloadAI, removeAI, startAI, findWords, findMoreLike, aiPacks, modelSize } from '../lib/ai.js';

const grouped = (packs) => {
  const map = new Map();
  for (const p of packs) map.set(p.group, [...(map.get(p.group) || []), p]);
  return [...map];
};

// The picker used from a game's setup screen.
export function choosePacks({ tag, picked, onDone }) {
  const chosen = new Set(picked);
  sheet((close) => {
    const body = h('div.stack');
    const total = h('p.note');
    const draw = () => {
      const packs = packsFor(tag);
      total.textContent = `${plural(chosen.size, 'pack')}, ${countWords(packs.filter((p) => chosen.has(p.id))).toLocaleString()} words`;
      body.replaceChildren(...grouped(packs).map(([group, list]) => {
        const allOn = list.every((p) => chosen.has(p.id));
        return h('section.stack',
          h('div.opt.row', { style: 'padding:6px 0 0;border:0' }, h('h3.group-title', { style: 'margin:0' }, group),
            h('button.link', { type: 'button', onclick: () => { play('tap'); list.forEach((p) => (allOn ? chosen.delete(p.id) : chosen.add(p.id))); draw(); } }, allOn ? 'None' : 'All')),
          h('div.chips', list.map((p) => h('button.chip', {
            type: 'button', 'aria-pressed': String(chosen.has(p.id)),
            onclick: () => { play('tap'); if (chosen.has(p.id)) chosen.delete(p.id); else chosen.add(p.id); draw(); },
          }, p.name))));
      }));
    };
    draw();
    return [
      h('h2.sheet-title', 'Word packs'), total,
      h('div.pair', button('Pick all', () => { packsFor(tag).forEach((p) => chosen.add(p.id)); draw(); }, { kind: 'slim alt' }), button('Clear', () => { chosen.clear(); draw(); }, { kind: 'slim alt' })),
      body, h('div.foot', button('Done', close, { id: 'packs-done' })),
    ];
  }, { label: 'Word packs', onClose: () => onDone([...chosen]) });
}

export function packsPage() {
  show(() => {
    const ai = h('section.stack', h('p.note', 'Checking for the AI.'));
    const mine = h('section.stack');
    const drawMine = () => {
      const list = myPacks();
      mine.replaceChildren(
        h('h2.group-title', 'Your packs'),
        list.length ? h('div.lines', list.map((p) => h('button.line', { type: 'button', onclick: () => editPack(p, drawMine) }, h('span', h('b', p.name), h('small', `${plural(p.words.length, 'word')}${p.ai ? ', found by the AI' : ''}`)), h('u', 'Edit'))))
          : h('p.note', 'In-jokes, friends’ names, places you all know. Your packs work in every word game.'),
        button('Write a pack', () => editPack(null, drawMine), { kind: 'alt', id: 'new-pack' }));
    };
    drawMine();
    drawAI(ai, drawMine);
    const built = allPacks().filter((p) => !p.own);
    return h('div.screen.topped',
      bar({ left: iconButton('back', 'All games', () => nav.home()), title: 'Word packs' }),
      h('main.main', ai, mine,
        h('h2.group-title', `Built in: ${countWords(built).toLocaleString()} words and phrases`),
        grouped(built).map(([group, list]) => h('section.stack', h('h3.kicker', group),
          h('div.chips', list.map((p) => h('button.chip', { type: 'button', onclick: () => lookInside(p) }, p.name, h('small', packItems(p).length))))))));
  }, { theme: COLORS.bottle });
}

function lookInside(pack) {
  play('flip');
  const items = packItems(pack);
  const groups = [['e', 'Easy'], ['m', 'Medium'], ['h', 'Hard']].map(([l, name]) => [name, items.filter((it) => it.l === l).map((it) => it.w)]).filter(([, w]) => w.length);
  sheet((close) => [
    h('h2.sheet-title', pack.name), h('p.note', `${plural(items.length, 'word')}. Reading them all is a spoiler.`),
    groups.map(([name, words]) => h('details', h('summary.kicker', `${name}: ${words.length}`), h('p.note', { style: 'margin-top:8px;user-select:text' }, words.join(', ')))),
    h('div.foot', button('Close', close)),
  ], { label: pack.name });
}

function editPack(pack, onSaved) {
  play('tap');
  sheet((close) => {
    const name = h('input.field', { type: 'text', value: pack?.name || '', placeholder: 'Pack name', maxlength: 30, 'aria-label': 'Pack name', autocomplete: 'off' });
    const words = h('textarea.field', { rows: 8, placeholder: 'One word or phrase per line', 'aria-label': 'Words', autocomplete: 'off' });
    words.value = pack?.words.join('\n') || '';
    return [
      h('h2.sheet-title', pack ? 'Edit pack' : 'Write a pack'),
      name, words, h('p.note', 'Aim for at least 20 so a game doesn’t run out.'),
      h('div.foot',
        button('Save pack', () => {
          const list = split(words.value.replace(/,/g, '\n'));
          if (!list.length) return toast('Add a few words first.');
          savePack({ id: pack?.id, name: name.value, words: list, ai: pack?.ai });
          close(); onSaved();
        }, { id: 'save-pack' }),
        pack && button('Delete pack', async () => {
          close();
          if (await ask({ title: `Delete ${pack.name}?`, text: `Its ${plural(pack.words.length, 'word')} will be gone for good.`, yes: 'Delete pack', danger: true })) deletePack(pack.id);
          onSaved();
        }, { kind: 'quiet' })),
    ];
  }, { label: 'Edit pack' });
}

// ---- The AI section ------------------------------------------------------------------------
async function drawAI(box, onSaved) {
  if (!aiSupported()) {
    box.replaceChildren(h('h2.title', 'New words'), h('p.note', 'This browser can’t run the AI. Everything else works as normal.'));
    return;
  }
  const ready = await aiReady();
  if (!box.isConnected) return;
  if (ready) return drawMaker(box, onSaved);
  const progress = h('div.progress', h('i'));
  const status = h('p.note');
  const go = button(`Download the AI (${modelSize} MB)`, async () => {
    const stop = new AbortController();
    go.hidden = true;
    const cancel = button('Stop', () => stop.abort(), { kind: 'alt' });
    box.append(progress, status, cancel);
    status.textContent = 'Starting the download. Keep this screen open.';
    try {
      await downloadAI((f) => {
        progress.firstChild.style.transform = `scaleX(${f})`;
        status.textContent = `${Math.round(f * modelSize)} of ${modelSize} MB. Keep this screen open.`;
      }, stop.signal);
      if (box.isConnected) drawMaker(box, onSaved);
    } catch (err) {
      console.warn(err);
      if (!box.isConnected) return;
      cancel.remove();
      go.hidden = false;
      go.querySelector('.btn-label').textContent = 'Carry on downloading';
      status.textContent = stop.signal.aborted ? 'Stopped. It will carry on from here next time.' : navigator.onLine ? 'The download was interrupted. Try again and it will carry on from here.' : 'You’re offline. Connect to Wi-Fi and try again.';
    }
    onLeave(() => stop.abort());
  }, { kind: 'pop', id: 'ai-download' });
  box.replaceChildren(
    h('h2.title', 'Make new words with AI'),
    h('p.lead', 'Type any theme and a small AI on this phone writes a word pack for it. Download it once on Wi-Fi, and after that it works with no internet.'),
    go);
}

function drawMaker(box, onSaved) {
  const packs = aiPacks();
  let kind = 'things';
  let hidden = false;
  const theme = h('input.field', { type: 'text', placeholder: 'A theme, such as camping', maxlength: 40, autocomplete: 'off', enterkeyhint: 'go', 'aria-label': 'Theme', id: 'ai-theme' });
  const go = (opts) => { theme.blur(); makePack({ ...opts, hidden, onSaved }); };
  const extra = extraCount();
  box.replaceChildren(
    h('h2.title', 'Make new words with AI'),
    h('form.inline', { onsubmit: (e) => { e.preventDefault(); const t = theme.value.trim(); if (!t) return theme.focus(); go({ title: t[0].toUpperCase() + t.slice(1), theme: t, kind }); } }, theme, button('Make', () => {}, { kind: 'slim pop', type: 'submit', id: 'ai-go' })),
    h('div.opts',
      choice({ label: 'What kind of words?', options: [['things', 'Things'], ['actions', 'Actions to act out']], value: kind, onChange: (v) => { kind = v; } }),
      toggle({ label: 'Hide them from me', hint: 'So you can play too. Anything the AI might have made up is left out.', value: hidden, onChange: (v) => { hidden = v; } })),
    h('details', h('summary.kicker', 'Or top up a built-in pack'),
      h('div.chips', { style: 'margin-top:12px' }, packs.map((p) => h('button.chip', { type: 'button', onclick: () => go({ title: p.name, pack: p }) }, p.name))),
      extra > 0 && h('div.stack', { style: 'margin-top:14px' }, h('p.note', `${plural(extra, 'word')} added so far.`), button('Remove added words', () => { clearExtra(); toast('Removed.'); drawMaker(box, onSaved); }, { kind: 'slim alt' }))),
    button('Remove the AI from this phone', async () => {
      if (!(await ask({ title: 'Remove the AI?', text: `This frees ${modelSize} MB. The packs it made stay. You’d need Wi-Fi to get it back.`, yes: 'Remove it', danger: true }))) return;
      await removeAI();
      drawAI(box, onSaved);
    }, { kind: 'quiet' }));
}

function makePack({ title, theme, kind, pack, hidden, onSaved }) {
  const words = []; // { word, on, sure }
  let stop = null;
  sheet((close) => {
    const list = h('div.chips', { 'aria-live': 'polite' });
    const status = h('p.lead', 'Waking up the AI. The first time takes the longest.');
    const more = button('Find more', () => run(), { kind: 'alt', id: 'ai-more' });
    const keep = button('Save', () => {
      const on = words.filter((x) => x.on).map((x) => x.word);
      if (pack) addExtra(pack.id, on);
      else {
        const old = myPacks().find((p) => p.ai && p.name.toLowerCase() === title.toLowerCase());
        savePack({ id: old?.id, name: title, words: [...(old?.words || []), ...on], ai: true });
      }
      close();
      toast(`${plural(on.length, 'word')} saved to ${title}.`);
      onSaved();
    }, { kind: '', id: 'ai-save' });
    const draw = () => {
      const on = words.filter((x) => x.on).length;
      list.replaceChildren(...words.map((x) => h('button.chip', {
        type: 'button', 'aria-pressed': String(x.on), class: x.sure ? '' : 'maybe', disabled: hidden,
        onclick: () => { x.on = !x.on; draw(); },
      }, hidden ? '•••••' : x.word)));
      keep.querySelector('.btn-label').textContent = on ? `Save ${plural(on, 'word')}` : 'Save';
      keep.disabled = !on || !!stop;
      more.disabled = !!stop;
    };
    const run = async () => {
      stop = new AbortController();
      draw();
      try {
        await startAI();
        status.textContent = 'Thinking up words.';
        const common = {
          signal: stop.signal, avoid: words.map((x) => x.word), count: 16,
          onWord: ({ word, sure }) => { if (hidden && !sure) return; words.push({ word, sure, on: sure }); draw(); },
        };
        if (pack) await findMoreLike(pack, common);
        else {
          const seeds = words.filter((x) => x.on).map((x) => x.word);
          await findWords({ theme, kind, seeds, ...common });
        }
        status.textContent = words.length ? (hidden ? 'Ready. Save them without looking.' : 'Tap any dud to drop it. A question mark means the AI may have made it up.') : 'Nothing useful came back. Try again or change the theme.';
      } catch (err) {
        console.error(err);
        status.textContent = 'The AI ran out of memory or failed to start. Close other apps and try again.';
      }
      stop = null;
      draw();
    };
    run();
    return [h('h2.sheet-title', title), status, list, h('div.foot', keep, more, button('Close', close, { kind: 'quiet' }))];
  }, { label: title, onClose: () => stop?.abort() });
}
