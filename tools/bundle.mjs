import fs from 'node:fs';
import path from 'node:path';

const root = '/home/antigravity/mandala-1100';
const mapJson = fs.readFileSync(path.join(root, 'data/india_map.json'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');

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
  // Remove import statements (single-line or multi-line)
  let out = code.replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];\s*$/gm, '');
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
<title>Mandala 1100 v1.7 — Full Europe, Middle East, Rus', Persia, India &amp; China (4X Strategy)</title>
<meta name="description" content="Turn-based medieval 4X grand strategy game set in 1100-1200 CE across 3,090 provinces spanning Full Europe (HRE, France, England, Scotland, Castile, Almoravids, Papal States, Venice, Sicily, Hungary, Poland, Denmark, Norway, Sweden), Byzantium, Crusades, Arabia, Egypt, Kievan Rus', Persia, India, Tibet, Burma, Song China, Liao, Xia, Dali, and Mongolia on a global Natural Earth projection. Zero setup — click and play."/>
<style>
${css}
</style>
</head>
<body>
<div id="app"></div>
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
const homeFile = '/home/antigravity/Mandala_1100_v1.7.html';
fs.writeFileSync(outFile, html);
fs.writeFileSync(indexFile, html);
fs.writeFileSync(homeFile, html);
console.log(`Bundled ${outFile} + index.html + ${homeFile} (${(html.length / 1024).toFixed(1)} KB)`);
