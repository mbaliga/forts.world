// Fetches what the first-person walks need from the two open sources the Claude sandbox cannot reach.
// Runs in GitHub Actions only (fetch-walk-assets.yml), on the walk branch, from tools/walk/assets-request.json.
//  1. Materials: CC0 photo-scanned texture sets from Poly Haven (all Poly Haven assets are CC0), into
//     assets/walk/materials/<key>/{albedo,normal,rough}.jpg plus manifest.json with each set's source page.
//     Albedo at 2k, normal (OpenGL) and roughness at 1k, to keep the repo small.
//  2. Reference photos of the forts from Wikimedia Commons, free licences only, into out/reference-photos/<fort>/
//     with credits.json (author, licence, source page). These are for comparing renders only: the workflow uploads
//     them as a short-lived artifact and they are never committed or shipped.
// Also writes out/report.md (what was picked, what else matched) for the next run's choices.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(new URL('../..', import.meta.url).pathname);
const req = JSON.parse(fs.readFileSync(path.join(root, 'tools/walk/assets-request.json'), 'utf8'));
const UA = 'forts.world-walk-assets/1.0 (https://github.com/mbaliga/forts.world; open-licence textures and reference photos)';
const out = path.join(root, 'out'); fs.mkdirSync(out, { recursive: true });
const report = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(u, kind = 'json') {
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(u, { headers: { 'User-Agent': UA } });
      if (r.ok) return kind === 'json' ? r.json() : Buffer.from(await r.arrayBuffer());
      if (r.status === 404) return null;
      console.error(u, r.status);
    } catch (e) { console.error(u, e.message); }
    await sleep(2000 * (i + 1));
  }
  return null;
}

// ---- materials
const matDir = path.join(root, 'assets/walk/materials'); fs.mkdirSync(matDir, { recursive: true });
const mpath = path.join(matDir, 'manifest.json');
const manifest = fs.existsSync(mpath) ? JSON.parse(fs.readFileSync(mpath, 'utf8')) : {};
const all = (await get('https://api.polyhaven.com/assets?t=textures')) || {};
report.push(`# Walk assets run ${req.run}\n\nPoly Haven textures listed: ${Object.keys(all).length}\n\n## Materials\n`);
const pickMap = (files, names, res) => {
  for (const n of names) { const m = files[n]; if (m && m[res] && m[res].jpg) return m[res].jpg.url; }
  return null;
};
for (const [key, spec] of Object.entries(req.materials)) {
  const kw = (spec.keywords || []).map((k) => k.toLowerCase());
  const matches = Object.entries(all).filter(([id, a]) => {
    const hay = `${id} ${a.name} ${(a.tags || []).join(' ')} ${Object.keys(a.categories || {}).join(' ')} ${(a.categories || []).join?.(' ') || ''}`.toLowerCase();
    return kw.some((k) => hay.includes(k));
  }).map(([id]) => id);
  const order = [...(spec.candidates || []).filter((id) => all[id]), ...matches];
  const id = spec.pick && all[spec.pick] ? spec.pick : order[0];
  report.push(`- **${key}**: picked \`${id || 'none'}\`. Other matches: ${matches.filter((m) => m !== id).slice(0, 40).join(', ') || 'none'}`);
  if (!id) continue;
  if (manifest[key] && manifest[key].id === id) continue;
  const files = await get(`https://api.polyhaven.com/files/${id}`);
  if (!files) { report.push(`  - files for ${id} not found`); continue; }
  const urls = { albedo: pickMap(files, ['Diffuse', 'diffuse', 'diff'], '2k'), normal: pickMap(files, ['nor_gl', 'Normal_GL'], '1k'), rough: pickMap(files, ['Rough', 'rough', 'roughness'], '1k') };
  if (!urls.albedo || !urls.normal || !urls.rough) { report.push(`  - ${id} lacks a map: ${JSON.stringify(urls)}`); continue; }
  const d = path.join(matDir, key); fs.mkdirSync(d, { recursive: true });
  let ok = true;
  for (const [name, u] of Object.entries(urls)) {
    const buf = await get(u, 'bin');
    if (!buf) { ok = false; break; }
    fs.writeFileSync(path.join(d, `${name}.jpg`), buf);
  }
  if (!ok) { report.push(`  - download failed for ${id}`); continue; }
  const info = all[id];
  manifest[key] = { dir: key, id, size: spec.size || 3, name: info.name, source: `https://polyhaven.com/a/${id}`, licence: 'CC0', authors: Object.keys(info.authors || {}) };
}
fs.writeFileSync(mpath, JSON.stringify(manifest, null, 2) + '\n');

