// Curation for Raja Vishal ka Garh, Vaishali, Bihar. Evidence: docs/research/raja-vishal-ka-garh-q19343066-pass.md.
// Tier T1: OSM site outline + roads on Terrarium terrain; no plan. A small schematic layer (earthen rampart, corner bastions) from written descriptions only.
import { bastionRing, carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Raja Vishal ka Garh, Vaishali, Bihar. Auto-T1 trace with light curation, tier T1 (mapped site outline, roads); T2 is blocked on a plan.',
  'Base: data/traces/raja-vishal-ka-garh-q19343066.trace.json (OSM ODbL; Terrarium ~30 m terrain, which cannot resolve the mound).',
  'Outline is OSM way 260632188 (Vaishali archaeological site), a whole-site polygon of about 340 x 640 m; it is not a surveyed rampart line.',
  'Constructed layer (era Sunga-Gupta, tinted): earthen rampart on the outline and four corner bastions from written descriptions only. No gate, moat or interior drawn.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Vaishali archaeological site outline · mapped (OSM way 260632188), not a surveyed rampart';
  const ALL = ['rampart', 'today'];
  const SRC = 'Vaishali Abhinandan Granth p.502 (excavated Period II mud rampart ~68 ft base, 21 ft top, preserved 13 ft; Sunga to Gupta); Echoes of Time (garh 520 x 245 m, round towers or bastions at each corner)';
  const poly = O.poly;
  // four corner bastions at the outline's extreme corners (NE/NW/SE/SW by x+y, x-y)
  const pick = (f) => poly.reduce((b, p) => (f(p) > f(b) ? p : b));
  const corners = [pick((p) => p[0] + p[1]), pick((p) => -p[0] + p[1]), pick((p) => p[0] - p[1]), pick((p) => -p[0] - p[1])];
  T.constructed = [
    { id: 'c-rampart', kind: 'wall', path: poly, closed: true, thick: 12, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 4, src: 'inferred', note: '13 ft (4 m): the preserved height of the excavated Period II rampart, used for the whole circuit as an assumption; the original height is not stated' },
      name: 'Earthen rampart on the mapped site outline · schematic, 4 m assumed',
      basis: `${SRC}. The rampart follows the OSM site polygon, which is not proven to be its line; drawn thinner than the 68 ft base.` },
    ...corners.map((at, i) => ({ id: `c-bastion-${i + 1}`, kind: 'bastion', at, r: 8, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'assumed 6 m, about 2 m above the 4 m rampart; no tower height is written' },
      name: `Corner bastion ${i + 1} · schematic, 6 m assumed`,
      basis: `${SRC}: round towers or bastions at each corner. Placed at the extreme corners of the mapped outline; position and size are not evidence.` })),
  ];
  carryOver(T, 'rampart', ['outline'], { note: 'the mapped site polygon carried back, inferred' });
  T.eras = [
    { id: 'rampart', year: 'Sunga to Gupta', label: 'Earthen rampart', short: 'Rampart', lens: 'none',
      summary: 'The garh as excavation describes it: a mud rampart of three periods, Sunga to Gupta, with brick structures and barracks behind it.',
      basis: 'Constructed layer from the written descriptions only; the documented layer is the mapped outline carried back (inferred).',
      conjecture: 'Not drawn: the moat (written 40 to 43 m, sources disagree, no position), the brick fortification, the barracks, interior brick structures, any gate (none documented), the Coronation Tank. The rampart line follows the OSM site polygon, whose match to the garh is unproven (the garh is written as 520 x 245 m). Heights are assumptions.',
      sources: [], facts: ['Vaishali Abhinandan Granth: three periods of rampart, Sunga to Gupta; Period II mud rampart about 68 ft wide at base, 21 ft at top, preserved 13 ft.', 'Echoes of Time: garh 520 x 245 m, corner bastions, moat about 40 m.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it with roads, on Terrarium terrain. An ASI-protected mound in Vaishali.',
      basis: 'OSM ways; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'The 30 m DEM cannot show the mound. Missing: a survey plan of the garh and moat, wall heights.',
      sources: [], facts: ['Bihar Tourism: walls about 2 m high today, moat 43 m wide, outline about 1 km.'] },
  ];
}
