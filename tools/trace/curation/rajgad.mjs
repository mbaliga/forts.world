// Curation for Rajgad (Pune district, Maharashtra). Evidence: docs/research/rajgad-pass.md.
// Tier T1 on the documented layer (OSM outline of the Balekilla area, three mapped gates, two temples, Chandra lake, cliff lines, terrain).
// The three machis (Padmavati, Suvela, Sanjivani) lie mostly outside the +-305 m terrain grid and are not mapped as lines: they are named in the
// notes and the constructed layer only where a position is tied to a mapped feature.
import { levelInlandWaters, carryOver, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Rajgad (Murumbdev), Pune district, Maharashtra: first capital of Shivaji. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/rajgad.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed; grid covers +-305 m only).',
  'The outline (OSM way 1569578752, about 270 x 310 m) is the Balekilla summit area; the Padmavati, Suvela and Sanjivani machis extend far beyond the grid and are not drawn.',
  'Mapped gate nodes (Gunjawane, Mahadarwaja, Balekilla maha darwaja), the Brahmeshwar and Janani mata temples and Chandra lake are kept as mapped. Constructed layer (tinted): rampart on the outline, a gate tower pair at the Balekilla maha darwaja, bastions. Heights are assumptions with their rule stated.',
];

const nearestOn = (poly, p) => { let best = [1e9, p, 0]; for (let j = 0; j < poly.length; j++) { const a = poly[j], b = poly[(j + 1) % poly.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, q, j]; } return best; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Rajgad Balekilla area outline · mapped (OSM way 1569578752)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('rajgad: levelInlandWaters skipped', e.message); }

  const ALL = ['1662', 'today'];
  const WIKI = 'Wikipedia "Rajgad" (https://en.wikipedia.org/wiki/Rajgad)';
  const IH = 'Indiahikes "The Complete Guide to Rajgad Trek"';
  const G = h.byId('marker-3'); // Balekilla maha darwaja (OSM node 13299455335)
  const [gd, gq] = nearestOn(O.poly, G.at);
  const gateAt = [+gq[0].toFixed(1), +gq[1].toFixed(1)];
  const ring = [...O.poly, O.poly[0]];

  // the Gunjawane and Mahadarwaja gate nodes lie outside the outline, down the slope; with the constructed rampart closed the walkable area inside is cut off from them by the mapped cliff lines
  for (const id of ['marker-1', 'marker-2']) { const m = h.byId(id); m.unreachableOk = true; m.unreachableNote = 'mapped gate node outside the Balekilla outline, below the mapped cliff lines; the schematic rampart view does not draw the approach path.'; }

  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'no wall height was found; 6 m is the height a trek guide gives for the Maha Darwaza at the Balekilla, used as an analogue (secondary)' },
      name: 'Balekilla rampart on the mapped outline · schematic, 6 m assumed',
      basis: `${WIKI}: the Balekilla is the highest citadel, with a main gate, palaces and cisterns; the fort has an extended system of walls. No wall line is mapped, so the rampart follows the OSM fort outline, which is an area boundary, not a survey.` },
    { id: 'c-gate-balekilla', kind: 'gate', wall: 'c-wall', at: gateAt, w: 6, src: 'osm:node/13299455335', ev: 'schematic', conf: 0.2, eras: ALL,
      name: 'Balekilla maha darwaja · schematic opening',
      basis: `${IH}: a Maha Darwaza about 6 m tall stands before the Balekilla. The mapped gate node (OSM 13299455335) is ${gd.toFixed(0)} m inside the outline, so the 4 m opening is cut at the nearest outline point; its true line is not documented.` },
    ...gateTowers({ wallPath: ring, gateAt, id: 'c-gtower', r: 3.5, h: 7, hNote: 'a little above the 6 m Maha Darwaza height given by a trek guide', gap: 7, eras: ALL,
      basis: `${IH}: the Maha Darwaza before the Balekilla is about 6 m tall. Flanking towers are schematic; the gate form is not taken from any drawing.` }),
  ];

  // no bastion positions are documented: none are drawn (WIKI/guides give no bastion count). The Sanjivani machi bastion is outside the grid.
  carryOver(T, '1662', ['outline', 'marker-1', 'marker-2', 'marker-3'], { note: 'present mapped line assumed unchanged since the 1662 completion of the works; no earlier plan was found' });

  T.eras = [
    { id: '1662', year: '1662', label: 'Capital of Shivaji', short: '1662', lens: 'none',
      summary: 'Rajgad after Shivaji renamed it (1654) and finished the fortification works (January 1662): the Balekilla citadel with its Maha Darwaza, and the three machis (Padmavati, Suvela, Sanjivani) running out from it.',
      basis: 'Documented layer: the mapped outline and gate nodes carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or survey was read. Not drawn: the three machis (outside the terrain grid and unmapped), Padmavati temple, Shivaji\'s palace ruins, Suvela double walls, the Alu and Chor gates, bastions and all wall heights, because no source position exists here. Rampart line and 6 m height are assumptions.',
      sources: [], facts: [`${WIKI}: Shivaji took the fort in 1647, renamed it Rajgad in 1654 and began new works; construction was completed in January 1662.`, `${WIKI}: it was Shivaji's capital for about 26 years before Raigad.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The Balekilla area as OpenStreetMap maps it, with the three mapped gate nodes, two temples and the Chandra lake, on Terrarium terrain. Part of the Maratha Military Landscapes of India (UNESCO 2025).',
      basis: 'OSM ways and nodes inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit and bastions, the machis, the palace and Padmavati temple positions, wall heights.',
      sources: [], facts: [`${WIKI}: elevation 1,376 m; the fort passed to the British in 1818; inscribed with the Maratha Military Landscapes of India in 2025.`, `${IH}: Chandra lake is a half-moon pond lying after the Maha Darwaza on the way up to the Balekilla.`] },
  ];
}
