// Curation for Lohagarh Fort, Bharatpur, Rajasthan. Evidence and gaps: docs/research/lohagarh-pass.md.
// Tier T1 on the documented layer (OSM fort outline, two mapped wall lines, the mapped gate marker, terrain); a labelled constructed layer is drawn from written descriptions only.
// No plan could be registered: the three public-domain Commons plans were not downloaded (HTTP 429), so they stay leads.
import { carryOver, bastionRing } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Lohagarh Fort, Bharatpur, Rajasthan. Auto-T1 trace with light curation, tier T1 (outline and two mapped wall lines); T2 is blocked on a plan (three Commons plans found but not downloaded).',
  'Base: data/traces/lohagarh.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the moat and scarps are smoothed).',
  'Mapped: fort outline OSM way 184283578, two open wall ways 567198202 and 567199758 that start either side of the mapped south gate (city_gate node 2784872334), a mapped "fort gate" building, the Kamra/museum and Kishori Mahal footprints. The Sujan Ganga moat relation is not in the trace; the far canal way 759336526 lies wholly outside the terrain grid and is dropped.',
  'Constructed layer (eras 1732, 1805, today, tinted): mud rampart on the two mapped wall lines, semicircular bastions at assumed spacing, towers at the mapped south gate (Chowburja), Kamra Khas and Kishori Mahal on their mapped footprints. Heights are assumptions with their rule stated.',
];

