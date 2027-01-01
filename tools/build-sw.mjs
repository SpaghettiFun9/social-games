// Writes sw.js, the part that makes the app work with no internet.
// Run `npm run build` after changing any file, or phones will keep the old version.
import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

export async function appFiles() {
  const out = ['index.html', 'manifest.webmanifest', 'vendor/wllama/index.js'];
  const walk = async (dir) => {
    for (const e of (await fs.readdir(path.join(root, dir), { withFileTypes: true })).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      if (e.name.startsWith('.')) continue;
      if (e.isDirectory()) await walk(`${dir}/${e.name}`);
      else out.push(`${dir}/${e.name}`);
    }
  };
  for (const dir of ['css', 'icons', 'js']) await walk(dir);
  return out;
}

export async function build() {
  const files = await appFiles();
  const hash = createHash('sha256');
  for (const f of files) hash.update(f).update(await fs.readFile(path.join(root, f)));
  const vendor = createHash('sha256');
  for (const f of ['vendor/wllama/wllama.wasm', 'vendor/words.bloom']) vendor.update(await fs.readFile(path.join(root, f)));
  const version = hash.digest('hex').slice(0, 10);
  return `// Made by tools/build-sw.mjs. Do not edit by hand.
const APP = 'ringleader-app-${version}';
const AI = 'ringleader-ai-${vendor.digest('hex').slice(0, 10)}';
const FILES = ${JSON.stringify(['./', ...files], null, 1)};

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
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const text = await build();
  await fs.writeFile(path.join(root, 'sw.js'), text);
  console.log(`sw.js written: ${text.match(/ringleader-app-\w+/)[0]}, ${JSON.parse(text.match(/FILES = (\[[\s\S]*?\]);/)[1]).length} files`);
}
