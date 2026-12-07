import { defineConfig } from 'astro/config';
import fs from 'node:fs';
import path from 'node:path';

const privateDir = process.env.MP7_PRIVATE_CONTENT_DIR;
if (process.env.CI && privateDir) throw new Error('Private content builds are disabled in CI.');
const repo = path.resolve(process.cwd());
let overlay;
if (privateDir) {
  if (!path.isAbsolute(privateDir)) throw new Error('MP7_PRIVATE_CONTENT_DIR must be an absolute path.');
  overlay = fs.realpathSync(path.resolve(privateDir));
  const realRepo = fs.realpathSync(repo);
  if (overlay === realRepo || overlay.startsWith(`${realRepo}${path.sep}`)) throw new Error('Private content must live outside the Git worktree.');
  let ancestor = overlay;
  while (true) {
    if (fs.existsSync(path.join(ancestor, '.git'))) throw new Error('Private content must live outside all Git worktrees.');
    const parent = path.dirname(ancestor);
    if (parent === ancestor) break;
    ancestor = parent;
  }
  const configPath = path.join(overlay, 'content.json');
  const assetsPath = path.join(overlay, 'assets');
  if (!fs.statSync(configPath).isFile() || !fs.statSync(assetsPath).isDirectory()) throw new Error('Private content requires content.json and assets/.');
  const realAssets = fs.realpathSync(assetsPath);
  if (!realAssets.startsWith(`${overlay}${path.sep}`)) throw new Error('Private assets must stay inside the private content directory.');
  const outputPath = path.join(overlay, 'build');
  if (fs.existsSync(outputPath)) {
    if (fs.lstatSync(outputPath).isSymbolicLink() || !fs.statSync(outputPath).isDirectory()) throw new Error('Private output directory must be a real directory.');
    const realOutput = fs.realpathSync(outputPath);
    if (!realOutput.startsWith(`${overlay}${path.sep}`) || realOutput === realAssets) throw new Error('Private output directory must stay separate from assets.');
  }
}

export default defineConfig({
  output: 'static',
  ...(overlay ? { outDir: path.join(overlay, 'build'), publicDir: path.join(overlay, 'assets') } : {}),
});