export default function curate(T, h) {
  // the canal way is entirely outside the terrain grid: it would hang in the air
  h.remove('waterway-72');
  h.byId('outline').name = 'Fort area outline · mapped (OSM way 184283578)';
  h.byId('wall-37').name = 'Wall line A · mapped (OSM way 567198202)';
  h.byId('wall-50').name = 'Wall line B · mapped (OSM way 567199758)';
  h.byId('marker-1').name = 'South gate · mapped city_gate node (OSM 2784872334)';
  h.byId('building-40').name = 'Fort gate · mapped building footprint (OSM way 567199748)';
  h.byId('building-11').name = 'Bharatpur Museum · mapped footprint (OSM way 273652356)';
  h.byId('building-62').name = 'Kishori Mahal · mapped footprint (OSM way 567201607)';

  const A = h.byId('wall-37'), B = h.byId('wall-50'), G = h.byId('marker-1').at;
  const ALL = ['1732', '1805', 'today'], LATE = ['1805', 'today'];
  const WV = 'Wikipedia "Lohagarh Fort", Wikipedia "Siege of Bharatpur (1825-1826)", Jatland "Lohagarh Fort" (all secondary)';
  const wallH = { v: 30, src: 'inferred', note: 'Jatland gives a main wall about 100 ft (30 m) high and 30 ft thick with only the face in stone and brick; the same page gives a conflicting 25 ft outer town wall, so 30 m is the upper reading of one secondary account' };

  T.constructed = [
    ...[['a', A, 'A'], ['b', B, 'B']].map(([k, W, L]) => ({ id: `c-wall-${k}`, kind: 'wall', path: W.path, closed: false, thick: 9, merlon: false, stands_for: W.id, replaces: [W.id], src: W.src, ev: 'schematic', conf: 0.15, eras: ALL, h: wallH,
      name: `Mud rampart ${L} on the mapped wall line · schematic, 30 m assumed`,
      basis: `${WV}: the fort wall was earth (mud) with a stone and brick face that absorbed shot; one account gives about 100 ft high and 30 ft (9 m) thick. Drawn on mapped wall way ${W.src.replace('osm:way/', '')}; the real height and which stretches survive are not documented.` })),
    ...[['a', A], ['b', B]].flatMap(([k, W]) => bastionRing({ path: W.path, closed: false, spacing: 75, r: 6.5, h: 32, hNote: 'assumed a little above the 30 m wall', idPrefix: `c-bastion-${k}`, eras: ALL, avoid: [[G[0], G[1], 30]],
      basis: `${WV}: the fortress was ringed by semicircular bastions of sun-baked clay (35 in the whole circuit by 1825, per Wikipedia). Spacing along the mapped wall lines is regular and assumed; individual positions are not evidence.` })),
    ...[[-1, 'A'], [1, 'B']].map(([s, L]) => { const p = s < 0 ? A.path[0] : B.path[0]; return { id: `c-chowburja-${L.toLowerCase()}`, kind: 'tower', at: p, r: 3.5, h: { v: 33, src: 'inferred', note: 'assumed a little above the wall and bastions' }, top: 'chhatri', merlon: true, src: 'osm:node/2784872334', ev: 'schematic', conf: 0.15, eras: ALL,
      name: `Chowburja gate tower ${L} · schematic, 33 m assumed`,
      basis: `${WV}: the south gate is the Chowburja ("four bastions"). It is drawn at the two ends of the mapped wall lines either side of the mapped city_gate node; only two of the four bastions are drawn because their positions are not documented. The passage is left open.` }; }),
    { id: 'c-kamra-khas', kind: 'building', poly: h.byId('building-11').poly, src: 'osm:way/273652356', ev: 'schematic', conf: 0.2, eras: ['today'], roof: 'flat', arches: true, merlon: true, h: { v: 10, src: 'inferred', note: 'assumed three storeys of 3.2 m; no height is given' }, unreachableOk: true, unreachableNote: 'a solid schematic mass with no door drawn; the mapped footprint has no mapped entrance.',
      name: 'Kamra Khas palace (now museum) · schematic, 10 m assumed',
      basis: 'Jatland "Lohagarh Fort" (secondary): Kamra Palace once held the armoury and treasury and is now a government museum. Placed on the OSM "Bharatpur Museum" footprint, which is an assumption that it is that building.' },
    { id: 'c-kishori-mahal', kind: 'building', poly: h.byId('building-62').poly, src: 'osm:way/567201607', ev: 'schematic', conf: 0.2, eras: ['today'], roof: 'flat', arches: true, h: { v: 7, src: 'inferred', note: 'assumed two storeys of 3.2 m' }, unreachableOk: true, unreachableNote: 'a solid schematic mass with no door drawn; the mapped footprint has no mapped entrance.',
      name: 'Kishori Mahal · schematic, 7 m assumed',
      basis: 'Wikipedia and Jatland "Lohagarh Fort" (secondary) name Kishori Mahal among the fort monuments. Placed on its OSM footprint (4 nodes); its date and form are not documented.' },
  ];

  const keep = ['outline', 'wall-37', 'wall-50', 'marker-1'];
  carryOver(T, '1732', keep, { note: 'mapped fort lines assumed unchanged since the 1732 founding; no earlier plan was read' });
  carryOver(T, '1805', keep, { note: 'mapped fort lines assumed unchanged since the 1805 siege; no plan of the siege time was read' });

  T.eras = [
    { id: '1732', year: '1732', label: "Suraj Mal's mud fort", short: 'Founding 1732', lens: 'none',
      summary: 'The fort Maharaja Suraj Mal commissioned in 1732: a thick earth wall with semicircular bastions, a very wide moat that could be flooded from a lake, and a south gate (Chowburja).',
      basis: 'Documented layer: only the mapped outline, wall lines and gate marker, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or survey was read. Wall height, bastion count and spacing, and the south gate form are assumptions. Not drawn: the moat (its relation is not in the trace; accounts give conflicting widths), the north Ashtadhatu gate (no mapped position), Jawahar Burj and Fateh Burj (no position), the outer town wall and the two bridges.',
      sources: [], facts: ['Wikipedia "Lohagarh Fort": fort commissioned by Maharaja Suraj Mal in 1732.', 'Jatland "Lohagarh Fort": outer mud walls about 7 km long, built over about eight years.'] },
    { id: '1805', year: '1805', label: "Lord Lake's siege", short: 'Siege 1805', lens: 'none',
      summary: 'The fort that held out against Lord Lake from January to February 1805: the mud wall and bastions absorbed shot, and the defenders flooded the ground from a reservoir.',
      basis: 'Same carried-back mapped lines as 1732. The 1805 view adds nothing drawn beyond the 1732 walls: no plan of the siege was read.',
      conjecture: 'Fateh Burj (raised after the 1805 failure) and Jawahar Burj (1765) are named in the sources but their positions are not documented, so neither is drawn. Flooding and the siege works are not drawn.',
      sources: [], facts: ['Wikipedia "Lohagarh Fort": British forces under Lord Lake attacked in January and February 1805 and failed in four attempts to storm.', 'Jatland: Lake besieged from 7 January; British losses about 3,200 killed and wounded.', 'Wikipedia "Siege of Bharatpur (1825-1826)": the defenders flooded the surroundings from a reservoir in 1805; Combermere took the reservoir first in 1825 and stormed the fort on 18 January 1826 through breaches and mines.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now: fort area, two wall lines, the south gate marker, the museum and Kishori Mahal footprints, on Terrarium terrain. The fort sits inside the living city of Bharatpur.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. After 1826 the British broke down the outer mud walls (Jatland), so the present wall lines are not the siege-time circuit. Missing: a plan with the wall circuit and both gates, the moat geometry, wall heights.',
      sources: [], facts: ['Jatland: after 1826 the British took over the fort and broke down its outer mud walls; parts of the inner walls survive.', 'Wikipedia "Lohagarh Fort": the moat is a Monument of National Importance.'] },
  ];
}
