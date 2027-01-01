# Ringleader

One phone runs the whole party. 30 games for 2 to 40 people, with no internet, no accounts and nothing for anyone else to install.

**Open it:** https://spaghettifun9.github.io/social-games/

## Put it on an iPhone

1. Open the link in Safari.
2. Tap Share, then **Add to Home Screen**.
3. Open Ringleader from the new icon once while you still have internet.
4. Go to Settings (the cog). Under **Phone check**, it should say "Saved. You can switch to flight mode."

To make your own word packs with the AI, go to Word packs and download it on Wi-Fi (219 MB, once). Everything else works without it.

## The games

| Act and guess | Secret roles | Words and speed | Talk and trivia |
| --- | --- | --- | --- |
| Forehead, Charades, Don't Say It, Fishbowl, Sketchy, Wildcard | Imposter, Undercover, Where Are We?, Nightfall, Fakers, The Heist, Secret Missions | Word Bomb, Three in Five, Letter Rush, Last Letter, Clue Duel, Brain Scramble | Would You Rather, Never Have I Ever, Most Likely To, Truth or Dare, Mind Meter, Bluff, Trivia, Ballpark, Hot Seat, Big Debate, Party Mix |

There is also a toolbox: finger picker, spinner, name picker, team maker, dice, timer and scorekeeper.

Everything is family friendly until someone turns on 18+ cards, in Settings or on a game's setup screen. The app asks before it adds them.

## Changing it

It is plain HTML, CSS and JavaScript with no dependencies.

```
npm start        # http://localhost:8417
npm test         # checks the content, the rules and the offline copy
npm run build    # rewrites sw.js. Run this after every change, or phones keep the old version
```

- `js/data/` holds all the words, questions and cards.
- `js/games/` has one file per game. `meta.js` has their names, colours, artwork and instructions.
- `js/lib/` has the shared parts: screens, timers, passing the phone, decks, sound, the AI.
- `tests/play.html` plays every game by itself and reports crashes, dead ends and anything that does not fit an iPhone XR.

## Credits

- [wllama](https://github.com/ngxson/wllama) 4.1.0 runs the AI in the browser (MIT, see `vendor/wllama/LICENCE`).
- [LFM2.5-350M](https://huggingface.co/LiquidAI/LFM2.5-350M-GGUF) by Liquid AI is the model. It is downloaded from Hugging Face, not stored here, and has its own licence.
