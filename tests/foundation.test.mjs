import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('placeholder is marked development-only and noindex',()=>{const page=readFileSync(new URL('../src/pages/index.astro',import.meta.url),'utf8');assert.match(page,/DEVELOPMENT ONLY/);assert.match(page,/noindex,nofollow/);assert.doesNotMatch(page,/<form\b/);});
