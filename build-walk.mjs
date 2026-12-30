// Builds a first-person walk into one self-contained HTML file: dist/walk-<fort>.html
//   node build-walk.mjs [--fort murud-janjira|sindhudurg|gwalior] [--min] [--assets <base>] [--out <file>]
//   --assets: where materials/ is, relative to the page ('.' by default; the site build passes '..')
import * as esbuild from 'esbuild';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';

const min = process.argv.includes('--min');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const fort = arg('--fort', 'murud-janjira'), assets = arg('--assets', '.'), out = arg('--out', `dist/walk-${fort}.html`);
const MODULES = { 'murud-janjira': 'janjira.js', sindhudurg: 'sindhudurg.js', gwalior: 'gwalior.js' };
if (!MODULES[fort]) throw new Error(`unknown fort ${fort}; one of ${Object.keys(MODULES).join(', ')}`);
const modPath = resolve('src/walk', MODULES[fort]);
const { META } = await import(modPath);
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const r = await esbuild.build({
  entryPoints: ['src/walk/main.js'], bundle: true, format: 'iife', write: false, minify: min, alias: { 'walk-fort': modPath }, define: { __WALK_ASSETS__: JSON.stringify(assets) },
  target: ['es2020'], legalComments: 'eof', logLevel: 'warning',
});
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="claude:search" content="${esc(META.search)}">
<title>${esc(META.name)}, walk in first person · forts.world</title>
<style>
:root { --ink: #f4efe6; --dim: rgba(244,239,230,.72); --glass: rgba(16,18,20,.58); --line: rgba(255,255,255,.14); --amber: #f2a03d; --assumed: #e0709a; --green: #8fd0a4; }
* { box-sizing: border-box; }
html, body { margin: 0; height: 100%; overflow: hidden; background: #0d0f11; color: var(--ink);
  font: 15px/1.45 ui-sans-serif, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; -webkit-font-smoothing: antialiased; }
canvas#c { position: fixed; inset: 0; width: 100%; height: 100%; display: block; touch-action: none; outline: none; }
button { font: inherit; color: inherit; }
.glass { background: var(--glass); backdrop-filter: blur(14px) saturate(1.2); -webkit-backdrop-filter: blur(14px) saturate(1.2); border: 1px solid var(--line); }
#bar { position: fixed; top: max(12px, env(safe-area-inset-top)); right: max(12px, env(safe-area-inset-right)); display: flex; gap: 8px; z-index: 5; }
#bar button { border-radius: 999px; padding: 8px 14px; cursor: pointer; font-size: 14px; letter-spacing: .01em; }
#home { position: fixed; z-index: 6; top: max(12px, env(safe-area-inset-top)); left: max(12px, env(safe-area-inset-left)); border-radius: 999px; padding: 8px 14px; font-size: 14px; color: inherit; text-decoration: none; }
#bar button.on { background: rgba(242,160,61,.92); color: #1a1208; border-color: transparent; }
#title { position: fixed; top: calc(max(12px, env(safe-area-inset-top)) + 48px); left: max(14px, env(safe-area-inset-left)); z-index: 4; pointer-events: none; text-shadow: 0 1px 8px rgba(0,0,0,.55); }
#title b { display: block; font: 600 17px/1.2 ui-serif, Georgia, "Times New Roman", serif; letter-spacing: .01em; }
#title small { color: var(--dim); font-size: 12.5px; }
#look { position: fixed; left: 50%; bottom: max(22px, env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 4; border-radius: 14px; padding: 8px 14px; max-width: min(560px, 92vw); text-align: center; pointer-events: none; }
#look b { font-weight: 600; } #look i { font-style: normal; font-size: 11px; letter-spacing: .06em; text-transform: uppercase; margin-left: 8px; padding: 2px 7px; border-radius: 99px; vertical-align: 1px; }
#look i.a { background: rgba(224,112,154,.92); color: #1a0810; } #look i.d { background: rgba(143,208,164,.9); color: #0d1a12; }
#look span { display: none; color: var(--dim); font-size: 13px; margin-top: 4px; text-align: left; }
#look.full span { display: block; } #look:not(.full) i { display: none; }
#dot { position: fixed; left: 50%; top: 50%; width: 5px; height: 5px; margin: -2.5px 0 0 -2.5px; border-radius: 50%; background: rgba(255,255,255,.85); box-shadow: 0 0 0 1.5px rgba(0,0,0,.35); z-index: 3; pointer-events: none; }
#legend { position: fixed; top: calc(max(12px, env(safe-area-inset-top)) + 46px); right: max(12px, env(safe-area-inset-right)); z-index: 4; border-radius: 12px; padding: 9px 12px; font-size: 13px; max-width: 290px; }
#legend p { margin: 0 0 4px; } #legend p:last-child { margin: 0; color: var(--dim); }
.sw { display: inline-block; width: 11px; height: 11px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; }
#places { position: fixed; top: calc(max(12px, env(safe-area-inset-top)) + 46px); right: max(12px, env(safe-area-inset-right)); z-index: 6; border-radius: 14px; padding: 6px; width: min(300px, 86vw); max-height: 70vh; overflow: auto; }
#places h3 { margin: 6px 10px 4px; font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: var(--dim); font-weight: 600; }
#placelist button { display: block; width: 100%; text-align: left; padding: 10px 10px; border: 0; background: none; border-radius: 9px; cursor: pointer; }
#placelist button:hover, #placelist button:focus-visible { background: rgba(255,255,255,.1); outline: none; }
#placelist button::before { content: counter(p); counter-increment: p; display: inline-block; width: 22px; color: var(--dim); font-variant-numeric: tabular-nums; }
#placelist { counter-reset: p; }
#flash { position: fixed; left: 50%; top: 28%; transform: translate(-50%, 8px); z-index: 4; pointer-events: none; opacity: 0; transition: opacity .35s, transform .35s;
  font: 500 22px/1.2 ui-serif, Georgia, serif; text-shadow: 0 2px 14px rgba(0,0,0,.6); text-align: center; width: 90vw; }
