// Curation for Vijayraghavgarh Fort, Katni district, Madhya Pradesh. Evidence: docs/research/vijayaraghavgadh-fort-q97101185-pass.md.
// Tier T1 (OSM outline, terrain); no plan found. Constructed layer is minimal: written sources give no wall plan, so only a
// rampart on the mapped outline and four corner watch-towers (the sources mention "watchtowers" and walls) are drawn, labelled schematic.
import { bastionRing, carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Vijayraghavgarh Fort, Katni, Madhya Pradesh. Auto-T1 trace, tier T1 (OSM outline only); T2 is blocked on a plan.',
  'Base: data/traces/vijayaraghavgadh-fort-q97101185.trace.json (OSM ODbL way 502852056; Terrarium z15 ~30 m terrain).',
  'Constructed layer (era 1826, tinted): rampart on the mapped outline and four corner towers, from thin written descriptions only. No gate is placed.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 502852056), about 125 x 150 m';
  const SRC1 = 'katni.nic.in "Vijayraghavgarh Fort" (construction began 1826; carved walls and protective structures; guarded by two rivers and a hill)';
  const SRC2 = 'Bhopal Orbit "Vijayraghavgarh Fort" (built 1826 by Thakur Prayag Das; Rangmahal, Vijay Raghav temple, barracks, watchtowers)';
  const ALL = ['1826', 'today'];
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 2.5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'assumed 6 m for a 19th-century hill-fort rampart; no source gives a height' },
      name: 'Rampart on the mapped outline · schematic, 6 m assumed',
      basis: `${SRC1}; ${SRC2}. The sources mention walls and watchtowers but no plan, so the rampart simply follows the OSM outline.` },
    ...bastionRing({ path: O.poly, spacing: 1000, r: 4.5, h: 8, hNote: 'assumed 8 m, 2 m above the rampart', eras: ALL, idPrefix: 'c-tower', start: 0,
      basis: `${SRC2}: watchtowers are listed. Their number and positions are not given; four towers at outline corners are an assumption.` }),
  ];
  T.constructed = T.constructed.filter((e) => !e.id.startsWith('c-tower'));
  const ring = O.poly;
  ring.forEach((p, i) => T.constructed.push({ id: `c-tower-${i + 1}`, kind: 'tower', at: p, r: 4.5, h: { v: 8, src: 'inferred', note: 'assumed 8 m, 2 m above the rampart' }, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
    name: `Corner watch-tower ${i + 1} · schematic, 8 m assumed`, basis: `${SRC2}: watchtowers are listed; four corner towers are assumed positions, not evidence.` }));

  carryOver(T, '1826', ['outline'], { note: 'the present mapped outline assumed unchanged since the 1826 foundation; no earlier plan was found' });
  T.eras = [
    { id: '1826', year: '1826', label: 'Foundation under Thakur Prayag Das', short: '1826', lens: 'none',
      summary: 'A fort of the Vijayraghavgarh state begun in 1826, protected by two rivers and a hill.',
      basis: 'Documented layer: mapped outline carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or photograph was read. Not drawn: gates, the Rangmahal, Vijay Raghav and Sita temples, court, barracks, kitchen, samadhi, harem area, rivers and hill (no positions); wall height and tower positions are assumed.',
      sources: [], facts: [`${SRC1}.`, `${SRC2}.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it (outline only) on Terrarium terrain; ~350 m above sea level per Bhopal Orbit.',
      basis: 'OSM way 502852056; Terrarium DEM.',
      conjecture: 'Heights unknown. Missing: plan, gates, interior buildings, present condition.',
      sources: [], facts: [`${SRC2}: the ruler joined the 1857 revolt and blocked the Jabalpur-Kolkata supply line.`] },
  ];
}
