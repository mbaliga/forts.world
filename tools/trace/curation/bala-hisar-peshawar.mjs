// Curation for Bala Hisar, Peshawar (Khyber Pakhtunkhwa). Evidence: docs/research/bala-hisar-peshawar-pass.md.
// Tier T1 on the documented layer: OSM relation 11550518 "Qilla Balahisar" (outline), one short mapped wall way, the named ground inside, terrain.
// No plan, survey or dated gate position was found; a labelled constructed layer is drawn from the few written descriptions only.
import { levelInlandWaters, carryOver, bastionRing, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Bala Hisar, Peshawar, Khyber Pakhtunkhwa. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan or survey.',
  'Base: data/traces/bala-hisar-peshawar.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain, so the mound is smoothed).',
  'The outline is OSM relation 11550518 (Qilla Balahisar, about 245 x 285 m); one short OSM wall way (838387557) is kept as mapped; no gate is mapped.',
  'Constructed layer (eras 1834, 1849 and today, tinted): rampart on the mapped outline, a few round corner/flank bastions, one gate where the mapped "Restricted access" road meets the outline. Heights are assumptions with their rule stated.',
];

const segHit = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0]; if (Math.abs(den) < 1e-9) return null; const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + r[0] * t, a[1] + r[1] * t] : null; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Qilla Balahisar outline · mapped (OSM relation 11550518)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('bala-hisar-peshawar: levelInlandWaters skipped', e.message); }

  // gate: where the mapped "Restricted access" road (OSM ways 320948609, 320948608, 320948467) first crosses the outline
  let GATE = null;
  const rd = ['road-33', 'road-32', 'road-31'].map((i) => T.elements.find((e) => e.id === i)).filter(Boolean);
  outer: for (const r of rd) for (let i = 0; i < r.path.length - 1; i++) for (let j = 0; j < O.poly.length; j++) {
    const q = segHit(r.path[i], r.path[i + 1], O.poly[j], O.poly[(j + 1) % O.poly.length]);
    if (q) { GATE = [+q[0].toFixed(1), +q[1].toFixed(1)]; break outer; }
  }

  const ALL = ['1834', '1849', 'today'];
  const SRC = 'Wikipedia "Bala Hissar, Peshawar", ancient-history-sites.com "Bala Hisar Fort" and Express Tribune "Bala Hissar: The Red Keep" (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 11, src: 'inferred', note: 'no height is given for Bala Hisar; 11 m is about the 12 yards a Dawn article gives for the security walls of Jamrud fort (1836-37), which that article says resembled Bala Hisar' },
      name: 'Rampart on the mapped outline · schematic, 11 m assumed by analogy', basis: `${SRC}: the Sikhs rebuilt the fort from 1834 and the British replaced the outer mud walls with brick in 1849. No wall circuit is mapped, so the rampart follows the OSM fort outline, which is a boundary and not a survey.` },
    ...bastionRing({ path: O.poly, spacing: 75, r: 6, h: 12, hNote: 'assumed a little above the 11 m rampart', eras: ALL, avoid: GATE ? [[...GATE, 35]] : [],
      basis: `${SRC}: no bastion is described. The Dawn article says Jamrud, resembling Bala Hisar, had cannon-bearing watch towers on its walls; regular round bastions are an analogy, with spacing and positions chosen on the map, not evidence.` }),
  ];
  if (GATE) {
    T.constructed.push({ id: 'c-gate-1', kind: 'gate', wall: 'c-wall', at: GATE, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Gate · schematic opening at the mapped access road', basis: `${SRC}: a marble inscription of 1834 sits above an arched gate of the main courtyard. Which gate that is, is not documented; a 5 m opening is cut where the mapped "Restricted access" road (OSM) meets the outline so the schematic fort can be entered.` });
    T.constructed.push(...gateTowers({ wallPath: [...O.poly, O.poly[0]], gateAt: GATE, id: 'c-gtower-1', r: 4.5, h: 13, hNote: 'assumed a little above the rampart', gap: 8, eras: ALL,
      basis: `${SRC}: an arched gate of the main courtyard is named in the written sources but not placed. This pair stands where the mapped access road meets the outline, a guess at one gate approach.` }));
  }

  // historic eras: only the mapped outline is carried back
  T.diffs ||= {};
  carryOver(T, '1834', ['outline'], { note: 'the present mapped outline assumed unchanged since the Sikh rebuilding; no earlier plan was found' });
  carryOver(T, '1849', ['outline'], { note: 'the present mapped outline assumed unchanged since the British rebuilding of the outer walls; no plan was found' });

  T.eras = [
    { id: '1834', year: '1834', label: 'Sikh citadel (Samir Garh)', short: 'Sikh 1834', lens: 'none',
      summary: 'After the Sikh victory at Nowshera (1823) the Durrani residence was razed; Hari Singh Nalwa began rebuilding and the work is dated 1834 by an inscription, with the fort named Samir Garh. One source says the new walls were adobe.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: rampart, bastions and one gate from written descriptions.',
      conjecture: 'No plan or early view was read. Wall line, heights, bastion count and gate positions are assumptions. Not drawn: the Durrani court, audience hall, zenana and gardens (destroyed by the Sikhs, no position), the Sikh-era interior buildings, and any moat (a possible old Bara channel is only an interpretation).',
      sources: [], facts: [`${SRC}: Sikh forces took Peshawar in 1823 and razed the Durrani court; an 1834 marble inscription (Vikram Samrat 1891) over an arched gate praises Ranjit Singh; the earlier large surrounding wall was not rebuilt and the new work was adobe.`] },
    { id: '1849', year: '1849', label: 'British outer walls', short: 'British 1849', lens: 'none',
      summary: 'After the First Anglo-Sikh War the East India Company rebuilt the outer walls in 1849; a newspaper account says the earlier mud outer walls were replaced with brickwork.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: the same schematic circuit, now read as brick.',
      conjecture: 'The 1849 wall line is not documented and is not drawn from any source; the mapped outline is reused. Heights and gates as in 1834.',
      sources: [], facts: [`${SRC}: the British East India Company rebuilt the outer walls in 1849; mud outer walls were replaced by brick.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the fort outline, one short wall way and the ground inside. The fort is the Frontier Corps headquarters with a museum; public access is restricted.',
      basis: 'OSM ways and relations inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates and interior buildings; wall heights; the extent of the Frontier Corps enclosure.',
      sources: [], facts: [`${SRC}: the Frontier Corps has held the fort since 1948 and a museum of the corps is inside; the provincial government has sought to open it to visitors.`] },
  ];
}
