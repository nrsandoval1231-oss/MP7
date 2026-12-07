import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { resolveQualityEnvironment } from '../quality/environment.mjs';

test('placeholder is marked development-only and noindex', () => {
  const page = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
  assert.match(page, /DEVELOPMENT ONLY/);
  assert.match(page, /noindex,nofollow/);
  assert.doesNotMatch(page, /<form\b/);
});

const root = fileURLToPath(new URL('..', import.meta.url));
const privateModes = [
  { MP7_PRIVATE_CONTENT_DIR: 'private-source' },
  { MP7_BASE_URL: 'http://127.0.0.1:4321' },
  { MP7_PRIVATE_EVIDENCE_DIR: join(tmpdir(), 'evidence-only') }
];
test('every external/private setting requires an absolute external evidence directory', () => {
  for (const mode of privateModes.slice(0, 2)) {
    assert.throws(() => resolveQualityEnvironment(mode, root), /absolute MP7_PRIVATE_EVIDENCE_DIR/);
  }
  assert.throws(() => resolveQualityEnvironment({ MP7_PRIVATE_EVIDENCE_DIR: 'relative-evidence' }, root), /absolute MP7_PRIVATE_EVIDENCE_DIR/);
});

test('private-safe modes reject evidence inside the repository', () => {
  for (const mode of privateModes) {
    assert.throws(() => resolveQualityEnvironment({
      ...mode,
      MP7_PRIVATE_EVIDENCE_DIR: join(root, 'private-evidence')
    }, root), /outside the Git repository/);
  }
});

test('private-content run rejects evidence inside a different Git repository', () => {
  const otherRepo = mkdtempSync(join(tmpdir(), 'mp7-other-repo-'));
  try {
    execFileSync('git', ['init', otherRepo], { stdio: 'ignore' });
    assert.throws(() => resolveQualityEnvironment({
      MP7_PRIVATE_CONTENT_DIR: 'private-source',
      MP7_PRIVATE_EVIDENCE_DIR: join(otherRepo, 'evidence')
    }, root), /outside the Git repository/);
  } finally {
    rmSync(otherRepo, { recursive: true, force: true });
  }
});

test('private-content run is rejected in CI', () => {
  const evidence = join(tmpdir(), 'mp7-evidence');
  for (const mode of privateModes) {
    assert.throws(() => resolveQualityEnvironment({ ...mode, CI: 'true', MP7_PRIVATE_EVIDENCE_DIR: evidence }, root), /disabled in CI/);
  }
});

test('private-content environment enables external evidence paths', () => {
  const evidence = mkdtempSync(join(tmpdir(), 'mp7-evidence-'));
  try {
    assert.deepEqual(resolveQualityEnvironment({
      MP7_PRIVATE_CONTENT_DIR: 'private-source',
      MP7_PRIVATE_EVIDENCE_DIR: evidence
    }, root), {
      privateEvidence: evidence,
      baseURL: 'http://127.0.0.1:4321',
      useExternalBase: false,
      privateMode: true
    });
  } finally {
    rmSync(evidence, { recursive: true, force: true });
  }
});

test('external preview with external evidence is private-safe without private content', () => {
  const evidence = mkdtempSync(join(tmpdir(), 'mp7-evidence-'));
  try {
    assert.deepEqual(resolveQualityEnvironment({
      MP7_BASE_URL: 'http://localhost:4321',
      MP7_PRIVATE_EVIDENCE_DIR: evidence
    }, root), {
      privateEvidence: evidence,
      baseURL: 'http://localhost:4321',
      useExternalBase: true,
      privateMode: true
    });
  } finally {
    rmSync(evidence, { recursive: true, force: true });
  }
});

test('external base URL is restricted to loopback', () => {
  assert.throws(() => resolveQualityEnvironment({ MP7_BASE_URL: 'https://example.invalid' }, root), /http loopback/);
});

test('default environment keeps the native local preview behavior', () => {
  assert.deepEqual(resolveQualityEnvironment({}, root), {
    privateEvidence: undefined,
    baseURL: 'http://127.0.0.1:4321',
    useExternalBase: false,
    privateMode: false
  });
});