#flash.on { opacity: 1; transform: translate(-50%, 0); }
#stick { position: fixed; z-index: 4; width: 116px; height: 116px; margin: -58px 0 0 -58px; border-radius: 50%; border: 1.5px solid rgba(255,255,255,.35); background: rgba(0,0,0,.12); pointer-events: none; }
#stick > div { position: absolute; left: 50%; top: 50%; width: 46px; height: 46px; margin: -23px 0 0 -23px; border-radius: 50%; background: rgba(255,255,255,.55); }
#run { display: none; position: fixed; right: max(18px, env(safe-area-inset-right)); bottom: calc(max(22px, env(safe-area-inset-bottom)) + 64px); z-index: 5; width: 62px; height: 62px; border-radius: 50%; font-size: 13px; font-weight: 600; }
#run.on { background: rgba(242,160,61,.92); color: #1a1208; }
body.touch #run { display: block; }
#flap { display: none; position: fixed; right: max(18px, env(safe-area-inset-right)); bottom: calc(max(22px, env(safe-area-inset-bottom)) + 64px); z-index: 5; width: 72px; height: 72px; border-radius: 50%; font-size: 13px; font-weight: 600; touch-action: none; }
#flap.on { background: rgba(242,160,61,.92); color: #1a1208; }
body.flying.touch #flap { display: block; } body.flying #run { display: none !important; }
#fly.on { background: rgba(242,160,61,.92); color: #1a1208; }
body.flying #dot { width: 9px; height: 9px; margin: -4.5px 0 0 -4.5px; background: none; border: 1.5px solid rgba(255,255,255,.8); }
#speed { position: fixed; left: max(14px, env(safe-area-inset-left)); bottom: calc(max(22px, env(safe-area-inset-bottom)) + 4px); z-index: 4; border-radius: 10px; padding: 5px 10px; font-size: 12.5px; font-variant-numeric: tabular-nums; pointer-events: none; }
body.touch #speed { left: 50%; transform: translateX(-50%); bottom: auto; top: calc(max(12px, env(safe-area-inset-top)) + 86px); }
#intro .two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
#intro .two button { margin-top: 6px; width: 100%; padding: 13px; border: 0; border-radius: 12px; font-weight: 600; font-size: 16px; cursor: pointer; }
#startfly { background: rgba(255,255,255,.14); color: inherit; border: 1px solid var(--line) !important; }
#startfly:disabled { opacity: .5; cursor: progress; }
#intro .opts { display: flex; gap: 18px; flex-wrap: wrap; font-size: 14px; margin: 0 0 12px; color: var(--dim); }
#intro .opts label { display: flex; gap: 7px; align-items: center; cursor: pointer; }
body.touch #intro .keys { display: none; } body:not(.touch) #intro .touchonly { display: none; }
#intro { position: fixed; inset: 0; z-index: 10; display: grid; place-items: safe center; padding: 20px; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; touch-action: pan-y; background: radial-gradient(ellipse at 50% 30%, rgba(10,12,14,.35), rgba(10,12,14,.82)); }
#intro .card { max-width: 560px; border-radius: 20px; padding: 26px 26px 22px; }
#intro h1 { margin: 0 0 4px; font: 600 30px/1.15 ui-serif, Georgia, "Times New Roman", serif; }
#intro .sub { color: var(--dim); margin: 0 0 14px; }
#intro p { margin: 0 0 12px; }
#intro ul { margin: 0 0 16px; padding: 0; list-style: none; display: grid; grid-template-columns: auto 1fr; gap: 5px 12px; font-size: 14px; }
#intro ul li { display: contents; } #intro .ks { display: flex; gap: 4px; } #intro ul > li > kbd { align-self: start; } #intro kbd { font: 600 12px ui-monospace, Menlo, monospace; background: rgba(255,255,255,.12); border: 1px solid var(--line); border-radius: 6px; padding: 2px 6px; white-space: nowrap; }
#intro .note { color: var(--dim); font-size: 13px; }
#intro .credit { color: rgba(244,239,230,.86); font-size: 12px; line-height: 1.5; margin: 10px 0 0; } #intro .credit a, #loading a { color: var(--ink); }
#start { margin-top: 6px; width: 100%; padding: 13px; border: 0; border-radius: 12px; background: #f2ede4; color: #17140f; font-weight: 600; font-size: 16px; cursor: pointer; }
#start:disabled { opacity: .5; cursor: progress; }
#loading { color: var(--dim); font-size: 13px; text-align: center; margin-top: 8px; }
[hidden] { display: none !important; }
@media (max-width: 640px) {
  #title { top: calc(max(12px, env(safe-area-inset-top)) + 48px); } #title b { font-size: 15px; } #title small { display: none; }
  #bar { gap: 6px; } #bar button { padding: 7px 11px; font-size: 13px; }
  #legend, #places { top: calc(max(12px, env(safe-area-inset-top)) + 42px); }
  #intro .card { padding: 20px 18px 18px; } #intro h1 { font-size: 25px; }
  #look { bottom: calc(max(14px, env(safe-area-inset-bottom)) + 4px); font-size: 14px; max-width: 64vw; }
}
</style>
</head>
<body>
<canvas id="c" tabindex="0" aria-label="First-person view of ${esc(META.name)}"></canvas>
<div id="title"><b>${esc(META.name)}</b><small>${esc(META.sub)}</small></div>
<a id="home" class="glass" href="/#walk" title="Back to forts.world">‹ forts.world</a>
<div id="bar">
  <button id="go" class="glass" title="Jump to a place (M)">Places</button>
  <button id="light" class="glass" title="Change the time of day (L)">Night</button>
  <button id="fly" class="glass" title="Fly as an eagle, or land and walk (F)">Fly</button>
  <button id="ev" class="glass" aria-pressed="false" title="Show what is mapped and what is assumed (V)">Evidence</button>
  <button id="help" class="glass" title="Help" aria-label="Help">?</button>