// ---- candidate sheet: Poly Haven's own thumbnails of the ids in req.preview, one labelled row per slot,
// committed as assets/walk/candidates.jpg so the next run's picks can be chosen by eye (all CC0)
if (req.preview) {
  const { execFileSync } = await import('node:child_process');
  const tdir = path.join(out, 'thumbs'); fs.mkdirSync(tdir, { recursive: true });
  const rows = [];
  for (const [slot, ids] of Object.entries(req.preview)) {
    const files = [];
    for (const id of ids) {
      if (!all[id]) { report.push(`- preview: ${id} not on Poly Haven`); continue; }
      const buf = await get(`https://cdn.polyhaven.com/asset_img/thumbs/${id}.png?width=320&height=320`, 'bin');
      if (!buf) continue;
      const f = path.join(tdir, `${slot}--${id}.png`); fs.writeFileSync(f, buf); files.push(f);
    }
    if (!files.length) continue;
    const row = path.join(tdir, `row-${slot}.png`);
    execFileSync('montage', ['-label', '%t', ...files, '-tile', `${files.length}x1`, '-geometry', '240x240+4+4', '-pointsize', '13', row]);
    rows.push(row);
  }
  if (rows.length) execFileSync('convert', [...rows, '-gravity', 'west', '-background', 'white', '-append', '-quality', '78', path.join(root, 'assets/walk/candidates.jpg')]);
}

// ---- reference photos (not committed)
report.push('\n## Reference photos\n');
const FREE = /(public domain|cc0|cc[- ]by(?![- ]nc)(?![- ]nd)|cc[- ]by-sa)/i;
const strip = (s) => (s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
for (const [fort, queries] of Object.entries(req.photos.forts)) {
  const dir = path.join(out, 'reference-photos', fort); fs.mkdirSync(dir, { recursive: true });
  const credits = []; const seen = new Set();
  for (const q of queries) {
    if (credits.length >= req.photos.per_fort) break;
    const u = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ format: 'json', action: 'query', generator: 'search', gsrsearch: `${q} filetype:bitmap`, gsrnamespace: '6', gsrlimit: '30', prop: 'imageinfo', iiprop: 'url|extmetadata|size|mime', iiurlwidth: '1600' });
    const j = await get(u);
    if (!j) report.push(`  - ${fort}: search failed for "${q}"`);
    const pages = Object.values(j?.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
    for (const p of pages) {
      if (credits.length >= req.photos.per_fort) break;
      const ii = p.imageinfo?.[0]; if (!ii || seen.has(p.title)) continue;
      if (!/jpeg|png/.test(ii.mime) || ii.width < 1000) continue;
      const md = ii.extmetadata || {}; const lic = strip(md.LicenseShortName?.value);
      if (!FREE.test(lic)) continue;
      if (/map|plan|engraving|drawing|painting/i.test(p.title)) continue;
      const buf = await get(ii.thumburl || ii.url, 'bin'); if (!buf) continue;
      seen.add(p.title);
      const file = String(credits.length + 1).padStart(2, '0') + '.jpg';
      fs.writeFileSync(path.join(dir, file), buf);
      credits.push({ file, title: p.title, author: strip(md.Artist?.value), licence: lic, source: ii.descriptionurl, date: strip(md.DateTimeOriginal?.value) });
      await sleep(300);
    }
  }
  fs.writeFileSync(path.join(dir, 'credits.json'), JSON.stringify(credits, null, 2));
  report.push(`- **${fort}**: ${credits.length} photos (${credits.map((c) => c.title.replace(/^File:/, '')).join('; ')})`);
}
fs.writeFileSync(path.join(out, 'report.md'), report.join('\n') + '\n');
fs.mkdirSync(path.join(root, 'assets/walk'), { recursive: true });
fs.writeFileSync(path.join(root, 'assets/walk/last-run.md'), report.join('\n') + '\n');
console.log(report.join('\n'));
