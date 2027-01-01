// Made by tools/build-sw.mjs. Do not edit by hand.
const APP = 'ringleader-app-abc583b61d';
const AI = 'ringleader-ai-9825d1a9bc';
const FILES = [
 "./",
 "index.html",
 "manifest.webmanifest",
 "vendor/wllama/index.js",
 "css/app.css",
 "icons/apple-touch-icon.png",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/icon-maskable-512.png",
 "icons/icon.svg",
 "icons/splash-xr.png",
 "js/data/ballpark.js",
 "js/data/bluff.js",
 "js/data/categories.js",
 "js/data/debate.js",
 "js/data/fakers.js",
 "js/data/forbidden.js",
 "js/data/hotseat.js",
 "js/data/likely.js",
 "js/data/locations.js",
 "js/data/meter.js",
 "js/data/missions.js",
 "js/data/never.js",
 "js/data/pairs.js",
 "js/data/partymix.js",
 "js/data/puzzles.js",
 "js/data/styles.js",
 "js/data/trivia/format.js",
 "js/data/trivia/index.js",
 "js/data/trivia/more.js",
 "js/data/trivia/questions.js",
 "js/data/trivia/tables.js",
 "js/data/truthdare.js",
 "js/data/words/dark.js",
 "js/data/words/everyday.js",
 "js/data/words/ideas.js",
 "js/data/words/index.js",
 "js/data/words/people.js",
 "js/data/words/places.js",
 "js/data/words/screen.js",
 "js/data/words/themes.js",
 "js/data/wyr.js",
 "js/games/ballpark.js",
 "js/games/bluff.js",
 "js/games/bomb.js",
 "js/games/charades.js",
 "js/games/debate.js",
 "js/games/dontsay.js",
 "js/games/duel.js",
 "js/games/fakers.js",
 "js/games/fishbowl.js",
 "js/games/forehead.js",
 "js/games/heist.js",
 "js/games/hotseat.js",
 "js/games/imposter.js",
 "js/games/index.js",
 "js/games/last.js",
 "js/games/letter.js",
 "js/games/likely.js",
 "js/games/meta.js",
 "js/games/meter.js",
 "js/games/missions.js",
 "js/games/never.js",
 "js/games/nightfall.js",
 "js/games/partymix.js",
 "js/games/scramble.js",
 "js/games/sketch.js",
 "js/games/three.js",
 "js/games/trivia.js",
 "js/games/truthdare.js",
 "js/games/undercover.js",
 "js/games/where.js",
 "js/games/wildcard.js",
 "js/games/wyr.js",
 "js/lib/ai.js",
 "js/lib/audio.js",
 "js/lib/bloom.js",
 "js/lib/deck.js",
 "js/lib/device.js",
 "js/lib/dom.js",
 "js/lib/icons.js",
 "js/lib/offline.js",
 "js/lib/pass.js",
 "js/lib/random.js",
 "js/lib/roster.js",
 "js/lib/secret.js",
 "js/lib/session.js",
 "js/lib/store.js",
 "js/lib/teams.js",
 "js/lib/turns.js",
 "js/lib/ui.js",
 "js/lib/words.js",
 "js/main.js",
 "js/pages/home.js",
 "js/pages/night.js",
 "js/pages/packs.js",
 "js/pages/roster.js",
 "js/pages/settings.js",
 "js/pages/setup.js",
 "js/pages/tools.js"
];

// Saves every file before taking over, so the phone never holds half a version.
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(APP).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('ringleader-') && k !== APP && k !== AI).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// The parts only the AI needs are big, so they are saved the first time they are used.
async function aiPart(request) {
  const cache = await caches.open(AI);
  const hit = await cache.match(request, { ignoreSearch: true });
  if (hit) return hit;
  const fresh = await fetch(request);
  if (fresh.status === 200) await cache.put(request, fresh.clone());
  return fresh;
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  const home = new URL('./', self.registration.scope);
  if (e.request.method !== 'GET' || url.origin !== home.origin || !url.pathname.startsWith(home.pathname)) return;
  const file = url.pathname.slice(home.pathname.length);
  const saved = file === '' || FILES.includes(file);
  if (!saved && file.startsWith('vendor/')) return e.respondWith(aiPart(e.request));
  if (!saved) return; // tests and tools go straight to the server
  e.respondWith(caches.open(APP).then((c) => c.match(new URL(file || './', home).href)).then((hit) => hit || fetch(e.request)));
});
