import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mapJson = fs.readFileSync(path.join(root, 'data/india_map.json'), 'utf8');
const mapMeta = JSON.parse(mapJson);
const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');

// Bundle minimal Three.js locally as an inline IIFE exposing window.THREE (100% offline file://!)
const threeBuild = esbuild.buildSync({
  entryPoints: [path.join(root, 'src/ui/three_entry.js')],
  bundle: true,
  minify: true,
  format: 'iife',
  globalName: 'THREE',
  target: ['es2020'],
  write: false,
});
const threeJs = threeBuild.outputFiles[0].text;

const files = [
  'src/engine/constants.js',
  'src/ui/audio.js',
  'src/engine/state.js',
  'src/engine/battle.js',
  'src/engine/simulation.js',
  'src/ui/renderer.js',
  'src/ui/battle_view.js',
  'src/ui/app.js',
];

function stripModuleSyntax(code) {
  // Remove import statements and bare re-export blocks
  let out = code.replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];\s*$/gm, '');
  out = out.replace(/^\s*export\s*\{[\s\S]*?\};\s*$/gm, '');
  // Convert named exports to plain declarations
  out = out.replace(/^\s*export\s+(?=(const|let|var|function|class)\b)/gm, '');
  return out;
}

const jsChunks = files.map(f => {
  const raw = fs.readFileSync(path.join(root, f), 'utf8');
  return `/* === ${f} === */\n` + stripModuleSyntax(raw);
});

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"/>
<title>Mandala 1100 — Sovereign Edition (1100 CE Grand Strategy · WebGL2)</title>
<meta name="description" content="Turn-based medieval 4X grand strategy game set in 1100-1200 CE across ${mapMeta.provinces.length.toLocaleString()} provinces and ${mapMeta.kingdoms.length} historical &amp; mythic polities rendered on a Three.js WebGL2 GPU shader map."/>
<style>
${css}
</style>
</head>
<body>
<div id="app"></div>
<script>
${threeJs}
</script>
<script>
(() => {
const INDIA_MAP_DATA = ${mapJson};
${jsChunks.join('\n\n')}
window.addEventListener('DOMContentLoaded', () => bootMandalaGame(INDIA_MAP_DATA));
if (document.readyState !== 'loading') bootMandalaGame(INDIA_MAP_DATA);
})();
</script>
</body>
</html>
`;

const outDir = path.join(root, 'dist');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'mandala_1100.html');
const indexFile = path.join(outDir, 'index.html');
fs.writeFileSync(outFile, html);
fs.writeFileSync(indexFile, html);
console.log(`Bundled ${outFile} + index.html (${(html.length / 1024).toFixed(1)} KB, Three.js ${(threeJs.length / 1024).toFixed(1)} KB, ${mapMeta.provinces.length} provinces, ${mapMeta.kingdoms.length} kingdoms)`);
