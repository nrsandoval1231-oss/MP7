import { dirname, isAbsolute, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { existsSync, realpathSync } from 'node:fs';

export function resolveQualityEnvironment(env) {
  const privateEvidence = env.MP7_PRIVATE_EVIDENCE_DIR;
  const baseURL = env.MP7_BASE_URL ?? 'http://127.0.0.1:4321';
  const useExternalBase = Boolean(env.MP7_BASE_URL);
  const privateMode = Boolean(env.MP7_PRIVATE_CONTENT_DIR || env.MP7_BASE_URL || privateEvidence);

  if (useExternalBase && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/.test(baseURL)) {
    throw new Error('MP7_BASE_URL must use an http loopback address.');
  }

  if (privateMode) {
    if (env.CI) throw new Error('Private-content runs are disabled in CI.');
    if (!privateEvidence || !isAbsolute(privateEvidence)) {
      throw new Error('Private-content runs require an absolute MP7_PRIVATE_EVIDENCE_DIR.');
    }

    let evidencePath = resolve(privateEvidence);
    while (!existsSync(evidencePath)) {
      const parent = dirname(evidencePath);
      if (parent === evidencePath) throw new Error('MP7_PRIVATE_EVIDENCE_DIR must resolve to a writable external directory.');
      evidencePath = parent;
    }
    evidencePath = realpathSync(evidencePath);
    try {
      execFileSync('git', ['-C', evidencePath, 'rev-parse', '--show-toplevel'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe']
      });
      throw new Error('MP7_PRIVATE_EVIDENCE_DIR must be outside the Git repository.');
    } catch (error) {
      if (error.message.includes('MP7_PRIVATE_EVIDENCE_DIR')) throw error;
      if (!String(error.stderr ?? '').includes('not a git repository')) {
        throw new Error('Cannot verify MP7_PRIVATE_EVIDENCE_DIR is outside every Git repository.');
      }
    }
  }

  return { privateEvidence, baseURL, useExternalBase, privateMode };
}
