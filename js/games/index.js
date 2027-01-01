// Every game: the facts for its card come from meta.js, the rules from its own file.
import { META } from './meta.js';
import forehead from './forehead.js';
import charades from './charades.js';
import dontsay from './dontsay.js';
import fishbowl from './fishbowl.js';
import sketch from './sketch.js';
import wildcard from './wildcard.js';
import imposter from './imposter.js';
import undercover from './undercover.js';
import where from './where.js';
import nightfall from './nightfall.js';
import fakers from './fakers.js';
import heist from './heist.js';
import missions from './missions.js';
import bomb from './bomb.js';
import three from './three.js';
import letter from './letter.js';
import last from './last.js';
import duel from './duel.js';
import scramble from './scramble.js';
import wyr from './wyr.js';
import never from './never.js';
import likely from './likely.js';
import truthdare from './truthdare.js';
import meter from './meter.js';
import bluff from './bluff.js';
import trivia from './trivia.js';
import ballpark from './ballpark.js';
import hotseat from './hotseat.js';
import debate from './debate.js';
import partymix from './partymix.js';

const LOGIC = {
  forehead, charades, dontsay, fishbowl, sketch, wildcard, imposter, undercover, where, nightfall, fakers, heist, missions,
  bomb, three, letter, last, duel, scramble, wyr, never, likely, truthdare, meter, bluff, trivia, ballpark, hotseat, debate, partymix,
};
export const GAMES = META.map((m) => ({ ...m, ...LOGIC[m.id] }));
export const findGame = (id) => GAMES.find((g) => g.id === id);
