// Builds the data for the public wiki page (web/wiki/index.html) into web/wiki/data/.
// Usage: node tools/wiki/build-site.mjs [outDir]      (default web/wiki/data; WIKI_TRACE_CACHE=/path/cache.json reuses the trace digest)
// Sources (the same as tools/wiki/build-wiki.mjs): the ledger, data/world/sites.csv.gz, the model traces, the UNESCO extract,
// docs/research/*.md and the hand-built level files (era lists). Every fact is copied from one of them; nothing is added from memory.
// Output (kept far below the Pages limits of 20,000 files and 25 MiB per file; one file per country, never one per site):
//   meta.json          countries, dictionaries, shard list, featured sites, counts
//   idx-<n>.json       search entries, most notable first, each shard under 4 MB
//   c/<country>.json   the page records for every site of that country
//   e/<CC>.json        people, events, powers, objects and structures tied to that country's sites (data/wiki-entities, Wikidata CC0)
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import vm from 'node:vm';
import { pathToFileURL } from 'node:url';
import { planPlate } from '../world/plan-plate.mjs';
const root = path.resolve(new URL('../..', import.meta.url).pathname);
const OUT = path.resolve(process.argv[2] || path.join(root, 'web/wiki/data'));
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, 'c'), { recursive: true });
const parse = (t) => { const rows = []; let r = [], f = '', q = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === ',') { r.push(f); f = ''; } else if (c === '\n') { r.push(f); rows.push(r); r = []; f = ''; } else if (c !== '\r') f += c; } if (f || r.length) { r.push(f); rows.push(r); } const h = rows.shift(); return rows.filter((x) => x.length === h.length).map((x) => Object.fromEntries(h.map((k, i) => [k, x[i]]))); };
const slug = (s) => String(s).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'unknown';
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const ledger = parse(read('docs/fort-fidelity/ledger.csv')).filter((r) => r.status !== 'excluded');
const worldRows = parse(zlib.gunzipSync(fs.readFileSync(path.join(root, 'data/world/sites.csv.gz'))).toString('utf8'));
const worldByQ = new Map(), worldByProg = new Map();
for (const w of worldRows) { if (w.qid && (!worldByQ.has(w.qid) || w.notable === '1')) worldByQ.set(w.qid, w); if (w.programme_id) worldByProg.set(w.programme_id, w); }
const unesco = new Map(JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(root, 'data/sites-raw/unesco/in-region.json.gz'))).toString('utf8')).map((u) => [String(u.id), u.year]));
const tdir = path.join(root, 'data/traces');
const traceFiles = new Map(fs.readdirSync(tdir).filter((f) => f.endsWith('.trace.json')).map((f) => [f.replace('.trace.json', ''), f]));
const qOf = (r) => (r.notes_or_branch.match(/wikidata:(Q\d+)/) || r.notes_or_branch.match(/\b(Q\d+)\b/) || [])[1] || ((r.site_id.match(/-q(\d+)$/) || [])[1] && 'Q' + r.site_id.match(/-q(\d+)$/)[1]) || '';
const osmOf = (r) => (r.notes_or_branch.match(/osm (node|way|relation)\/(\d+)/) || []).slice(1, 3).join('/');

