// Tiny static server for local testing. Mirrors GitHub Pages: no special headers
// unless --isolate is passed. Extra folders can be mounted with --mount /url=/abs/path
import http from 'node:http';
import { createReadStream, promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const port = Number(opt('port', 8417));
const root = path.resolve(opt('root', path.join(path.dirname(fileURLToPath(import.meta.url)), '..')));
const isolate = args.includes('--isolate');
const mounts = args
  .flatMap((a, i) => (a === '--mount' ? [args[i + 1]] : []))
  .map((m) => m.split('='))
  .map(([url, dir]) => ({ url: url.replace(/\/$/, ''), dir: path.resolve(dir) }));

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.wasm': 'application/wasm', '.gguf': 'application/octet-stream', '.mp4': 'video/mp4',
};

function resolve(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  const mount = mounts.find((m) => clean === m.url || clean.startsWith(m.url + '/'));
  const base = mount ? mount.dir : root;
  const rel = mount ? clean.slice(mount.url.length) : clean;
  const full = path.resolve(base, '.' + (rel || '/'));
  return full === base || full.startsWith(base + path.sep) ? full : null;
}

http.createServer(async (req, res) => {
  try {
    let file = resolve(req.url);
    if (!file) throw Object.assign(new Error('outside root'), { code: 'ENOENT' });
    let stat = await fs.stat(file);
    if (stat.isDirectory()) { file = path.join(file, 'index.html'); stat = await fs.stat(file); }
    const headers = {
      'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'Accept-Ranges': 'bytes',
      ETag: `"${stat.size}-${Math.round(stat.mtimeMs)}"`,
    };
    if (isolate) Object.assign(headers, { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp' });
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    if (range) {
      const start = Number(range[1]);
      const end = range[2] ? Math.min(Number(range[2]), stat.size - 1) : stat.size - 1;
      res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${stat.size}`, 'Content-Length': end - start + 1 });
      if (req.method === 'HEAD') return res.end();
      return createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, { ...headers, 'Content-Length': stat.size });
    if (req.method === 'HEAD') return res.end();
    createReadStream(file).pipe(res);
  } catch (err) {
    res.writeHead(err.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain' });
    res.end(err.code === 'ENOENT' ? 'Not found' : String(err));
  }
}).listen(port, () => console.log(`Serving ${root} at http://localhost:${port}`));
