import assert from 'node:assert/strict';
import { verifyCached } from '../js/offline.js';
globalThis.location = new URL('https://example.test/app/');
const entries = new Set(['https://example.test/app/a']);
globalThis.caches = { match: async u => entries.has(String(u)) ? new Response('ok') : undefined };
assert.equal(await verifyCached(['a']), true);
assert.equal(await verifyCached(['a', 'b']), false);
console.log('離線快取: 2 項通過');
