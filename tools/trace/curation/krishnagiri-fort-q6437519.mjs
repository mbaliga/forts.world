// Curation for Krishnagiri Fort (Syed Basha hill fort), Krishnagiri, Tamil Nadu. Evidence: docs/research/krishnagiri-fort-q6437519-pass.md.
// Tier T1 on the documented layer (OSM outline way 555491609, Q6437519, ~540 x 245 m, terrain); a labelled constructed layer is drawn from written descriptions only.
import { levelInlandWaters, bastionRing } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Krishnagiri Fort (Syed Basha hill fort), Krishnagiri, Tamil Nadu. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/krishnagiri-fort-q6437519.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the granite scarps are smoothed).',
  'The outline is OSM way 555491609 (historic=fort, Q6437519, about 540 x 245 m). It is the hilltop enclosure as mapped, not a surveyed wall line. No gate, tower or building is mapped; the roads in the window all lie 200 m or more from it.',
  'Constructed layer (eras 16th c., 18th c. and today, tinted): rampart on the mapped outline and a ring of watchtowers, from written descriptions only. Heights are assumptions with their rule stated.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 555491609)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('krishnagiri: levelInlandWaters skipped', e.message); }

  const ALL = ['16c', '18c', 'today'];
  const SRC = 'Team G Square trek post and the Krishnagiri district heritage pages (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 5, src: 'inferred', note: 'no wall height is given by any source read; 5 m is an assumed typical hill-fort curtain on granite, not measured' },
      name: 'Rampart on the mapped outline · schematic, 5 m assumed', basis: `${SRC}: stone fort walls of the Vijayanagara period survive on the hill. No wall line is mapped, so the rampart is drawn on the OSM outline (a hilltop enclosure boundary, not a survey).` },
    ...bastionRing({ path: O.poly, spacing: 90, r: 4, h: 7, hNote: 'assumed a little above the 5 m rampart; a written summary mentions watchtowers on the perimeter but gives no count, spacing or height', eras: ALL,
      idPrefix: 'c-tower',
      basis: `${SRC}: a perimeter wall with watchtowers is described for the hilltop. Spacing (90 m) is regular and invented; true positions are not documented.` }),
  ];

  // historic eras: the documented layer is only the mapped outline, carried back
  T.diffs ||= {};
  for (const id of ['16c', '18c']) T.diffs[id] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged; no earlier plan was found' } } };

  T.eras = [
    { id: '16c', year: '16th c.', label: 'Vijayanagara hill fort', short: 'Vijayanagara', lens: 'none',
      summary: 'A hill fort of the Vijayanagara period on the granite hill above Krishnagiri, a headquarters of the Baramahal district; its walls are the oldest surviving fabric.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Wall line, height, tower count and gate positions are assumptions. Not drawn: the rock-cut stair, the gateway at the top, the cave shelter, because none has a position here. Sources disagree on who founded it and when (Krishnadevaraya early 16th c., or a Vijayanagara officer, 16th c.).',
      sources: [], facts: [`${SRC}: built under Vijayanagara in the early 16th century (one source names Krishnadevaraya, another an officer, Jagadevarayar I); it served as headquarters of the Baramahal group of forts.`] },
    { id: '18c', year: '18th c.', label: 'Hyder Ali and Tipu Sultan', short: 'Mysore', lens: 'none',
      summary: 'The fort under Hyder Ali and then Tipu Sultan of Mysore, contested by the East India Company in the Anglo-Mysore wars; a dargah and magazines belong to this period.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: the same schematic rampart and towers; no Mysore-period addition has a source position.',
      conjecture: 'Not drawn: the dargah, the summit magazines and any British works, because no position or plan was found. Exact dates of Mysore capture and of the 1792 return to the British vary between sources and are not drawn as an era boundary.',
      sources: [], facts: [`${SRC}: Hyder Ali took the fort and it stayed with his family until Tipu Sultan fell; a dargah dates to Hyder Ali's rule; magazines stand on the summit; the Treaty of Seringapatam passed it to the British in 1792.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The hill as OpenStreetMap maps it now on Terrarium terrain, with only the fort outline mapped. It is reached by a rock-cut stair.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gateway, dargah, magazines and stair; wall heights.',
      sources: [], facts: [`${SRC}: the fort was in disuse by about 1900 and is now in state or ASI care (sources differ); rock-cut steps lead up the hill.`] },
  ];
}
