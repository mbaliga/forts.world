// Curation for Chunar Fort (Mirzapur district), Uttar Pradesh. Evidence: docs/research/chunar-pass.md.
// Tier T1 on the documented layer (OSM outline, five mapped wall lines, the mapped Sonwa Mandap, terrain); the BnF/Commons plan "Trois plans de Chunargur"
// could not be downloaded (HTTP 429), so there is no plan registration and no T2. A labelled constructed layer is drawn from written descriptions only.
import { levelInlandWaters, carryOver, bastionRing, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Chunar Fort (Mirzapur district), Uttar Pradesh. Auto-T1 trace with light curation, tier T1; T2 is blocked on a plan (the BnF/Commons sheet "Trois plans de Chunargur" failed to download, HTTP 429).',
  'Base: data/traces/chunar.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the rock bluff is smoothed). Mapped: fort outline (OSM way 775655804), five wall ways, the Sonwa Mandap footprint (way 467949634).',
  'Constructed layer (eras 1532, 1586 and today, tinted): rampart on the mapped outline, round bastions, the Akbar-era west gate cut where a mapped road ends at the west side, the Sonwa Mandap pavilion. Heights are assumptions with their rule stated.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 775655804)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('chunar: levelInlandWaters skipped', e.message); }
  for (const w of h.all('wall')) w.name = `Wall line · mapped (${w.src.replace('osm:', 'OSM ')})`;
  const SM = h.byId('building-18'); SM.name = 'Sonwa Mandap · mapped footprint (OSM way 467949634)';

  const ALL = ['1532', '1586', 'today'], LATE = ['1586', 'today'];
  const SRC = 'Wikipedia "Chunar Fort" (secondary)';
  const GATE = [-77, 13]; // end of mapped road-11 at the west side of the outline: a guess at the west gate approach
  const wallPath = [...O.poly, O.poly[0]];
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 5, src: 'inferred', note: 'the source gives only the towers (10-20 ft, 3-6 m); the curtain is drawn at 5 m, under the tower tops, on a rock bluff the DEM already shows' },
      name: 'Rampart on the mapped outline · schematic, 5 m assumed', basis: `${SRC}: ramparts of local sandstone built in tiers above the Ganges, outer walls not very strong (breached by British guns in the early 1800s). The line follows the OSM outline, a site boundary rather than a survey; the mapped wall ways are partial.` },
    ...bastionRing({ path: O.poly, spacing: 70, r: 5, h: 6, hNote: 'top of the 10-20 ft (3-6 m) range the source gives for the towers', eras: ALL, avoid: [[GATE[0], GATE[1], 30]],
      basis: `${SRC}: towers at regular intervals along the ramparts, 10-20 ft high. Round shape and the 70 m spacing are assumptions; positions are not evidence.` }),
    { id: 'c-gate-west', kind: 'gate', wall: 'c-wall', at: GATE, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: LATE,
      name: 'West gate (Akbar, 1586) · schematic opening', basis: `${SRC}: the west gate carries an inscription dated 1586, built under Akbar by Muhammad Sharif Khan. Its position here is only where the mapped road OSM road-11 meets the west side of the outline; no plan fixes it.` },
    ...gateTowers({ wallPath, gateAt: GATE, id: 'c-gtower-west', r: 4, h: 7, hNote: 'assumed a little above the 3-6 m towers; no gate height is given', gap: 8, eras: LATE,
      basis: `${SRC}: west gate dated 1586 (Akbar). Flanking towers are a schematic convention, not described.` }),
    { id: 'c-sonwa-mandap', kind: 'building', poly: SM.poly, roof: 'flat', arches: true, merlon: false, src: 'osm:way/467949634', ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 5, src: 'inferred', note: 'single-storey open pillared pavilion; no height is given, 5 m assumed' },
      name: 'Sonwa Mandap · schematic pavilion, 5 m assumed', unreachableOk: true, unreachableNote: 'a solid schematic pavilion block: its 28 pillars and four openings are not modelled.',
      basis: `${SRC}: an open Hindu-style pavilion with 28 pillars and four gates, with the samadhi of Bhartri Nath at the rear. Position is the OSM-mapped Sonwa Mandap; form is a plain block.` },
  ];

  const keep = ['outline', ...h.all('wall').map((w) => w.id)];
  T.diffs ||= {};
  carryOver(T, '1532', keep, { note: 'the present mapped lines assumed unchanged since the Sur period; no earlier plan was read' });
  carryOver(T, '1586', keep, { note: 'the present mapped lines assumed unchanged since Akbar; no earlier plan was read' });

  T.eras = [
    { id: '1532', year: '1532', label: 'Sher Shah takes the fort', short: 'Sher Shah 1532', lens: 'none',
      summary: 'Sher Khan (later Sher Shah Suri) gains the fort in 1532 and holds it against Humayun; a rock fort above the Ganges.',
      basis: 'Documented layer: mapped outline and wall lines carried back (inferred). Constructed layer: written description only.',
      conjecture: 'What Sher Shah built is not separated from earlier or later work in the sources read. Wall line, heights, tower spacing and the Sonwa Mandap form are assumptions; no gate is drawn for this era.',
      sources: [], facts: [`${SRC}: Sher Khan took control in 1532; Humayun besieged the fort for four months; a pavilion dated 1538 served as a gatehouse.`] },
    { id: '1586', year: '1586', label: "Akbar's fort", short: 'Akbar 1586', lens: 'none',
      summary: 'Under Akbar (took the fort 1575) much of the present structure was built; the west gate is dated 1586.',
      basis: 'Documented layer: mapped lines carried back (inferred). Constructed layer: written description only.',
      conjecture: 'Which walls and towers are Akbar\'s is not given in the sources read. The west gate position is a guess from a mapped road end. Not drawn: citadel and magazine, stepwell, the old Hindu palace on the bluff top, mosque near Bharion Burj (1663), because none has a mapped or plan position.',
      sources: [], facts: [`${SRC}: Akbar took the fort in 1575; the west gate, built by Muhammad Sharif Khan, bears the date 1586.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it, on Terrarium terrain; British-period buildings and the ASI-managed site are not mapped here.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with gates, citadel, stepwell, Warren Hastings\' house and the river frontage; wall heights.',
      sources: [], facts: [`${SRC}: ceded to the British in 1818 after the 1804-18 attack and used as an artillery and ammunition depot; prison from 1815; troops left after 1890.`] },
  ];
}
