// What the home screen needs to know about every game: name, colours, artwork and rules.
const PAPER = '#fff4de';
const INK = '#1c1720';
const theme = (ground, ink, pop, popink) => ({ ground, ink, pop, popink });
export const COLORS = {
  box: theme('#cf3820', PAPER, '#f7d038', INK),
  tomato: theme('#cf3820', PAPER, '#f7d038', INK),
  marigold: theme('#f4a31b', INK, '#5a2149', PAPER),
  lemon: theme('#f7d038', INK, '#cf3820', PAPER),
  bottle: theme('#0f5245', PAPER, '#f49bb4', INK),
  mint: theme('#9fd8be', INK, '#2146c7', PAPER),
  sky: theme('#86c5ea', INK, '#5a2149', PAPER),
  cobalt: theme('#2146c7', PAPER, '#f7d038', INK),
  navy: theme('#17204a', PAPER, '#86c5ea', INK),
  pink: theme('#f49bb4', INK, '#0f5245', PAPER),
  plum: theme('#5a2149', PAPER, '#f4a31b', INK),
  lilac: theme('#bca8ec', INK, '#2146c7', PAPER),
  rust: theme('#8e3a1c', PAPER, '#9fd8be', INK),
  sand: theme('#ead9b8', INK, '#cf3820', PAPER),
  ink: theme('#1c1720', PAPER, '#ff6a4d', INK),
};

export const FAMILIES = [
  { id: 'act', name: 'Act and guess', short: 'Act' },
  { id: 'secret', name: 'Secret roles', short: 'Secrets' },
  { id: 'word', name: 'Words and speed', short: 'Words' },
  { id: 'talk', name: 'Talk and trivia', short: 'Talk' },
];

// Artwork: flat shapes in the game's own three colours. p = pop, i = ink, g = ground.
const svg = (body) => `<svg viewBox="0 0 120 120" aria-hidden="true">${body
  .replace(/f=p/g, 'fill="var(--pop)"').replace(/f=i/g, 'fill="var(--ink)"').replace(/f=g/g, 'fill="var(--ground)"').replace(/f=n/g, 'fill="none"')
  .replace(/s=p/g, 'stroke="var(--pop)"').replace(/s=i/g, 'stroke="var(--ink)"').replace(/s=g/g, 'stroke="var(--ground)"')
  .replace(/w=(\d+)/g, 'stroke-width="$1" stroke-linecap="round" stroke-linejoin="round"')
  .replace(/<t /g, '<text text-anchor="middle" style="font-family:var(--display);font-weight:800;font-stretch:condensed" ').replace(/<\/t>/g, '</text>')}</svg>`;

const pawn = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><circle cx="0" cy="-34" r="16" ${c}/><path d="M-9-22h18l11 50a5 5 0 0 1-5 6h-30a5 5 0 0 1-5-6z" ${c}/></g>`;
const tile = (x, y, r, c, tc, ch) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-22" y="-22" width="44" height="44" rx="8" ${c}/><t y="14" font-size="40" ${tc}>${ch}</t></g>`;
const arm = (x, y, r, c) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-10" y="0" width="20" height="90" rx="9" ${c}/><rect x="-15" y="-16" width="30" height="30" rx="11" ${c}/><rect x="-15" y="-38" width="8" height="32" rx="4" ${c}/><rect x="-5" y="-44" width="8" height="38" rx="4" ${c}/><rect x="6" y="-38" width="8" height="32" rx="4" ${c}/></g>`;

