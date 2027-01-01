// Packs the system dictionary (Webster's 2nd, public domain) into a small Bloom filter.
// The app uses it to spot words the AI made up. Usage: node tools/build-bloom.mjs [wordlist]
import { readFileSync, writeFileSync } from 'node:fs';
import { bloomBits, BLOOM_HASHES } from '../js/lib/bloom.js';

const words = [...new Set(readFileSync(process.argv[2] || '/usr/share/dict/words', 'utf8').split('\n').map((w) => w.trim().toLowerCase()).filter((w) => w.length > 1 && /^[a-z]+$/.test(w)))];
const size = Math.ceil((words.length * 10) / 8);
const data = new Uint8Array(size);
for (const w of words) for (const bit of bloomBits(w, size * 8, BLOOM_HASHES)) data[bit >> 3] |= 1 << (bit & 7);
writeFileSync(new URL('../vendor/words.bloom', import.meta.url), data);
console.log(`${words.length} words in ${(size / 1024).toFixed(0)} KB`);