// ---------- trace digests (the slow part: ~80,000 files; cache with WIKI_TRACE_CACHE) ----------
const KINDS = ['outline', 'wall', 'building', 'road', 'waterway', 'water', 'zone', 'cliff', 'marker'];
const srcTable = [], srcIdx = new Map();
const srcOf = (s) => { let url = s.url || ''; if (/#map=|\d+\.\d{3,}|node\/|way\/|relation\//.test(url)) url = ''; const k = `${s.title}|${s.licence}|${url}`; if (!srcIdx.has(k)) { srcIdx.set(k, srcTable.length); srcTable.push([s.title || '', s.licence || '', url]); } return srcIdx.get(k); };
const TAGS = ['historic', 'castle_type', 'fortification_type', 'heritage', 'description', 'ruins', 'barrier', 'website'];
function digest(T) {
  const c = {}; for (const e of T.elements) c[e.kind] = (c[e.kind] || 0) + 1;
  const ev = T.evidence ? [T.evidence.documented, T.evidence.mapped, T.evidence.inferred, T.evidence.derived, T.evidence.documentedHeights ?? 0, T.evidence.inferredHeights ?? 0, T.evidence.unknownHeights ?? 0] : null;
  const ot = {}; for (const k of TAGS) if (T.site?.[k]) ot[k] = String(T.site[k]).slice(0, 300);
  const eras = (T.eras || []).filter((e) => !/^Mapped site/.test(e.label || '')).map((e) => ({ y: e.year, l: e.label, s: e.summary, b: e.basis, c: e.conjecture }));
  return { tier: T.tier, status: T.status, el: KINDS.map((k) => c[k] || 0), ev, src: (T.sources || []).map(srcOf), ot, eras, notes: (T.generated?.report?.notes || []).slice(0, 8) };
}
let cache = null; const cachePath = process.env.WIKI_TRACE_CACHE;
if (cachePath && fs.existsSync(cachePath)) { cache = JSON.parse(fs.readFileSync(cachePath, 'utf8')); srcTable.push(...cache.srcTable); cache.srcTable.forEach((s, i) => srcIdx.set(`${s[0]}|${s[1]}|${s[2]}`, i)); }
const digests = cache ? new Map(Object.entries(cache.d)) : new Map();
if (!cache) {
  let n = 0; const t0 = Date.now();
  for (const [id, f] of traceFiles) { try { digests.set(id, digest(JSON.parse(fs.readFileSync(path.join(tdir, f), 'utf8')))); } catch (e) { console.warn('bad trace', f, e.message); } if (++n % 10000 === 0) console.log(' traces', n, ((Date.now() - t0) / 1000 | 0) + 's'); }
  if (cachePath) fs.writeFileSync(cachePath, JSON.stringify({ srcTable, d: Object.fromEntries(digests) }));
}
// Where a fort has a hand-curated trace (src/levels/<id>.trace.js, what its walk and game scenes are built from),
// report that one, not the automatic trace in data/traces, so the page matches the model its buttons open.
{
  const { evidenceSummary } = await import('../trace/schema.mjs');
  const ldir = path.join(root, 'src/levels');
  for (const id of digests.keys()) {
    const f = path.join(ldir, id + '.trace.js'); if (!fs.existsSync(f)) continue;
    try {
      const { TRACE } = await import(pathToFileURL(f).href);
      const els = (TRACE.elements || []).filter((e) => e && e.ev && typeof e.src === 'string');   // count and classify the same elements
      const d = digest({ ...TRACE, elements: els, evidence: evidenceSummary({ elements: els }) });
      digests.set(id, { ...digests.get(id), tier: d.tier, status: d.status, el: d.el, ev: d.ev, hand: 1 });
    } catch (e) { console.warn('hand trace', id, e.message); }
  }
}

// ---------- research passes: documented, inferred, conflicts and gaps, with the pass's own citations ----------
const RES = path.join(root, 'docs/research'); const resFiles = fs.readdirSync(RES).filter((f) => f.endsWith('.md'));
const SECTION = [[/^documented/i, 'doc'], [/^inferred|^drawn as inferred/i, 'inf'], [/^conflict|^registration accuracy|^doubts/i, 'conf'], [/^(missing|needed|what t2|evidence still|not established|not found|not traced|not drawn|not done)/i, 'gap']];
function clip(s, n) { s = s.trim(); if (s.length <= n) return s; const cut = s.slice(0, n); return cut.slice(0, Math.max(cut.lastIndexOf('\n'), cut.lastIndexOf('. ') + 1, n * 0.6)).trim() + ' …'; }
const passCache = new Map();
function pass(f) {
  if (passCache.has(f)) return passCache.get(f);
  const txt = fs.readFileSync(path.join(RES, f), 'utf8'); const title = (txt.match(/^# (.+)$/m) || [])[1] || f;
  const parts = txt.split(/^## /m).slice(1); const secs = [];
  for (const p of parts) { const nl = p.indexOf('\n'); const h = p.slice(0, nl).trim(), body = p.slice(nl + 1); const k = SECTION.find(([re]) => re.test(h))?.[1]; if (!k || !body.trim()) continue; secs.push({ k, h, b: clip(body, k === 'gap' ? 700 : 2200) }); }
  const r = { f, t: title.replace(/:? ?research pass.*$/i, '').trim() || title, secs }; passCache.set(f, r); return r;
}
const researchFor = (r) => {
  const fs_ = new Set(resFiles.filter((f) => f.startsWith(r.site_id + '-') && /pass|review|mapped|reconcil|registration|geometry/.test(f)));
  for (const m of r.notes_or_branch.matchAll(/docs\/research\/([\w.-]+\.md)/g)) if (resFiles.includes(m[1])) fs_.add(m[1]);
  return [...fs_].sort().map(pass).filter((p) => p.secs.length);
};

// ---------- featured sites: the twelve rebuilt forts and the world top 20 ----------
// level = the id ten-forts.html opens (build-reconstructions.mjs); file = the level source whose eras we list
const REBUILT = [['murud-janjira', 'janjira-hand', 'janjira-hand'], ['sindhudurg', 'sindhudurg-hand', 'sindhudurg-hand'], ['daulatabad', 'daulatabad-hand', 'daulatabad-hand'], ['golconda', 'golconda', 'golconda'], ['gingee', 'gingee', 'gingee'], ['gwalior', 'gwalior-hand', 'gwalior-hand'], ['chittorgarh', 'chittorgarh-hand', 'chittorgarh-hand'], ['kumbhalgarh', 'kumbhalgarh', 'kumbhalgarh'], ['mehrangarh', 'mehrangarh', 'mehrangarh'], ['jaisalmer', 'jaisalmer-hand', 'jaisalmer-hand'], ['agra-fort', null, 'agra-fort'], ['allahabad-fort', null, null]];
const AGRA_ERAS = { 'agra-fort': [['1573', 'Akbar\'s fort'], ['1653', 'Shah Jahan\'s marble court'], ['1901', 'Colonial garrison'], ['Today', 'Protected monument']], 'allahabad-fort': [['1583', 'Akbar\'s fort'], ['Today', 'Present day']] }; // scene years as listed on the time map (web/home)
const top20 = [...read('docs/fort-fidelity/world-top20.md').matchAll(/^\| (\d+) \| `([^`]+)` \|/gm)].map((m) => [m[2], +m[1]]);
const featured = new Map(); REBUILT.forEach(([id, lvl, file], i) => featured.set(id, { group: 'rebuilt', order: i, level: lvl, file })); for (const [id, n] of top20) { if (featured.has(id)) featured.get(id).top20 = n; else featured.set(id, { group: 'top20', order: 100 + n, top20: n }); }
const catalogue = (await import(pathToFileURL(path.join(root, 'src/data/source-catalogue.js')).href)).default; const catById = new Map(catalogue.map((c) => [c.id, c]));
function levelEras(file) {
  const p = path.join(root, 'src/levels', file + '.js'); if (!file || !fs.existsSync(p)) return null; const t = fs.readFileSync(p, 'utf8'); const m = /\beras:\s*\[/.exec(t); if (!m) return null;
  let i = m.index + m[0].length - 1, d = 0, q = '', s = i; for (; i < t.length; i++) { const c = t[i]; if (q) { if (c === '\\') i++; else if (c === q) q = ''; } else if (c === '\'' || c === '"' || c === '`') q = c; else if (c === '[') d++; else if (c === ']' && --d === 0) { i++; break; } }
  try { const arr = vm.runInNewContext('(' + t.slice(s, i) + ')', {}, { timeout: 500 });
    return arr.map((e) => ({ y: e.year, l: e.label, s: e.summary, b: e.basis, c: e.conjecture, r: (e.sources || []).map((id) => catById.get(id)).filter(Boolean).map((c) => [c.title, c.creator, c.date, c.license, c.page_url]) })); } catch { return null; }
}

// ---------- assemble the records ----------
const dict = (a) => { const m = new Map(); return { i: (v) => { v = v || ''; if (!m.has(v)) m.set(v, m.size); return m.get(v); }, list: () => [...m.keys()] }; };
const kinds = dict(), tiers = dict(); tiers.i('');
const KIND_MAP = { ruins: 'ruin', citywalls: 'fortification', archaeological_site: 'fortification' };
const countries = new Map(); // name -> {slug, recs[], idx[]}
let n3d = 0, nHand = 0;
for (const r of ledger) {
  const cc = r.country || 'Unknown'; if (!countries.has(cc)) countries.set(cc, { name: cc, slug: slug(cc), recs: [] });
  const qid = qOf(r); const W = (qid && worldByQ.get(qid)) || worldByProg.get(r.site_id) || null; const D = digests.get(r.site_id) || null;
  const F = featured.get(r.site_id);
  const kind = W?.kind || KIND_MAP[D?.ot?.historic] || D?.ot?.historic || '';
  const tier = r.tier_reached || D?.tier || '';
  const rec = { i: r.site_id, n: r.name, la: +(+r.lat).toFixed(5), lo: +(+r.lon).toFixed(5), ad: (W?.admin || r.region || '').trim(), k: kinds.i(kind), t: tiers.i(tier), s: r.status };
  if (W?.native && W.native !== r.name) rec.nat = W.native;
  if (qid || W?.qid) rec.q = qid || W.qid; if (W?.id) rec.w = W.id; const osm = osmOf(r) || (W?.osm ? { w: 'way/', n: 'node/', r: 'relation/' }[W.osm[0]] + W.osm.slice(1) : ''); if (osm) rec.o = osm;
  const sl = +(W?.sitelinks || 0); if (sl) rec.sl = sl;
  if (W) { if (W.inception) rec.inc = W.inception; if (W.classes) rec.cls = W.classes.split('|').slice(0, 8); if (W.designations) rec.des = W.designations.split('|'); if (W.whc_id) { rec.whc = W.whc_id; if (unesco.has(W.whc_id)) rec.wy = unesco.get(W.whc_id); } }
  const note = r.notes_or_branch; if (note && !/^(world;|type=)/.test(note)) rec.nt = clip(note, 1400);
  if (D) { rec.m = 1; rec.el = D.el; if (D.ev) rec.ev = D.ev; rec.sr = D.src; if (Object.keys(D.ot).length) rec.ot = D.ot; rec.ms = D.status; n3d++; }
  const ra = researchFor(r); if (ra.length) rec.ra = ra;
  if (F) { rec.ft = F.group; if (F.top20) rec.top = F.top20; if (D?.notes?.length) rec.bn = D.notes; if (F.level) { rec.h3 = F.level; nHand++; }
    const eras = (F.file && levelEras(F.file)) || (AGRA_ERAS[r.site_id] ? AGRA_ERAS[r.site_id].map(([y, l]) => ({ y, l })) : null) || (D?.eras?.length ? D.eras : null); if (eras) rec.er = eras; }
  countries.get(cc).recs.push(rec);
}

// ---------- people, events, powers, objects, structures (data/wiki-entities/<CC>.json.gz, fetched by tools/wiki/fetch-entities.mjs) ----------
// A thing is on a site's page only through a Wikidata statement, and the statement is shown with it. Dynasties and wars that
// are named by a statement but were not fetched themselves get a stub (label and description) so their members can be listed.
const EDIR = path.join(root, 'data/wiki-entities'); const entMeta = [];
if (fs.existsSync(EDIR)) {
  fs.mkdirSync(path.join(OUT, 'e'), { recursive: true });
  const siteByQ = new Map(); for (const c of countries.values()) for (const x of c.recs) if (x.q) { if (!siteByQ.has(x.q)) siteByQ.set(x.q, []); siteByQ.get(x.q).push(x); }
  const v0 = (x) => (Array.isArray(x) && typeof x[1] === 'object' && !Array.isArray(x[1]) ? x[0] : x), qs = (C, p) => (C[p] || []).map(v0).filter((x) => typeof x === 'string' && /^Q\d+$/.test(x));
  const first = (C, p) => { const x = (C[p] || []).map(v0).find((y) => typeof y === 'string'); return x || ''; };
  for (const f of fs.readdirSync(EDIR).filter((x) => /^[A-Z]{2}\.json\.gz$/.test(x)).sort()) {
    const E = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(EDIR, f))).toString('utf8')); const cc = E.cc, ent = {}, lab = {};
    const need = new Set(); const ref = (a) => { a.forEach((q) => need.add(q)); return a; };
    // an event stays only if Wikidata classes it as a military or political event of the kind a fort's history is made of;
    // festivals, photo drives and present-day incidents recorded at the same address are left out
    const MIL = /battle|siege|war\b|warfare|conflict|campaign|capture|conquest|invasion|sack|massacre|rebellion|revolt|mutiny|uprising|treaty|coronation|expedition|blockade|bombardment|surrender|raid/i;
    for (const [id, e] of Object.entries(E.ent)) { const C = e.c || {}; if (e.k === 'other') continue;
      if (e.k === 'power' && qs(C, 'P31').some((q) => /municipality|city|town|village|settlement|barangay/i.test((E.lab[q] || E.ent[q] || {}).l || ''))) continue; // a namesake place given as a founder is an error at the source
      if (e.k === 'event' && !qs(C, 'P31').some((q) => MIL.test((E.lab[q] || E.ent[q] || {}).l || ''))) continue;
      const o = { k: e.k, l: e.l }; if (e.n) o.n = e.n; if (e.d) o.d = e.d; if (e.wp) o.wp = e.wp;
      const y = e.k === 'person' ? [first(C, 'P569'), first(C, 'P570')] : e.k === 'event' ? [first(C, 'P585') || first(C, 'P580'), first(C, 'P582')] : [first(C, 'P571'), first(C, 'P576')]; if (y[0] || y[1]) o.y = y;
      const put = (key, p, n = 8) => { const a = ref(qs(C, p).slice(0, n)); if (a.length) o[key] = a; };
      put('in', 'P31', 3);
      if (e.k === 'person') { put('f', 'P53'); put('ti', 'P97'); put('oc', 'P106', 4); put('fa', 'P22', 1); put('mo', 'P25', 1); put('ch', 'P40', 12); put('sp', 'P26');
        const pos = (C.P39 || []).slice(0, 8).map((x) => (Array.isArray(x) && typeof x[1] === 'object' ? [x[0], x[1].s || '', x[1].e || ''] : [x, '', ''])).filter((x) => /^Q\d+$/.test(x[0])); if (pos.length) { o.o = pos; ref(pos.map((x) => x[0])); } }
      if (e.k === 'event') { put('po', 'P361', 4); put('pa', 'P710', 10); put('w', 'P1346', 4); }
      if (e.k === 'object' || e.k === 'work') { put('co', 'P195', 3); put('ma', 'P186', 4); const inv = first(C, 'P217'); if (inv) o.inv = inv; }
      if (e.k === 'power') { put('cap', 'P36', 3); }
      put('pre', 'P1365', 3); put('suc', 'P1366', 3);
      const img = first(C, 'P18'); if (img) o.img = img;
      ent[id] = o; }
    // links to sites on the register; when two statements tie the same thing to a site, the more specific one is shown
    const PRI = ['P112', 'P88', 'P84', 'P127', 'P466', 'P793', 'P1344', 'P825', 'P138', 'P361', 'P189', 'P119', 'P20', 'P19', 'P551', 'P276', 'P1071'];
    const perSite = new Map(); let nLinks = 0;
    for (const [sq, p, t, dir] of [...E.links].sort((x, y) => PRI.indexOf(x[1]) - PRI.indexOf(y[1]))) { const e = ent[t]; if (!e) continue; for (const rec of siteByQ.get(sq) || []) { if ((e.st ||= []).some((x) => x[0] === rec.i)) continue; e.st.push([rec.i, p, dir]); if (!perSite.has(rec)) perSite.set(rec, []); perSite.get(rec).push([p, dir, t]); nLinks++; } }
    for (const id of Object.keys(ent)) if (!ent[id].st) delete ent[id];
    for (const [rec, a] of perSite) { const seen = new Set(); a.sort((x, y) => PRI.indexOf(x[0]) - PRI.indexOf(y[0])); rec.rl = a.filter(([, , t]) => ent[t] && !seen.has(t) && seen.add(t)).slice(0, 80); rec.ec = cc; }
    // stubs for dynasties (P53) and wars (P361 of an event), so a page can list their members
    const stub = (q, k) => { if (ent[q]) return; const L = E.lab[q] || E.ent[q]; if (!L) return; ent[q] = { k, l: L.l, stub: 1 }; if (L.d) ent[q].d = L.d; if (L.n) ent[q].n = L.n; };
    for (const e of Object.values(ent)) { if (e.stub) continue; (e.f || []).forEach((q) => stub(q, 'power')); if (e.k === 'event') (e.po || []).forEach((q) => { const L = E.lab[q] || E.ent[q]; if (L && MIL.test(L.l + ' ' + (L.d || '')) && !/^(Category|list of)/i.test(L.l)) stub(q, 'event'); }); }
    for (const q of need) if (!ent[q]) { const L = E.lab[q] || E.ent[q]; if (L) lab[q] = L.l; }
    const count = {}; for (const e of Object.values(ent)) count[e.k] = (count[e.k] || 0) + 1;
    const cname = [...countries.values()].find((c) => c.recs.some((x) => x.ec === cc))?.name || cc;
    fs.writeFileSync(path.join(OUT, 'e', cc + '.json'), JSON.stringify({ cc, country: cname, fetched: E.fetched.slice(0, 10), ent, lab }));
    entMeta.push({ cc, country: cname, slug: slug(cname), fetched: E.fetched.slice(0, 10), count, links: nLinks, sites: perSite.size });
  }
}
// ---------- plates: the plan as modelled, for every site a person has worked on, and the public-domain plans held for it ----------
let nPlates = 0;
for (const c of countries.values()) for (const x of c.recs) { const t = tiers.list()[x.t] || ''; if (!x.m || !(x.ft || (t && !/^T1 \((auto|location)/.test(t)))) continue;
  const f = path.join(tdir, x.i + '.trace.json'); if (!fs.existsSync(f)) continue; try { const p = planPlate(JSON.parse(fs.readFileSync(f, 'utf8'))); if (p) { x.pl = p; nPlates++; } } catch {} }
const archFile = path.join(root, 'web/home/img/archive/index.json'); const archive = fs.existsSync(archFile) ? JSON.parse(fs.readFileSync(archFile, 'utf8')) : [];
for (const c of countries.values()) for (const x of c.recs) { const a = archive.filter((y) => y.site === x.i); if (a.length) x.ar = a.map(({ site, ...r }) => r); }
console.log(` plates: ${nPlates} plans as modelled, ${archive.length} archive images`);
// ---------- write ----------
const cl = [...countries.values()].sort((a, b) => b.recs.length - a.recs.length || a.name.localeCompare(b.name)); const cIdx = new Map(cl.map((c, i) => [c.name, i]));
const entries = [];
for (const c of cl) {
  c.recs.sort((a, b) => (b.sl || 0) - (a.sl || 0) || (b.m || 0) - (a.m || 0) || a.n.localeCompare(b.n));
  for (const x of c.recs) entries.push([x.i, x.n, x.nat || '', cIdx.get(c.name), x.ad, x.k, x.la, x.lo, x.t, x.h3 ? 2 : x.m ? 1 : 0, x.sl || 0]);
  const json = JSON.stringify({ slug: c.slug, name: c.name, sites: c.recs }); fs.writeFileSync(path.join(OUT, 'c', c.slug + '.json'), json);
}
entries.sort((a, b) => b[10] - a[10] || b[9] - a[9] || a[1].localeCompare(b[1]));
const shards = []; let cur = [], bytes = 0; const LIM = 3.5e6;
const flush = () => { if (!cur.length) return; const f = `idx-${shards.length}.json`; fs.writeFileSync(path.join(OUT, f), JSON.stringify(cur)); shards.push({ f, n: cur.length }); cur = []; bytes = 0; };
for (const e of entries) { const s = JSON.stringify(e).length + 1; if (bytes + s > LIM) flush(); cur.push(e); bytes += s; } flush();
const feat = [...featured.entries()].filter(([id]) => ledger.some((r) => r.site_id === id)).sort((a, b) => a[1].order - b[1].order).map(([id, F]) => { const c = cl.find((x) => x.recs.some((y) => y.i === id)); const x = c.recs.find((y) => y.i === id); return { id, n: x.n, c: c.slug, g: F.group, top: F.top20 || 0, h3: F.level || '', ...(F.group === 'rebuilt' && x.pl ? { pl: x.pl } : {}), ...(x.nat ? { nat: x.nat } : {}) }; });
const meta = { built: new Date().toISOString().slice(0, 10), total: ledger.length, withModel: n3d, handBuilt: nHand, countries: cl.map((c) => ({ slug: c.slug, name: c.name, n: c.recs.length, m: c.recs.filter((x) => x.m).length })), kinds: kinds.list(), tiers: tiers.list(), shards, featured: feat, srcs: srcTable, ent: entMeta, whc: ledger.filter((r) => 0).length };
meta.whc = new Set(cl.flatMap((c) => c.recs.filter((x) => x.whc).map((x) => x.whc))).size;
fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify(meta));
let files = 0, big = 0, bigName = '', total = 0; const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else { const s = fs.statSync(p).size; files++; total += s; if (s > big) { big = s; bigName = path.relative(OUT, p); } } } }; walk(OUT);
console.log(`wiki site data: ${ledger.length} sites, ${cl.length} countries, ${n3d} with a model, ${feat.length} featured; ${files} files, ${(total / 1e6).toFixed(1)} MB, biggest ${bigName} ${(big / 1e6).toFixed(2)} MB`);
const bigIdx = Math.max(...shards.map((s) => fs.statSync(path.join(OUT, s.f)).size));
if (files > 500 || big > 20 * 1024 * 1024 || bigIdx > 5 * 1024 * 1024) { console.error('over the size plan'); process.exit(1); }