const ART = {
  forehead: '<circle cx="60" cy="80" r="36" f=p/><circle cx="47" cy="82" r="5" f=i/><circle cx="73" cy="82" r="5" f=i/><path d="M46 96q14 13 28 0" f=n s=i w=5/><g transform="rotate(-6 60 38)"><rect x="14" y="14" width="92" height="46" rx="9" f=i/><t x="60" y="50" font-size="40" f=g>YETI</t></g>',
  charades: '<path d="M16 26q44-15 88 0v34q0 42-44 52-44-10-44-52z" f=p/><path d="M30 54q9-13 20 0M70 54q9-13 20 0" f=n s=i w=6/><path d="M32 70h56q-3 26-28 26t-28-26z" f=i/><path d="M41 70h38v7H41z" f=p/>',
  dontsay: '<path d="M22 16h76a14 14 0 0 1 14 14v38a14 14 0 0 1-14 14H62L38 106V82H22A14 14 0 0 1 8 68V30a14 14 0 0 1 14-14z" f=p/><path d="M40 32l40 34M80 32L40 66" f=n s=i w=12/>',
  fishbowl: '<path d="M30 30h60q20 16 20 42 0 36-50 36T10 72q0-26 20-42z" f=i/><path d="M14 64q12-8 23 0t23 0 23 0 23 0q4 40-46 40T14 64z" f=p/><rect x="24" y="22" width="72" height="11" rx="5" f=i/><g f=g><rect x="40" y="38" width="22" height="13" rx="2" transform="rotate(-14 51 44)"/><rect x="66" y="42" width="22" height="13" rx="2" transform="rotate(18 77 48)"/></g><g f=i><rect x="30" y="74" width="24" height="13" rx="2" transform="rotate(10 42 80)"/><rect x="62" y="82" width="24" height="13" rx="2" transform="rotate(-12 74 88)"/></g>',
  sketch: '<path d="M12 98q14-22 26-6t22-4 20 6 26-4" f=n s=i w=6/><g transform="rotate(42 62 46)"><rect x="52" y="-8" width="22" height="66" f=p/><path d="M52 58h22L63 82z" f=i/><rect x="52" y="-20" width="22" height="13" rx="4" f=i/></g>',
  wildcard: '<rect x="18" y="20" width="56" height="80" rx="9" f=i transform="rotate(-14 46 60)"/><rect x="42" y="18" width="58" height="84" rx="9" f=p transform="rotate(9 71 60)"/><path d="M71 34l7 16 18 2-13 12 4 18-16-9-16 9 4-18-13-12 18-2z" f=i transform="rotate(9 71 60)"/>',
  imposter: `${pawn(28, 78, 0.9, 'f=i')}${pawn(92, 78, 0.9, 'f=i')}${pawn(60, 76, 1.18, 'f=p')}<path d="M40 30h40v9q-4 9-12 8-6-1-8-6-2 5-8 6-8 1-12-8z" f=g/><circle cx="51" cy="37" r="3" f=p/><circle cx="69" cy="37" r="3" f=p/>`,
  undercover: '<path d="M36 42q2-30 24-26 22-4 24 26z" f=p/><rect x="34" y="34" width="52" height="9" f=i/><ellipse cx="60" cy="45" rx="48" ry="8" f=p/><path d="M28 60h28v8q-2 12-14 12T28 68zM64 60h28v8q-2 12-14 12T64 68zM54 62h12v4H54z" f=i/><path d="M20 112q2-20 24-22l16 18 16-18q22 2 24 22z" f=p/>',
  where: '<path d="M60 112Q20 72 20 46a40 40 0 0 1 80 0q0 26-40 66z" f=p/><circle cx="60" cy="46" r="26" f=g/><t x="60" y="66" font-size="54" f=i>?</t>',
  nightfall: '<path d="M78 12a42 42 0 1 0 30 60A34 34 0 0 1 78 12z" f=p/><path d="M4 112V80l18-16 18 16v10h12V74l16-14 16 14v18h10V82l12-10 12 10v30z" f=i/><g f=p><rect x="16" y="86" width="10" height="12"/><rect x="62" y="82" width="10" height="12"/></g>',
  fakers: `${arm(30, 62, -8, 'f=p')}${arm(90, 62, 8, 'f=p')}${arm(60, 84, 0, 'f=i')}`,
  heist: '<rect x="8" y="10" width="104" height="100" rx="12" f=i/><circle cx="60" cy="60" r="40" f=p/><circle cx="60" cy="60" r="29" f=i/><path d="M60 36v48M36 60h48M43 43l34 34M77 43L43 77" f=n s=p w=6/><circle cx="60" cy="60" r="10" f=p/><rect x="2" y="28" width="12" height="18" rx="3" f=p/><rect x="2" y="74" width="12" height="18" rx="3" f=p/>',
  missions: '<rect x="8" y="28" width="104" height="72" rx="9" f=i/><path d="M12 34l48 40 48-40" f=n s=g w=6/><circle cx="60" cy="74" r="19" f=p/><path d="M60 62l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" f=i/>',
  bomb: '<circle cx="52" cy="74" r="38" f=i/><rect x="68" y="30" width="24" height="18" rx="4" f=i transform="rotate(40 80 39)"/><path d="M86 32q8-18 20-10" f=n s=i w=6/><path d="M104 2l4 11 11-3-7 10 8 8-12-1-2 12-7-10-10 6 4-12-11-5 12-3z" f=p/><path d="M32 66a22 22 0 0 1 16-14" f=n s=g w=6/>',
  three: '<rect x="50" y="4" width="20" height="14" rx="4" f=i/><rect x="92" y="20" width="16" height="12" rx="4" f=i transform="rotate(42 100 26)"/><circle cx="60" cy="68" r="46" f=i/><circle cx="60" cy="68" r="35" f=g/><path d="M60 68V33a35 35 0 0 1 33 46z" f=p/><circle cx="60" cy="68" r="6" f=i/>',
  letter: `${tile(40, 46, -12, 'f=p', 'f=i', 'A').replace('scale', '')}${tile(80, 74, 9, 'f=i', 'f=g', 'Z')}`,
  last: '<circle cx="32" cy="42" r="21" f=n s=i w=11/><circle cx="62" cy="64" r="21" f=n s=p w=11/><circle cx="92" cy="86" r="21" f=n s=i w=11/><path d="M44 60a21 21 0 0 0 9-16" f=n s=i w=11/><path d="M74 81a21 21 0 0 0 9-16" f=n s=p w=11/>',
  duel: '<path d="M14 14h52a10 10 0 0 1 10 10v26a10 10 0 0 1-10 10H36L18 76V60h-4A10 10 0 0 1 4 50V24a10 10 0 0 1 10-10z" f=p/><path d="M106 48H64a10 10 0 0 0-10 10v26a10 10 0 0 0 10 10h22l18 16V94h2a10 10 0 0 0 10-10V58a10 10 0 0 0-10-10z" f=i/><t x="40" y="50" font-size="38" f=i>1</t><t x="85" y="84" font-size="38" f=g>1</t>',
  scramble: `<g transform="translate(-4 -2)">${tile(34, 34, -16, 'f=p', 'f=g', 'W')}${tile(86, 40, 12, 'f=i', 'f=g', 'R')}${tile(38, 86, 8, 'f=i', 'f=g', 'D')}${tile(90, 90, -10, 'f=p', 'f=g', 'O')}</g>`,
  wyr: '<rect x="55" y="10" width="11" height="104" rx="5" f=i/><path d="M50 20h54v30H50L34 35z" transform="translate(-22 0)" f=p/><path d="M40 60h54l16 15-16 15H40z" f=i/><path d="M40 75h44" f=n s=g w=6/><path d="M42 35h28" f=n s=g w=6/>',
  never: '<g f=p><rect x="28" y="52" width="62" height="56" rx="18"/><rect x="30" y="14" width="14" height="56" rx="7"/><rect x="47" y="6" width="14" height="60" rx="7"/><rect x="64" y="12" width="14" height="56" rx="7"/></g><rect x="79" y="44" width="14" height="28" rx="7" f=i/><rect x="6" y="56" width="42" height="16" rx="8" transform="rotate(34 27 64)" f=p/>',
  likely: '<path d="M12 94L6 34l28 22 26-40 26 40 28-22-6 60z" f=p/><rect x="12" y="92" width="96" height="16" rx="5" f=i/><circle cx="6" cy="30" r="7" f=i/><circle cx="60" cy="14" r="8" f=i/><circle cx="114" cy="30" r="7" f=i/><circle cx="60" cy="74" r="9" f=i/>',
  truthdare: '<g transform="rotate(-38 60 60)"><path d="M10 46h46q8 0 14 5l8 4h30v12H78l-8 4q-6 5-14 5H10a6 6 0 0 1-6-6V52a6 6 0 0 1 6-6z" f=p/><rect x="20" y="46" width="26" height="30" f=i/><rect x="106" y="52" width="10" height="18" rx="3" f=i/></g><path d="M96 30a46 46 0 0 1 12 32M24 90a46 46 0 0 1-12-32" f=n s=i w=6/>',
  meter: '<path d="M6 88a54 54 0 0 1 108 0z" f=i/><path d="M60 88L60 34a54 54 0 0 1 22 5z" f=p/><path d="M60 88L82 39a54 54 0 0 1 17 12z" f=p opacity=".55"/><path d="M60 88L34 48" f=n s=g w=6/><circle cx="60" cy="88" r="12" f=p/>',
  bluff: '<path d="M60 30Q38 16 8 22v76q30-6 52 8z" f=i/><path d="M60 30q22-14 52-8v76q-30-6-52 8z" f=p/><path d="M20 42q14-2 28 4M20 58q14-2 28 4M20 74q14-2 28 4" f=n s=g w=5/><t x="86" y="78" font-size="48" f=g>?</t>',
  trivia: '<path d="M60 6a38 38 0 0 0-20 70q6 4 6 12h28q0-8 6-12A38 38 0 0 0 60 6z" f=p/><path d="M50 84V58l-8-10M70 84V58l8-10M50 58h20" f=n s=g w=5/><rect x="44" y="92" width="32" height="9" rx="4" f=i/><rect x="48" y="104" width="24" height="9" rx="4" f=i/>',
  ballpark: '<circle cx="54" cy="66" r="46" f=i/><circle cx="54" cy="66" r="33" f=g/><circle cx="54" cy="66" r="21" f=p/><path d="M54 66L104 16" f=n s=i w=7/><path d="M92 8l4 14 16 4 4-12-10 2 0-12z" f=p/>',
  hotseat: '<path d="M60 6q26 24 22 44-2 12-10 16 4-14-8-24-2 14-12 18-8 4-8 14-14-10-10-30Q38 22 60 6z" f=p transform="translate(0 -2)"/><rect x="28" y="70" width="64" height="13" rx="5" f=i/><rect x="32" y="82" width="10" height="32" rx="4" f=i/><rect x="78" y="82" width="10" height="32" rx="4" f=i/><path d="M28 74V40" f=n s=i w=9/><path d="M92 74V40" f=n s=i w=9/>',
  debate: '<path d="M14 50h22L88 20v72L36 64v0H14a7 7 0 0 1-7-7v0a7 7 0 0 1 7-7z" f=i/><path d="M26 64h18l8 36a5 5 0 0 1-5 6H37a5 5 0 0 1-5-4z" f=p/><path d="M98 36q12 20 0 40" f=n s=p w=8/>',
  partymix: '<path d="M10 112L34 46l42 42z" f=p/><path d="M22 80l26 26M30 58l38 36" f=n s=i w=5/><g f=i><circle cx="62" cy="30" r="6"/><rect x="82" y="52" width="13" height="13" rx="2" transform="rotate(24 88 58)"/><path d="M100 82l12 4-10 8z"/></g><path d="M50 34q-8-14 4-24M78 40q4-20 22-18M90 76q16-8 24 2" f=n s=p w=6/><circle cx="104" cy="44" r="5" f=p/>',
};

