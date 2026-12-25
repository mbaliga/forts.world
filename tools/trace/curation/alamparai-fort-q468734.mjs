// Curation for Alamparai Fort (Kadapakkam, Chengalpattu district), Tamil Nadu. Evidence: docs/research/alamparai-fort-q468734-pass.md.
// Tier T1 (OSM outline only; no plan found). A labelled constructed layer is drawn from the few written descriptions.
// The outline is OSM way 555491612 (historic=ruins, Q468734, about 3.9 ha); the mapped archaeological-site zone (way 1309212562) is a subset of it and is dropped as a duplicate.
import { levelInlandWaters, carryOver, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Alamparai Fort (Alambarai Kottai), Kadapakkam, Chengalpattu district, Tamil Nadu. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/alamparai-fort-q468734.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'The outline is OSM way 555491612 (historic=ruins, Q468734, five vertices, about 3.9 ha; Wikipedia gives about 15 acres = 6.1 ha, so the mapped ring covers only part of the site or the sea has taken some).',
  'Constructed layer (eras 1735, 1750; tinted): rampart on the mapped outline, a central mausoleum and a seaward watch tower as the written descriptions name them. Heights are assumptions with their rule stated. The 100 m dockyard is not drawn (no position).',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Alamparai Fort outline · mapped (OSM way 555491612)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('alamparai: levelInlandWaters skipped', e.message); }
  // the archaeological-site zone repeats the outline (a sub-area of it): drop it as a duplicate
  T.elements = T.elements.filter((e) => e.id !== 'zone-8');

  const sea = h.byId('sea-0'); if (sea) { sea.unreachableOk = true; sea.unreachableNote = 'open sea east of the fort; not walkable.'; }
  const P = O.poly, n = P.length;
  const mc = [+(P.reduce((s, p) => s + p[0], 0) / n).toFixed(1), +(P.reduce((s, p) => s + p[1], 0) / n).toFixed(1)];
  const east = P.reduce((b, p) => (p[0] > b[0] ? p : b), P[0]); // seaward-most vertex (sea lies east)
  const ERAS = ['1735', '1750'];
  const WIKI = 'Wikipedia "Alamparai Fort"; TN Archaeology Dept "Alambarai Fort" (tnarch.gov.in); The News Minute 2019 feature';

  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: P, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ERAS, h: { v: 8, src: 'inferred', note: 'sources say only "tall walls" of brick and lime; no height is given, so 8 m is a rule-of-thumb for a coastal brick fort wall' },
      name: 'Brick rampart on the mapped outline · schematic, 8 m assumed', basis: `${WIKI}: brick and lime fort with tall walls, held by Nawab Dost Ali from about 1735 and given to the French in 1750. No wall line is mapped, so the rampart follows the OSM outline, which is a site boundary and not a survey.` },
    { id: 'c-mausoleum', kind: 'building', poly: rectAt(mc, 9, 9, 0), roof: 'domed', domes: [[mc[0], mc[1], 3]], arches: true, merlon: false, unreachableOk: true, unreachableNote: 'a solid schematic block with no door drawn; look at it from the courtyard.', src: 'inferred', ev: 'schematic', conf: 0.1, eras: ERAS, h: { v: 7, src: 'inferred', note: 'no height given; 7 m assumed for a small domed tomb block, below the 8 m rampart' },
      name: 'Central mausoleum · schematic, 7 m assumed', basis: `Wikipedia "Alamparai Fort": the fort has a central mausoleum. Its true position and size are not documented; it is placed at the centroid of the mapped outline as a 9 m square with one dome.` },
    { id: 'c-watchtower', kind: 'tower', at: east.map((v) => +v.toFixed(1)), r: 3.5, h: { v: 12, src: 'inferred', note: 'no height given; 12 m assumed so the tower stands clear of the 8 m rampart and gives the wide sea view the sources mention' }, merlon: true, unreachableOk: true, unreachableNote: 'a solid schematic tower; the brick stair the sources mention is not drawn.', src: 'inferred', ev: 'schematic', conf: 0.1, eras: ERAS,
      name: 'Watch tower · schematic, 12 m assumed', basis: `Wikipedia "Alamparai Fort" and The News Minute 2019: a watch tower with wide views survives, with brick steps. Its position is not documented; it is put at the seaward-most vertex of the mapped outline as a guess.` },
  ];

  // historic eras: only the mapped outline, carried back (inferred); everything else is modern or undated
  const keep = ['outline'];
  for (const id of ERAS) carryOver(T, id, keep, { note: 'the present mapped outline assumed unchanged since the 18th century; no plan was found' });

  T.eras = [
    { id: '1735', year: '1735', label: "Dost Ali's coastal fort", short: 'Arcot 1735', lens: 'none',
      summary: 'A brick-and-lime coastal fort and port of the Nawab of Arcot, Dost Ali Khan: tall walls, a central mausoleum, a watch tower, a dockyard running about 100 m into the sea and a mint.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'Sources disagree on the founding (late 17th century, or 1735-1740). No plan or early view was read. Wall line, heights, tower and mausoleum positions are assumptions. Not drawn: the dockyard (no position, now partly under the sea), the mint, the gate and its flanking stairs (no position).',
      sources: [], facts: [`${WIKI}: held by Nawab Dost Ali by 1735; a mint and a trade in cloth, salt and ghee are recorded; the dockyard was about 100 m long.`] },
    { id: '1750', year: '1750', label: 'French hands', short: 'French 1750', lens: 'none',
      summary: 'In 1750 Subedar Muzaffar Jung gave the fort to Dupleix for French help. The works are drawn as in the first era because no source describes any French change.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer repeats the earlier schematic fort.',
      conjecture: 'No French alteration, garrison layout or plan was found, so none is drawn. In 1760 the British under Coote took and demolished the fort and dockyard; that destruction is not shown as a separate era.',
      sources: [], facts: [`${WIKI}: transferred to the French (Dupleix) in 1750; captured and demolished by the British in 1760.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The ruin as OpenStreetMap maps it now on Terrarium terrain. Walls are broken and overgrown, the sea and the 2004 tsunami have taken parts, and only a few cannons survive.',
      basis: 'OSM outline, road, lake, canal and coastline inside the window; Terrarium DEM.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates, tower and mausoleum; wall heights; how much of the fort is now under the sea.',
      sources: [], facts: [`${WIKI}: in ruins, damaged by the 2004 tsunami; the Tamil Nadu archaeology department controls the site.`] },
  ];
}