</div>
<div id="legend" class="glass" hidden>
  <p><span class="sw" style="background:var(--assumed)"></span>Rose: form assumed for the walk</p>
  <p><span class="sw" style="background:#cfc8bd"></span>Plain: ${esc(META.legendPlain || 'position from a plan or OpenStreetMap')}</p>
  <p>Look at anything to read what it rests on.</p>
</div>
<div id="places" class="glass" hidden><h3>Go to</h3><div id="placelist"></div></div>
<div id="look" class="glass" hidden><b></b><i></i><span></span></div>
<div id="dot"></div>
<div id="flash"></div>
<div id="stick" hidden><div></div></div>
<button id="run" class="glass" aria-label="Toggle running">Run</button>
<button id="flap" class="glass" aria-label="Hold to flap">Flap</button>
<div id="speed" class="glass" hidden></div>
<div id="intro">
  <div class="card glass">
    <h1>${esc(META.name)}</h1>
    <p class="sub">${esc(META.lede)}</p>
    <p>${esc(META.intro)}</p>
    <ul class="keys">
      <li><kbd>W A S D</kbd><span>Walk · hold <kbd>Shift</kbd> to run · <kbd>Space</kbd> to jump</span></li>
      <li><kbd>Mouse</kbd><span>Look around (click the view first; <kbd>Esc</kbd> frees the mouse)</span></li>
      <li><span class="ks"><kbd>M</kbd> <kbd>1–9</kbd></span><span>Places to jump to</span></li>
      <li><span class="ks"><kbd>V</kbd> <kbd>L</kbd></span><span>Evidence view · time of day</span></li>
      <li><kbd>F</kbd><span>Fly as an eagle: steer with the mouse or <kbd>A D</kbd>, climb and dive with <kbd>↑ ↓</kbd>, <kbd>W</kbd> or <kbd>Space</kbd> to flap, <kbd>S</kbd> to slow, <kbd>Shift</kbd> to dive; <kbd>F</kbd> again lands you</span></li>
    </ul>
    <ul class="touchonly">
      <li><kbd>Left thumb</kbd><span>Drag in the lower left to walk; push to the edge to run</span></li>
      <li><kbd>Right thumb</kbd><span>Drag anywhere else to look around</span></li>
      <li><kbd>Places</kbd><span>${esc(META.placesHint)}</span></li>
      <li><kbd>Fly</kbd><span>Be the eagle: drag to steer, use the left stick to turn, climb and dive, hold Flap to gain speed; Land puts you on your feet</span></li>
    </ul>
    <p class="note">${esc(META.note)}</p>
    <p class="credit">Contains map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> (ODbL). Stone textures: Poly Haven (CC0). Built with three.js and three-mesh-bvh (MIT). <a href="/NOTICE.txt" target="_blank" rel="noopener">Notices</a> · <a href="/">forts.world</a></p>
    <div class="opts"><label><input type="checkbox" id="calm"> Reduce motion</label><label><input type="checkbox" id="wind" checked> Wind sound when flying</label></div>
    <div class="two"><button id="start" disabled>Walk in</button><button id="startfly" disabled>Fly in as an eagle</button></div>
    <div id="loading" role="status">Building the fort…</div>
  </div>
</div>
<script>requestAnimationFrame(function(){setTimeout(function(){
${js}
},40)});</script>
</body>
</html>
`;
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html);
console.log(out, (html.length / 1024).toFixed(0), 'KB');
