// Curation for Udgir Fort, Latur district, Maharashtra. Evidence: docs/research/udgir-pass.md.
// Tier T1 on the documented layer (OSM outline and wall line, 14 mapped buildings, roads, terrain). The constructed layer is a rampart on the mapped
// outline, an octagonal south-east bastion and two gates, from one detailed secondary description (durgbharari.in) and Wikipedia / latur.gov.in.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Udgir Fort, Latur district, Maharashtra. Auto-T1 trace with light curation, tier T1 (outline + wall line); T2 is blocked on a plan.',
  'Base: data/traces/udgir.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the 25 ft moat and scarps are not resolved).',
  'The outline and perimeter wall are OSM way 361745273 (historic=castle, about 7.2 acres); 14 buildings inside are mapped without names. Roads that leave the terrain grid are dropped (hanging).',
  'Constructed layer (eras 1178, 1760 and today, tinted): rampart on the mapped line, an octagonal bastion at the south-east, east and south gate cuts. Heights are assumptions with their rule stated; the outer wall, moat, other bastions and gate positions are not drawn.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 361745273)';
  // roads whose path leaves the terrain grid (+-260 m) hang in the air: drop them
  for (const r of T.elements.filter((e) => e.kind === 'road')) if (r.path.some((p) => Math.abs(p[0]) > 255 || Math.abs(p[1]) > 255)) h.remove(r.id);

  const ALL = ['1178', '1760', 'today'];
  const SRC = 'durgbharari.in "Udgir" (secondary, Marathi fort blog) with Wikipedia "Udgir Fort" and latur.gov.in';
  const E = [90, 11], S = [-45.2, -88.9]; // outline points furthest east and south: assumed gate spots
  const SE = [61.1, -65.7]; // outline point towards the south-east
  const oct = (c, r) => Array.from({ length: 8 }, (_, i) => [+(c[0] + r * Math.cos(Math.PI / 8 + i * Math.PI / 4)).toFixed(1), +(c[1] + r * Math.sin(Math.PI / 8 + i * Math.PI / 4)).toFixed(1)]);
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 12, src: 'inferred', note: 'the source gives an outer wall about 40 ft (12 m) and an inner wall about 60 ft (18 m); which one the mapped line is cannot be told, so the lower 12 m is drawn' },
      name: 'Rampart on the mapped outline · schematic, 12 m assumed',
      basis: `${SRC}: a roughly circular fort of about 8 acres with an outer wall about 40 ft and an inner wall about 60 ft high, parapets and embrasures. The mapped outline (7.2 acres) is drawn as one wall; the double-wall layout and the moat between them have no mapped line.` },
    { id: 'c-chandni-buruj', kind: 'building', poly: oct(SE, 7), roof: 'flat', merlon: true, unreachableOk: true, unreachableNote: 'a solid schematic bastion block with no stair or door drawn; look at it from the rampart line.',
      h: { v: 14, src: 'inferred', note: 'assumed a little above the 12 m rampart; no bastion height is given' }, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      name: 'Chandni Buruj · schematic octagonal bastion, 14 m assumed',
      basis: `${SRC}: an octagonal bastion called Chandni Buruj stands in the south-east. Placed on the outline point towards the south-east; the exact position and size are assumed.` },
    { id: 'c-gate-east', kind: 'gate', wall: 'c-wall', at: E, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'East gate · schematic opening',
      basis: `${SRC}: four main gates, the first (Lohbandi, offset to block a direct assault), the second (Parwana) and the third facing east. One opening is cut at the east-most point of the outline; which gate it is and its true place are not documented.` },
    { id: 'c-gate-south', kind: 'gate', wall: 'c-wall', at: S, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'South gate · schematic opening',
      basis: `${SRC}: the fourth main gate faces south. One opening is cut at the south-most point of the outline; its true place is not documented.` },
  ];

  carryOver(T, '1178', ['outline', 'outline-wall'], { note: 'the present mapped outline assumed unchanged since the Yadava period; no earlier plan was found' });
  carryOver(T, '1760', ['outline', 'outline-wall'], { note: 'the present mapped outline assumed unchanged since 1760; no earlier plan was found' });

  T.eras = [
    { id: '1178', year: 'c.1178', label: 'Yadava-period fort', short: 'c.1178', lens: 'none',
      summary: 'The pre-Bahmani fort named in a Yadava-period inscription of 1178 under Singhanadev: a roughly circular ground fort, drawn as a plain rampart with an octagonal south-east bastion.',
      basis: 'Documented layer: the mapped outline and wall line, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or early view was read. Not drawn: the outer fort (Parkot, about 4 acres) and the second wall, the 20 ft wide, 25 ft deep moat and its bridge, the other bastions, the barracks, the three-storey watchtower, the tank and clay water pipes, the palaces, the samadhi: none has a source position. Later Mughal, Barid Shahi and Maratha rebuilding is not separated from the founding fabric.',
      sources: [], facts: [`${SRC}: built in the 11th or 12th century (the sources differ; one gives the Chalukyas of Badami); a Yadava-period inscription of 1178 under Singhanadev mentions Udgir; then Khilji and Bahmani control.`] },
    { id: '1760', year: '1760', label: 'Maratha base, Battle of Udgir', short: '1760', lens: 'none',
      summary: 'February 1760: Sadashivrao Bhau defeated the Nizam\'s army near Udgir. The fort was a Maratha base until 1818. The view is the same schematic rampart.',
      basis: 'Documented layer: mapped outline and wall, carried back (inferred). Constructed layer: the same schematic rampart, bastion and gates.',
      conjecture: 'Which walls and bastions existed in 1760 is not stated; the schematic layer is undated apart from the founding. Positions of the Mughal (1636) and Barid Shahi (1526) additions are not given.',
      sources: [], facts: [`${SRC}: Mughal control from 1636 (Shah Jahan); Marathas under Sadashivrao Bhau defeated the Nizam at Udgir in 1760; Maratha control until 1818, then the Nizam under British influence.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain: the fort outline and wall line and 14 unnamed buildings inside.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the double wall, moat, gates and bastions; what the 14 mapped buildings are.',
      sources: [], facts: [`${SRC}: five cannons and unused cannonballs were found by volunteers in 2022; the fort ceased to be under Nizam rule on 17 September 1948; rare Arabic and Persian inscriptions survive.`] },
  ];
}
