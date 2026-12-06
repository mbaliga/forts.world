// Curation for Adilabad Fort, South East Delhi. Evidence: docs/research/adilabad-fort-q41651989-pass.md.
// Tier T1 on the documented layer (OSM outline, mapped wall line, paths, pond, terrain). Constructed layer: a schematic rampart on the outline and a few bastions, from thin secondary descriptions.
import { bastionRing, carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Adilabad Fort, South East Delhi. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/adilabad-fort-q41651989.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). Checked: the outline is OSM way 648053885 (historic=fort), 50 m from the ledger point, about 250 x 155 m. Right place.',
  'Kept: outline, the mapped wall line (clipped to the grid), the zone, paths, pond and the two small buildings. Dropped: long roads, a stream line and a wall line mostly outside the 275 m grid.',
  'Constructed layer (eras 14th century and today, tinted): a rampart on the outline and six bastions at regular spacing, assumed; sources say two gates and bastions exist but give no positions, so no gate is drawn.',
];

const inside = (p) => Math.abs(p[0]) < 272 && Math.abs(p[1]) < 272;
function clipRuns(path) { const runs = []; let cur = []; for (const p of path) { if (inside(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; }

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 648053885)';
  for (const id of ['road-1', 'road-2', 'road-6', 'waterway-3', 'wall-4']) { try { h.remove(id); } catch (e) { /* absent */ } }
  // clip the long mapped wall line to the grid
  const W = h.byId('wall-14'); const runs = clipRuns(W.path).sort((a, b) => b.length - a.length);
  if (runs.length) { W.path = runs[0]; W.closed = false; W.name = 'Wall line · mapped (OSM), elevation unknown'; } else h.remove('wall-14');
  for (const id of ['road-9', 'road-10', 'road-12', 'road-13']) { try { const e = h.byId(id); const r = clipRuns(e.path); if (!r.length) h.remove(id); else e.path = r.sort((a, b) => b.length - a.length)[0]; } catch (e) { /* absent */ } }

  const ALL = ['14c', 'today'];
  const SRC = 'Indianetzone "Adilabad Fort" and a Delhi heritage blog (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 6, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic rampart ring on the site outline; the two gates the sources mention have no position, so none is cut.',
      h: { v: 8, src: 'inferred', note: 'no height is given; 8 m is a guess for a sloping Tughlaq rubble wall (the source says only "sloping walls"), not a measurement' },
      name: 'Rampart on the mapped outline · schematic, 8 m assumed',
      basis: `${SRC}: Muhammad bin Tughlaq built the fort in the 14th century with sloping boundary walls (one page says at least 12 m thick; not used for the drawn 6 m, which is a modelling width). No wall survey is mapped, so the rampart follows the OSM fort outline.` },
    ...bastionRing({ path: O.poly, spacing: 100, r: 6, h: 10, hNote: 'assumed a little above the 8 m rampart', eras: ALL,
      basis: `${SRC}: the walls have bastions. Their count and positions are not documented; six round bastions at regular spacing on the outline are a schematic reading, not evidence.` }),
  ];

  carryOver(T, '14c', ['outline'], { note: 'the present mapped outline assumed unchanged since the 14th century; no earlier plan was found' });

  T.eras = [
    { id: '14c', year: '14th c.', label: 'Tughlaq fort', short: '14th c.', lens: 'none',
      summary: 'Fort of Muhammad bin Tughlaq, built in the 14th century near Tughlaqabad and linked to it by a causeway: sloping walls, bastions and two gates enclosing a citadel palace.',
      basis: 'Documented layer: the mapped site outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Wall line, height and thickness, bastion count and position are assumptions. Not drawn: the two gates (no position), the citadel palace, the Palace of a Thousand Pillars, the audience hall ruins, the octagonal Vijay Mandal and the causeway to Tughlaqabad, because none has a position in any source read.',
      sources: [], facts: [`${SRC}: built by Muhammad bin Tughlaq in the 14th century as part of Jahanpanah; sloping walls, bastions and two entry gates; a citadel palace and an octagonal Vijay Mandal are described; a causeway linked it to Tughlaqabad.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the outline, a wall line, paths, a pond and two small buildings. Mostly ruins.',
      basis: 'OSM ways inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high). Missing: a plan with gates, walls and building footprints; wall heights.',
      sources: [], facts: [`${SRC}: the fort is now mostly ruins, with the walls the most prominent surviving feature.`] },
  ];
}
