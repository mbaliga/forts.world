// Curation for Kishangarh Fort (Deenugarh), Jaisalmer district, Rajasthan. Evidence: docs/research/kishangarh-fort-jaisalmer-q140478848-pass.md.
// Tier T1 on the documented layer (OSM outline, mapped buildings and tracks, terrain). Written sources are very thin, so the constructed layer is one low schematic rampart on the outline.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Kishangarh Fort (Deenugarh), Jaisalmer district, Rajasthan. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/kishangarh-fort-jaisalmer-q140478848.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). Checked: the outline (OSM relation 11300591, historic=castle) is a four-point quadrilateral about 80 x 67 m, centred 40 m from the ledger point; it is the right place. It is a coarse boundary, not a surveyed wall line.',
  'Kept: the outline, ten mapped buildings, and the tracks inside the grid (clipped to it). Dropped: two roads that begin 8 to 18 km outside the grid. Most mapped buildings lie east and south of the outline, outside the mapped fort area.',
  'Constructed layer (eras 18th century and today, tinted): a low rampart on the outline, assumed. The sources name no bastion, gate position or building, so none is drawn.',
];

const LIM = 195;
function clip(path) {
  const out = [];
  const inside = (p) => Math.abs(p[0]) <= LIM && Math.abs(p[1]) <= LIM;
  for (let i = 0; i < path.length; i++) {
    const p = path[i];
    if (inside(p)) { out.push(p); continue; }
    const prev = path[i - 1];
    if (prev && inside(prev)) {
      let t = 1;
      for (const k of [0, 1]) { const lim = Math.sign(p[k]) * LIM; if (Math.abs(p[k]) > LIM) t = Math.min(t, (lim - prev[k]) / (p[k] - prev[k])); }
      out.push([+(prev[0] + (p[0] - prev[0]) * t).toFixed(2), +(prev[1] + (p[1] - prev[1]) * t).toFixed(2)]);
    }
    break;
  }
  return out;
}

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM relation 11300591)';
  for (const id of ['road-1', 'road-5']) h.remove(id);
  for (const id of ['road-2', 'road-3', 'road-4']) { const r = h.byId(id); r.path = clip(r.path); if (r.path.length < 2) h.remove(id); }

  const ALL = ['18c', 'today'];
  const SRC = 'a DNA India report on the fort and the Commons-linked page checks (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 2, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic rampart ring on the site outline; no gate has a source position, so it is seen from outside.',
      h: { v: 6, src: 'inferred', note: 'no wall height is given; 6 m is an assumed height for a small 18th-century desert fort, a guess and not a measurement' },
      name: 'Rampart on the mapped outline · schematic, 6 m assumed',
      basis: `${SRC}: an 18th-century fort called Deenugarh, in Mughal and Sindh styles, with secret doors used in the 1965 and 1971 wars. No wall line is mapped, so a plain rampart is drawn on the OSM outline, which is a coarse four-point boundary and not a survey.` },
  ];

  carryOver(T, '18c', ['outline'], { note: 'the present mapped outline assumed unchanged; no earlier plan was found' });

  T.eras = [
    { id: '18c', year: '18th c.', label: 'Deenugarh', short: '18th c.', lens: 'none',
      summary: 'A small fort of the 18th century, then called Deenugarh, in a blend of Mughal and Sindh styles, near the Indo-Pak border.',
      basis: 'Documented layer: the mapped outline, carried back (inferred). Constructed layer: a plain low rampart from the one written description read.',
      conjecture: 'No plan, survey or early view was read, and the builder was not named. Not drawn: bastions, gates, the secret doors, and any building or courtyard, because no source gives a position or size. Wall line and height are assumptions. The mapped buildings are not carried back as their date is unknown.',
      sources: [], facts: [`${SRC}: the fort dates to the 18th century, was earlier called Deenugarh, and blends Mughal and Sindh architecture.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: a small four-point outline, ten buildings around it and tracks. Public access is restricted.',
      basis: 'OSM relation, ways and Terrarium DEM. Constructed view: one written description only.',
      conjecture: 'Heights are unknown (kerb-high). Missing: a plan, wall heights, gate and bastion positions, building uses. Declared a protected monument on 22 November 2011; reported deteriorating; a BSF post is nearby.',
      sources: [], facts: [`${SRC}: about 145 km from the border; tourists are barred for security; protected monument since 22 November 2011.`] },
  ];
}
