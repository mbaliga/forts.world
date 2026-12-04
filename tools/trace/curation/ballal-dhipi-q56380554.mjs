// Curation for Ballal Dhipi (Bamunpukur, near Nabadwip, Nadia, West Bengal). Evidence: docs/research/ballal-dhipi-q56380554-pass.md.
// The written sources describe an excavated brick structure on a mound inside an enclosure; they describe no rampart, bastion or gate. None is drawn.
import { levelInlandWaters } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Ballal Dhipi (Bamunpukur, Nabadwip, Nadia), West Bengal. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on an ASI excavation plan.',
  'Base: data/traces/ballal-dhipi-q56380554.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the mound is smoothed away).',
  'The outline is OSM way 203362115 (historic=ruins, about 28 x 48 m, unnamed); two OSM ruins zones lie beside it. Roads are clipped to the terrain grid; the far Hooghly water body is dropped (outside the grid).',
  'Constructed layer (era 12th century and today, tinted): ONE solid brick block on the mapped ruins outline, about 9 m high from written descriptions. No rampart, bastion or gate is drawn because no source describes one.',
];

const GR = 195;
const inGrid = (p) => Math.abs(p[0]) < GR && Math.abs(p[1]) < GR;
const clipRuns = (path) => { const runs = []; let cur = []; for (const p of path) { if (inGrid(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Ruins outline · mapped (OSM way 203362115, historic=ruins)';
  for (const e of [...T.elements]) {
    if (e.kind === 'road' && e.path && !e.path.every(inGrid)) {
      const runs = clipRuns(e.path);
      if (!runs.length) { h.remove(e.id); continue; }
      e.path = runs.sort((a, b) => b.length - a.length)[0]; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`;
    }
    if (e.poly && e.kind !== 'outline' && !e.poly.every(inGrid)) h.remove(e.id);
  }
  try { levelInlandWaters(T, h); } catch (e) { console.error('ballal-dhipi: levelInlandWaters skipped', e.message); }

  const ALL = ['12c', 'today'];
  const SRC = 'Wikipedia "Ballal Dhipi", jiyobangla.com "From The Ruins of Sen Dynasty" and the Nadia district page (secondary)';
  T.constructed = [
    { id: 'c-brick-structure', kind: 'building', poly: O.poly, roof: 'flat', unreachableOk: true,
      unreachableNote: 'a solid schematic block with no stair or door drawn (the written sources mention a brick stair but not where it is); look at it from the ground.',
      src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      name: 'Brick structure on the mound · schematic, 9 m assumed',
      basis: `${SRC}: ASI excavation (1982-88) found a large terracotta-brick structure on a mound inside an enclosure, about 30 ft (9 m) high. Drawn as one plain block on the OSM ruins outline; the real plan, stair, shrines and outlet are not drawn.`,
      h: { v: 9, src: 'inferred', note: 'about 30 ft (9.1 m) per Wikipedia and the Nadia district page (mound about 9 m); applied as a flat-topped block over the whole outline, which is a simplification' } },
  ];

  { T.diffs ||= {};
    T.diffs['12c'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Ruins outline · carried back, inferred', note: 'the present mapped ruins outline assumed to be the footprint of the excavated structure; no excavation plan was read' } } }; }

  T.eras = [
    { id: '12c', year: '10th-12th c.', label: 'Brick structure (Sena period)', short: 'Sena period', lens: 'none',
      summary: 'A large terracotta-brick structure on a mound, with shrines at its sides and a stair, inside an enclosure; sources date the finds to roughly the 10th-12th centuries and link the site to the Sena king Ballala Sena. Its use (palace, Shiva temple, stupa or vihara) is disputed.',
      basis: 'Documented layer: only the mapped ruins outline, carried back (inferred). Constructed layer: one block from written descriptions.',
      conjecture: 'No plan, section or photograph was read. Not drawn: the enclosure wall, shrines, stair, crocodile-head outlet and any fort, because no source gives a position, size or form. The sources describe no rampart, bastion or gate, so none is drawn. The block height (9 m) is a written figure applied to the whole outline.',
      sources: [], facts: [`${SRC}: dated 10th-12th century or a little earlier; named for Ballala Sena (reigned 1160-1179); the use is disputed (palace of Vijaya Sena or Ballala Sena, Shiva temple, Buddhist stupa or vihara).`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The excavated mound site as OpenStreetMap maps it: a ruins outline and two ruins zones on flat Ganges-delta terrain, with village roads and ponds nearby.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer; the ~30 m terrain cannot show the mound. Missing: the ASI excavation plan, the enclosure and fort remains, and which mapped zone is which.',
      sources: [], facts: [`${SRC}: excavated by the ASI Kolkata Circle in 1982-88; the structural complex covers about 13,000 square metres; the mound and the fort remains are listed as protected by the ASI.`] },
  ];
}
