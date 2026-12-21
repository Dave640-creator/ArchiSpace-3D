// Builds dist/index.html: one file with three.js inlined, opens by double-click (file://), works offline.
// Usage (from project root):  npx esbuild@0.21 --version  &&  node tools/build-standalone.mjs
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from 'fs';
import { execFileSync } from 'child_process';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
const root = resolve(new URL('..', import.meta.url).pathname);
let html = readFileSync(join(root, 'index.html'), 'utf8');
const m = html.match(/<script type="module">([\s\S]*?)<\/script>/);
if (!m) throw new Error('module script not found');
const tmp = mkdtempSync(join(tmpdir(), 'p3d-'));
writeFileSync(join(tmp, 'app.js'), m[1]);
const esb = process.env.ESBUILD || 'esbuild';
const out = execFileSync(esb, [join(tmp, 'app.js'), '--bundle', '--format=iife', '--minify', '--target=es2020',
  `--alias:three=${root}/vendor/three/build/three.module.js`, `--alias:three/addons=${root}/vendor/three/examples/jsm`], { maxBuffer: 1e8 }).toString();
html = html.replace(/<script type="importmap">[\s\S]*?<\/script>\n?/, '')
  .replace(m[0], () => '<script>' + out.replace(/<\/script/gi, '<\\/script') + '</script>');
mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist/index.html'), html);
console.log('dist/index.html', (html.length / 1024).toFixed(0) + ' KB');
