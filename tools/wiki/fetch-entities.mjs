// Fetches the people, rulers, dynasties, events, structures and objects that Wikidata ties to the sites on the register.
//   node tools/wiki/fetch-entities.mjs <countries=IN> [redo]
//     countries: ISO2 codes, comma list, or "all". One file per country: data/wiki-entities/<CC>.json.gz
//     redo: any second argument fetches countries again even when their file exists.
// Needs the internet (GitHub Actions workflow fetch-entities, or a machine that reaches wikidata.org).
// Everything stored is Wikidata (CC0): ids, labels, descriptions, dates and statements. Nothing is written by hand and
// nothing is taken from Wikipedia; a page links to its article instead. Images are kept as a Commons file name only
// (a link target), never as pixels, because their licences differ.
//
// How a thing gets attached to a site (the statement is kept with the link, so a page can say why it is there):
//   on the site:   P112 founded by, P84 architect, P88 commissioned by, P127 owned by, P466 occupant, P138 named after,
//                  P793 significant event, P1344 participant in, P825 dedicated to
//   on the thing:  P276 location, P189 location of discovery, P361 part of, P119 place of burial, P20 place of death,
//                  P19 place of birth, P551 residence, P1071 location of creation
// Kinds: person (instance of human), event (dated, or given as a significant event), object (found there, or held in a
// collection), structure (a part of the site, or something standing in it), power (a dynasty, state or body that founded,
// owned or held it), work (a text or artwork made there), figure (a deity or legendary figure it is dedicated to or named
// after), other. Species and railway works recorded at the same place are dropped.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const root = path.resolve(new URL('../..', import.meta.url).pathname);
const OUT = path.join(root, 'data/wiki-entities');
const UA = 'forts.world-wiki-entities/1.0 (https://github.com/mbaliga/forts.world)';
const ccArg = (process.argv[2] || 'IN').trim().toUpperCase(), redo = !!process.argv[3];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function http(url, opts = {}, tries = 5) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { ...opts, headers: { 'user-agent': UA, ...(opts.headers || {}) }, signal: AbortSignal.timeout(120000) });
      if (r.ok) return r; last = `${r.status} ${url.slice(0, 80)}`;
      if (![429, 500, 502, 503, 504].includes(r.status)) break;
      const ra = +r.headers.get('retry-after'); if (ra) await sleep(Math.min(ra, 120) * 1000);
    } catch (e) { last = `${e.message} ${url.slice(0, 80)}`; }
    await sleep(8000 * (i + 1));
  }
  throw new Error(last);
}
async function sparql(q) {
  const r = await http('https://query.wikidata.org/sparql', { method: 'POST', headers: { accept: 'application/sparql-results+json', 'content-type': 'application/x-www-form-urlencoded' }, body: 'query=' + encodeURIComponent(q) });
  return (await r.json()).results.bindings;
}
const qid = (u) => u.split('/').pop();
const chunks = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };

function parseCsvLine(line) { const f = []; let cur = '', q = false;
  for (let i = 0; i < line.length; i++) { const ch = line[i];
    if (q) { if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true; else if (ch === ',') { f.push(cur); cur = ''; } else cur += ch; }
  f.push(cur); return f; }

// ---------- which sites: every register row with a Wikidata id, by country ----------
const world = zlib.gunzipSync(fs.readFileSync(path.join(root, 'data/world/sites.csv.gz'))).toString('utf8').split('\n');
const wh = Object.fromEntries(parseCsvLine(world[0]).map((k, i) => [k, i])); const byCC = new Map();
for (let i = 1; i < world.length; i++) { if (!world[i]) continue; const f = parseCsvLine(world[i]); const q = f[wh.qid], cc = f[wh.cc]; if (!/^Q\d+$/.test(q) || !cc) continue; if (!byCC.has(cc)) byCC.set(cc, new Set()); byCC.get(cc).add(q); }
// hand-named ledger rows carry their id in the notes ("wikidata:Q...") or not at all; the suffix "-q<digits>" covers the rest
const ledger = fs.readFileSync(path.join(root, 'docs/fort-fidelity/ledger.csv'), 'utf8').split('\n'); const lh = Object.fromEntries(parseCsvLine(ledger[0]).map((k, i) => [k, i]));
const NAME2CC = { India: 'IN', Pakistan: 'PK', Nepal: 'NP', Bangladesh: 'BD', 'Sri Lanka': 'LK', Bhutan: 'BT', Afghanistan: 'AF' };
for (let i = 1; i < ledger.length; i++) { if (!ledger[i]) continue; const f = parseCsvLine(ledger[i]); const cc = NAME2CC[f[lh.country]]; if (!cc) continue;
  const m = /-q(\d+)$/.exec(f[lh.site_id]) || /wikidata:Q(\d+)/.exec(f[lh.notes_or_branch] || ''); if (!m) continue; if (!byCC.has(cc)) byCC.set(cc, new Set()); byCC.get(cc).add('Q' + m[1]); }
const wanted = ccArg === 'ALL' ? [...byCC.keys()].sort() : ccArg.split(',').map((s) => s.trim()).filter(Boolean);

const ON_SITE = ['P112', 'P84', 'P88', 'P127', 'P466', 'P138', 'P793', 'P1344', 'P825'];
const ON_THING = ['P276', 'P189', 'P361', 'P119', 'P20', 'P19', 'P551', 'P1071'];
const KEEP = ['P31', 'P569', 'P570', 'P585', 'P580', 'P582', 'P571', 'P576', 'P53', 'P39', 'P97', 'P27', 'P22', 'P25', 'P40', 'P26', 'P1365', 'P1366', 'P361', 'P710', 'P1346', 'P195', 'P217', 'P186', 'P18', 'P625', 'P106', 'P140', 'P17', 'P36', 'P2348', 'P276'];
const DROP = new Set(['Q16521', 'Q1311958', 'Q55488', 'Q728937']); // taxa, railway tunnels, stations and lines that merely sit at the same place
const year = (v) => { const t = v?.time; if (!t) return null; const m = /^([+-])(\d+)-(\d\d)-(\d\d)/.exec(t); if (!m) return null; const y = (m[1] === '-' ? -1 : 1) * +m[2]; const p = v.precision; return p >= 11 ? `${y}-${m[3]}-${m[4]}` : p === 10 ? `${y}-${m[3]}` : p === 9 ? String(y) : p === 8 ? `${y}s` : p === 7 ? `C${Math.floor((y - 1) / 100) + 1}` : `~${y}`; };

async function entities(ids, full) { // wbgetentities: 50 ids a call
  const out = {};
  for (const c of chunks(ids, 50)) {
    const u = `https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&ids=${c.join('|')}&props=${full ? 'labels|descriptions|claims|sitelinks' : 'labels|descriptions'}&languages=en|hi|mr|ta|te|kn|ml|bn|gu|pa|ur|fa&sitefilter=enwiki`;
    const j = await (await http(u)).json();
    for (const [id, e] of Object.entries(j.entities || {})) { if (e.missing !== undefined) continue;
      const lab = e.labels || {}, o = { l: lab.en?.value || Object.values(lab)[0]?.value || id };
      const nat = ['hi', 'mr', 'ta', 'te', 'kn', 'ml', 'bn', 'gu', 'pa', 'ur', 'fa'].map((k) => lab[k]?.value).find((v) => v && v !== o.l); if (nat) o.n = nat;
      if (e.descriptions?.en) o.d = e.descriptions.en.value;
      if (full) { if (e.sitelinks?.enwiki) o.wp = e.sitelinks.enwiki.title; const C = {};
        for (const p of KEEP) { const st = (e.claims?.[p] || []).filter((s) => s.rank !== 'deprecated' && s.mainsnak?.snaktype === 'value'); if (!st.length) continue;
          C[p] = st.slice(0, 12).map((s) => { const v = s.mainsnak.datavalue.value; const q = s.qualifiers || {};
            const base = v?.id ? v.id : v?.time ? year(v) : typeof v === 'string' ? v : v?.latitude != null ? [+v.latitude.toFixed(5), +v.longitude.toFixed(5)] : null;
            const qs = {}; for (const [k, key] of [['P580', 's'], ['P582', 'e'], ['P585', 't']]) { const y = year(q[k]?.[0]?.datavalue?.value); if (y) qs[key] = y; }
            return Object.keys(qs).length ? [base, qs] : base; }).filter((x) => x != null); }
        o.c = C; }
      out[id] = o; }
    await sleep(120);
  }
  return out;
}

fs.mkdirSync(OUT, { recursive: true });
for (const cc of wanted) {
  const file = path.join(OUT, cc + '.json.gz'); if (!redo && fs.existsSync(file)) { console.log(cc, 'already fetched'); continue; }
  const sites = [...(byCC.get(cc) || [])]; if (!sites.length) { console.log(cc, 'no sites with a Wikidata id'); continue; }
  const links = []; // [site, property, thing, direction]
  for (const c of chunks(sites, 150)) {
    const V = c.map((q) => 'wd:' + q).join(' ');
    const a = await sparql(`SELECT ?site ?p ?o WHERE { VALUES ?site { ${V} } VALUES ?p { ${ON_SITE.map((p) => 'wdt:' + p).join(' ')} } ?site ?p ?o . FILTER(isIRI(?o)) }`);
    for (const b of a) links.push([qid(b.site.value), qid(b.p.value), qid(b.o.value), 0]);
    const r = await sparql(`SELECT ?site ?p ?s WHERE { VALUES ?site { ${V} } VALUES ?p { ${ON_THING.map((p) => 'wdt:' + p).join(' ')} } ?s ?p ?site . } LIMIT 20000`);
    for (const b of r) links.push([qid(b.site.value), qid(b.p.value), qid(b.s.value), 1]);
    await sleep(400);
  }
  const siteSet = new Set(sites), ids = [...new Set(links.map((l) => l[2]).filter((q) => /^Q\d+$/.test(q)))];
  const ent = await entities(ids, true);
  // classify
  const linkedBy = new Map(); for (const [, p, t] of links) { if (!linkedBy.has(t)) linkedBy.set(t, new Set()); linkedBy.get(t).add(p); }
  for (const [id, e] of Object.entries(ent)) { const C = e.c || {}, by = linkedBy.get(id) || new Set(), inst = (C.P31 || []).map((x) => (Array.isArray(x) ? x[0] : x));
    const any = (...ps) => ps.some((p) => by.has(p));
    e.k = inst.includes('Q5') ? 'person'
      : inst.some((x) => DROP.has(x)) ? 'drop'
      : siteSet.has(id) ? 'structure'
      : any('P793', 'P1344') || C.P585 || (C.P580 && any('P276')) ? 'event'
      : any('P189') || C.P195 || C.P217 ? 'object'
      : any('P112', 'P127', 'P466', 'P88', 'P84') ? 'power'
      : any('P361', 'P276') ? 'structure'
      : any('P1071') ? 'work'
      : any('P825', 'P138') ? 'figure' : 'other';
    if (siteSet.has(id)) e.site = 1; }
  // second hop: names for everything the kept statements point at (families, offices, wars, sides, collections, materials)
  const hop = new Set(); for (const e of Object.values(ent)) for (const [p, vs] of Object.entries(e.c || {})) for (const v of vs) { const x = Array.isArray(v) && typeof v[0] === 'string' ? v[0] : v; if (typeof x === 'string' && /^Q\d+$/.test(x) && !ent[x]) hop.add(x); }
  const lab = await entities([...hop], false);
  const count = {}; for (const e of Object.values(ent)) count[e.k] = (count[e.k] || 0) + 1;
  fs.writeFileSync(file, zlib.gzipSync(JSON.stringify({ fetched: new Date().toISOString(), cc, source: 'Wikidata (CC0)', sites: sites.length, links: links.filter((l) => ent[l[2]] && ent[l[2]].k !== 'drop'), ent: Object.fromEntries(Object.entries(ent).filter(([, e]) => e.k !== 'drop')), lab })));
  console.log(cc, `${sites.length} sites, ${links.length} links, ${ids.length} things`, JSON.stringify(count), `${(fs.statSync(file).size / 1e6).toFixed(2)} MB`);
}
