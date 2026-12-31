import { existsSync, readFileSync, statSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(import.meta.dirname, '..');
const SRC_ROOT = resolve(ROOT, 'src');
const GM_MOCK_URL = pathToFileURL(resolve(import.meta.dirname, 'gm-mock.mjs')).href;

const pkg = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8'));
globalThis.__APP_VERSION__ = pkg.version;

function resolveCandidate(base) {
  const candidates = [base, `${base}.ts`, resolve(base, 'index.ts')];

  for (const candidate of candidates) {
    if (existsSync(candidate) && statSync(candidate).isFile()) {
      return pathToFileURL(candidate).href;
    }
  }

  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === '$') {
      return nextResolve(GM_MOCK_URL, context);
    }

    if (specifier.startsWith('@/')) {
      const hit = resolveCandidate(resolve(SRC_ROOT, specifier.slice(2)));
      if (hit) return nextResolve(hit, context);
    }

    if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      context.parentURL?.startsWith('file:')
    ) {
      const parentDir = dirname(fileURLToPath(context.parentURL));
      const hit = resolveCandidate(resolve(parentDir, specifier));
      if (hit) return nextResolve(hit, context);
    }

    return nextResolve(specifier, context);
  },
});