const g = (id, family, name, color, min, tag, how, more = {}) => ({ id, family, name, colors: COLORS[color], min, max: 40, tag, how, art: svg(ART[id]), ...more });

export const META = [
  g('forehead', 'act', 'Forehead', 'lemon', 2, 'Phone on your forehead, friends give clues, tilt when you get it.', [
    'Hold the phone sideways on your forehead so everyone but you can read it.',
    'Friends describe the word, act it out or hum it. They can’t say any part of it.',
    'Tilt the screen to the floor when you get it, or to the ceiling to pass.',
    'Most cards before the timer runs out wins.'], { teams: true }),
  g('charades', 'act', 'Charades', 'cobalt', 4, 'No talking, no pointing at things. Act it out for your team.', [
    'The actor takes the phone and reads the card without showing anyone.',
    'Act it out with no words and no sounds while your team shouts guesses.',
    'In Classic you pick one card: easy is 1 point, hard is 3, and a mash-up is 4. In Speed you get through as many as you can.'], { teams: true, teamsOnly: true }),
  g('dontsay', 'act', 'Don’t Say It', 'pink', 4, 'Get your team to say the word without using the banned ones.', [
    'Describe the word at the top of the card to your team.',
    'You can’t say any word on the banned list, or any part of them.',
    'Someone from the other team looks over your shoulder and hits Buzz if you slip up. That costs a point.'], { teams: true, teamsOnly: true }),
  g('fishbowl', 'act', 'Fishbowl', 'bottle', 4, 'The same words three times: describe, one word, then act.', [
    'Fill the bowl with words from the packs, or have everyone secretly write their own.',
    'Round 1: say anything except the word. Round 2: one word only. Round 3: act it out.',
    'The same words come back every round, so remember what you heard.',
    'Teams take turns until the bowl is empty. Every word is a point.'], { teams: true, teamsOnly: true }),
  g('sketch', 'act', 'Sketchy', 'sand', 3, 'Draw it on the phone while everyone shouts guesses.', [
    'Peek at your word, then draw it on the screen. No letters, numbers or talking.',
    'Prop the phone up or hold it so everyone can see.',
    'The artist and whoever guesses first both score.']),
  g('wildcard', 'act', 'Wildcard', 'tomato', 4, 'Every card changes how you have to give the clue.', [
    'Each card has a word and a style: hum it, act it, robot voice, rhymes only, and more.',
    'Your team guesses while the clock runs. Skip if you get stuck.',
    'Follow the style. If you break it, that card is lost, so hit Skip.'], { teams: true, teamsOnly: true }),

  g('imposter', 'secret', 'Imposter', 'ink', 3, 'Everyone knows the secret word except the imposter.', [
    'Pass the phone round. Everyone sees the same secret word, except the imposters.',
    'Go round the circle. Each person says one word linked to the secret word.',
    'Be clear enough to prove you know it, and vague enough that the imposter can’t work it out.',
    'Vote. If you catch an imposter, they get one guess at the word to steal a point.']),
  g('undercover', 'secret', 'Undercover', 'marigold', 4, 'Two nearly identical words. Work out whose is different.', [
    'Most people get the same word. Undercover players get a very similar one, and nobody is told which they have.',
    'Each round, everyone describes their word in a few words, then the group votes someone out.',
    'A Blank gets no word at all and has to bluff. If voted out, they can still win by guessing the main word.',
    'The majority wins once every undercover player and Blank is out.']),
  g('where', 'secret', 'Where Are We?', 'sky', 4, 'You’re all in the same place. One of you has no idea where.', [
    'Everyone sees the location and their role there, except the spy.',
    'Take turns asking each other questions: “What are you wearing?” “How did you get here?”',
    'The group votes on who the spy is. The spy wins by staying hidden, or by naming the place.']),
  g('nightfall', 'secret', 'Nightfall', 'navy', 5, 'Werewolves hunt at night. The phone narrates, so everybody plays.', [
    'Pass the phone round so everyone learns their secret role.',
    'Each night the werewolves pick a victim. The Seer, Doctor and others use their powers.',
    'Each day the village talks it over and votes someone out.',
    'The village wins when every werewolf is gone. The werewolves win when they match the village in number.'], { }),
  g('fakers', 'secret', 'Fakers', 'mint', 3, 'Everyone gets the same instruction. One person is faking it.', [
    'Everyone secretly reads the same task, such as “Hold up fingers for how many siblings you have”.',
    'The faker is only told what kind of task it is.',
    'On three, everyone does it at once. Then talk it over and vote for the faker.',
    'The same faker stays for up to three tasks. Catch them early for more points.']),
  g('heist', 'secret', 'The Heist', 'rust', 5, 'Five jobs to pull off, and a few moles on the crew.', [
    'Moles know each other. Everyone else knows nothing.',
    'Each round the leader picks a team, and the group votes on it by show of hands.',
    'The team secretly chooses to help or sabotage. One sabotage usually ruins the job.',
    'Three good jobs and the crew wins. Three ruined jobs and the moles win.'], { max: 12 }),
  g('missions', 'secret', 'Secret Missions', 'lilac', 3, 'Sneaky tasks that run all night behind everything else.', [
    'Everyone gets a secret mission, such as getting a certain friend to say “pineapple”.',
    'Play other games as normal and pull off your mission without being caught.',
    'Come back here to mark it done, or hand your point over if someone calls you out.',
    'You get a new mission each time. Most points at the end of the night wins.']),

  g('bomb', 'word', 'Word Bomb', 'tomato', 3, 'Answer, pass it on, and don’t be holding it when it blows.', [
    'The phone shows a category or a few letters. Say something that fits, tap, and pass it on.',
    'No repeats. The fuse is a different length every time.',
    'Whoever is holding the phone when it goes off loses a life. Last one standing wins.']),
  g('three', 'word', 'Three in Five', 'lemon', 2, 'Name three things in five seconds. Harder than it sounds.', [
    'The phone names a player and a category, such as “Name 3 breeds of dog”.',
    'You have five seconds to say three. The group decides if they count.',
    'If you miss, the next person can steal it with three new answers.']),
  g('letter', 'word', 'Letter Rush', 'cobalt', 2, 'One letter, one category, first good answer takes it.', [
    'Shout: everyone sees a category and a letter. First valid answer takes the card.',
    'Write: everyone gets paper, one letter and a list of categories. You score for answers nobody else wrote.']),
  g('last', 'word', 'Last Letter', 'pink', 2, 'Each word starts with the last letter of the one before.', [
    'Stick to the category. Your word has to start with the last letter of the word before it.',
    'Say it, tap, and pass the phone. Your clock gets shorter every round.',
    'Run out of time and you’re out. Last one left wins.']),
  g('duel', 'word', 'Clue Duel', 'bottle', 4, 'Two teams, one word, one-word clues. Points drop with every miss.', [
    'One clue-giver from each team looks at the secret word.',
    'Take turns giving your own team a single one-word clue. They get one guess.',
    'The word starts at 10 points and drops by 1 with every miss, so a great early clue is worth a lot.'], { teams: true, teamsOnly: true, twoTeams: true }),
  g('scramble', 'word', 'Brain Scramble', 'marigold', 2, 'Missing vowels, jumbled letters and emoji puzzles.', [
    'Put the phone where everyone can see it. First to shout the answer gets the point.',
    'Missing vowels: the vowels are gone and the spaces are in the wrong place.',
    'Jumbles, emoji and number riddles are mixed in. Turn off any kind you don’t like.']),

  g('wyr', 'talk', 'Would You Rather', 'plum', 2, 'Two options, no sitting on the fence.', [
    'Read it out. On three, everyone points at the top or the bottom of the phone.',
    'Anyone in the minority has to defend their choice.',
    'Turn on Mix and match for endless new pairs.'], { spicy: true }),
  g('never', 'talk', 'Never Have I Ever', 'sky', 3, 'Find out who has done what.', [
    'Read the card out. If you have done it, put a finger down, or tap your name to lose a life.',
    'The last person with lives left wins, and has led a very quiet life.'], { spicy: true }),
  g('likely', 'talk', 'Most Likely To', 'tomato', 3, 'On three, point at who it fits best.', [
    'Read the card out, count to three, and everyone points at someone.',
    'Tap whoever got the most fingers. At the end everyone gets a title.'], { spicy: true }),
  g('truthdare', 'talk', 'Truth or Dare', 'mint', 2, 'The phone picks who, you pick which.', [
    'The phone picks a player. They choose truth or dare.',
    'Do it for a point. You can swap a card once per turn.'], { spicy: true }),
  g('meter', 'talk', 'Mind Meter', 'navy', 2, 'Give one clue and see if your friends land on the same spot.', [
    'One person peeks at a hidden target between two opposites, such as Cold and Hot.',
    'They give one clue that sits at exactly that point on the scale.',
    'Everyone else agrees on where to turn the dial. The closer you get, the more you score.']),
  g('bluff', 'talk', 'Bluff', 'sand', 3, 'Make up a definition good enough to fool your friends.', [
    'Everyone sees a strange but real word. Pass the phone round and type a fake definition.',
    'The phone mixes in the real one and reads them all out.',
    'Score 2 for spotting the truth and 1 for everyone who falls for yours.'], { max: 12 }),
  g('trivia', 'talk', 'Trivia', 'cobalt', 2, 'Over 1,600 questions, from flags to films.', [
    'Play in teams or on your own. Pick your answer before time runs out.',
    'If you miss, the next side can steal it.'], { teams: true }),
  g('ballpark', 'talk', 'Ballpark', 'lilac', 2, 'Nobody knows the number. Closest guess wins.', [
    'Each question has a number for an answer. Everyone puts in a guess.',
    'Closest gets 2 points, second closest gets 1. A perfect guess gets 5.']),
  g('hotseat', 'talk', 'Hot Seat', 'rust', 3, 'How well do your friends really know you?', [
    'The person in the hot seat secretly picks an answer.',
    'Everyone else guesses what they picked, hands up on three.',
    'A point for each person who got it right. Everyone takes the seat.'], { spicy: true }),
  g('debate', 'talk', 'Big Debate', 'lemon', 4, 'Argue a silly topic you didn’t get to choose.', [
    'Two people are picked and given opposite sides of a silly argument.',
    'Each gets a turn to make their case, then a quick rebuttal.',
    'Everyone else votes for the winner.']),
  g('partymix', 'talk', 'Party Mix', 'pink', 3, 'A shuffled deck of challenges, votes and rules with your names in.', [
    'Read each card out and do what it says. The phone puts your names in.',
    'Some cards start a rule that lasts until the phone cancels it.',
    'When a card gives someone points, tap their name.'], { spicy: true }),
];
