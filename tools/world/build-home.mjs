// Builds the data the home page and time map (web/home) load, from the site universe in data/world/sites.csv.gz.
//   node tools/world/build-home.mjs [outDir=web/home/data]
// Writes:
//   sites.json    sites with a founding year: [lon, lat, year, approx(0|1), kind, name, cc, sitelinks]
//   undated.json  sites without one, column-wise: { lon:[], lat:[] (both x1000), kind:[], name:[], cc:[], links:[] }
//   land-110m.json, countries-110m.json  copied from world-atlas (Natural Earth, public domain)
//   plans.json    the plan of each hand-rebuilt fort as its model holds it (tools/world/plan-plate.mjs), for the plates
//   survey.json   the state of the survey, counted from the ledger, the research passes, the plans and the run notes
// The relief grids (dem10.png, dem30.png) are committed in web/home; see web/home/README.md.
// Kinds: 0 castle, 1 fort, 2 fortification, 3 ruin. Rows from OpenStreetMap stay ODbL: keep the attribution on the page.
import { createReadStream, mkdirSync, writeFileSync, copyFileSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { createGunzip } from 'node:zlib';
import { createInterface } from 'node:readline';
import { createRequire } from 'node:module';
import path from 'node:path';
import { planPlate } from './plan-plate.mjs';

const out = process.argv[2] || 'web/home/data';
mkdirSync(out, { recursive: true });
const KIND = { castle: 0, fort: 1, fortification: 2, ruin: 3 };

function parseCsvLine(line) {
  const f = []; let cur = '', q = false;
  for (let i = 0; i < line.length; i++) { const ch = line[i];
    if (q) { if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true; else if (ch === ',') { f.push(cur); cur = ''; } else cur += ch; }
  f.push(cur); return f;
}
// Wikidata inception strings as the world build writes them: "1650", "-0700", "C13", "~1730", "1730s", "early C16", "before 1200"...
export function parseYear(raw) {
  let s = (raw || '').trim(); if (!s) return null; s = s.split(';')[0].trim();
  let approx = /^(~|c\.|ca\.|circa)/i.test(s) || /^(before|after|early|late|mid|end|begin)/i.test(s);
  const cen = /C(\d{1,2})\b/i.exec(s);
  const yr = /(^|[^\d])(-?\d{3,4})(s?)/.exec(s);
  if (yr && !(cen && cen.index < yr.index)) { const y = parseInt(yr[2], 10); if (yr[3]) approx = true; return { year: y, approx: approx || /\.\.|\//.test(s) }; }
  if (cen) { const c = parseInt(cen[1], 10), base = (c - 1) * 100; let off = 50;
    if (/early|begin/i.test(s)) off = 15; else if (/late|end/i.test(s)) off = 85; return { year: base + off, approx: true }; }
  return null;
}

const rl = createInterface({ input: createReadStream('data/world/sites.csv.gz').pipe(createGunzip()) });
let head = null; const dated = [], und = { lon: [], lat: [], kind: [], name: [], cc: [], links: [] };
for await (const line of rl) {
  const f = parseCsvLine(line); if (!head) { head = Object.fromEntries(f.map((k, i) => [k, i])); continue; }
  const lon = +f[head.lon], lat = +f[head.lat], kind = KIND[f[head.kind]] ?? 2; if (!isFinite(lon) || !isFinite(lat)) continue;
  const name = f[head.name] || f[head.native] || '', cc = f[head.cc] || '', links = +f[head.sitelinks] || 0;
  const y = parseYear(f[head.inception]);
  if (y && y.year >= -3000 && y.year <= 2026) dated.push([+lon.toFixed(4), +lat.toFixed(4), y.year, y.approx ? 1 : 0, kind, name, cc, links]);
  else { und.lon.push(Math.round(lon * 1000)); und.lat.push(Math.round(lat * 1000)); und.kind.push(kind); und.name.push(name); und.cc.push(cc); und.links.push(links); }
}
writeFileSync(path.join(out, 'sites.json'), JSON.stringify(dated));
writeFileSync(path.join(out, 'undated.json'), JSON.stringify(und));
const require = createRequire(import.meta.url), atlas = path.dirname(require.resolve('world-atlas/package.json'));
for (const f of ['land-110m.json', 'countries-110m.json']) copyFileSync(path.join(atlas, f), path.join(out, f));
console.log(`dated ${dated.length}, undated ${und.lon.length} -> ${out}`);

// ---------- survey.json: what the programme actually holds, counted, never typed by hand ----------
// Evidence classes, from the ledger's tier_reached (docs/fort-fidelity/STANDARD.md):
//   plan      traced from a measured plan or survey drawing (T2 and plan-validated T1)
//   curated   researched by hand: sourced outline, dated eras, a research pass (other T1 rows)
//   outline   automatic model on a mapped outline, nothing checked by a person
//   terrain   position and terrain only, no outline mapped
//   none      catalogued, no model
function evidenceClass(tier) {
  if (/^T2|plan-validated/.test(tier)) return 'plan';
  if (tier === 'T1 (auto, outline)') return 'outline';
  if (tier === 'T1 (location-only)') return 'terrain';
  if (tier) return 'curated';
  return 'none';
}
const ledgerPath = 'docs/fort-fidelity/ledger.csv';
if (existsSync(ledgerPath)) {
  const lines = readFileSync(ledgerPath, 'utf8').split('\n'); const lh = Object.fromEntries(parseCsvLine(lines[0]).map((k, i) => [k, i]));
  const blank = () => ({ plan: 0, curated: 0, outline: 0, terrain: 0, none: 0 });
  const world = blank(), byCountry = {}, wanted = []; let total = 0, excluded = 0, authored = 0;
  const gk = Object.keys(lh).find((k) => k.startsWith('genericness'));
  for (let i = 1; i < lines.length; i++) { if (!lines[i]) continue; const f = parseCsvLine(lines[i]);
    if (f[lh.status] === 'excluded') { excluded++; continue; }
    const c = evidenceClass(f[lh.tier_reached] || ''); total++; world[c]++;
    // hand-built: marked authored in the ledger AND with a hand-curated trace in src/levels (a ledger mark alone is not a model)
    if (gk && f[lh[gk]] === '1' && existsSync(new URL(`../../src/levels/${f[lh.site_id]}.trace.js`, import.meta.url))) authored++;
    (byCountry[f[lh.country]] ||= blank())[c]++;
    // "T2 needs: ..." in a hand-written note is a named gap: the record that would move this site up a tier
    const note = f[lh.notes_or_branch] || '', m = /T2 needs:?\s*([^.]{12,170}?)(?:\.\s+docs\/|\.\s*$|\.\s|$)/.exec(note);
    if (m && (c === 'curated' || c === 'plan') && !/regex|none researched/.test(m[1])) wanted.push({ id: f[lh.site_id], name: f[lh.name], country: f[lh.country], need: m[1].trim() });
  }
  const countries = Object.entries(byCountry).map(([name, v]) => ({ name, total: Object.values(v).reduce((a, b) => a + b, 0), ...v })).sort((a, b) => b.total - a.total);
  const dir = 'docs/fort-fidelity';
  const log = readdirSync(dir).filter((f) => /^run-\d{4}-\d\d-\d\d.*\.md$/.test(f)).sort().reverse().slice(0, 8).map((f) => {
    const txt = readFileSync(path.join(dir, f), 'utf8'), h = /^#\s*(.+)$/m.exec(txt), date = /^run-(\d{4}-\d\d-\d\d)/.exec(f)[1];
    const title = (h ? h[1] : f).replace(/^Daily run \d{4}-\d\d-\d\d\s*/, '').replace(/^\((.+?)\):\s*/, '').trim();
    const sect = (name) => { const s = new RegExp('^##\\s*' + name + '[^\\n]*\\n([\\s\\S]*?)(?=\\n## |$)', 'm').exec(txt); return s ? s[1].trim().split('\n')[0] : ''; };
    const built = sect('Built').split(/,\s*/).filter((x) => /^[a-z0-9-]+/.test(x)).length;
    return { date, file: f, title, built, notDone: sect('Not done').slice(0, 400) };
  });
  const passes = existsSync('docs/research') ? readdirSync('docs/research').filter((f) => /-pass\.md$/.test(f)).length : 0;
  const plans = existsSync('data/plans') ? readdirSync('data/plans', { withFileTypes: true }).filter((d) => d.isDirectory()).length : 0;
  const survey = { asOf: log[0]?.date || null, mapped: dated.length + und.lon.length, ledger: total, excluded, authored, world, countries: countries.slice(0, 40), india: byCountry.India || blank(), passes, plans, wanted: wanted.slice(0, 60), log };
  writeFileSync(path.join(out, 'survey.json'), JSON.stringify(survey));
  console.log(`survey: ledger ${total}, plan ${world.plan}, curated ${world.curated}, outline ${world.outline}, terrain ${world.terrain}, none ${world.none}; ${passes} passes, ${plans} plan sets, ${wanted.length} named gaps, ${log.length} run notes`);
}

// ---------- plans.json: the hand-rebuilt forts, each drawn from its own trace ----------
const PLATES = ['murud-janjira', 'sindhudurg', 'daulatabad', 'golconda', 'gingee', 'gwalior', 'chittorgarh', 'kumbhalgarh', 'mehrangarh', 'jaisalmer', 'agra-fort', 'allahabad-fort'];
const plans = {}; for (const id of PLATES) { const f = `data/traces/${id}.trace.json`; if (!existsSync(f)) continue; const T = JSON.parse(readFileSync(f, 'utf8')); const p = planPlate(T); if (p) { p.tier = T.tier || ''; plans[id] = p; } }
writeFileSync(path.join(out, 'plans.json'), JSON.stringify(plans));
console.log(`plans: ${Object.keys(plans).length} of ${PLATES.length} (${(JSON.stringify(plans).length / 1024).toFixed(0)} kB)`);
