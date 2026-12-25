// Curation for Nuwakot Durbar (Saat Tale Durbar), Nuwakot district, Bagmati, Nepal. Evidence: docs/research/nuwakot-pass.md.
// Tier T1 on the documented layer (OSM outline way 277991688, the palace footprint way 238538626, terrain); a labelled constructed layer
// is drawn from written descriptions only. No plan was found, so no registration was attempted.
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Nuwakot Durbar (Saat Tale Durbar), Nuwakot, Bagmati, Nepal. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/nuwakot.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'Outline OSM way 277991688 (about 40 x 45 m, historic=castle); the palace footprint is OSM way 238538626 (Devanagari name "nine-storey Nuwakot palace").',
  'Constructed layer (eras 1744, 1934, today; tinted): the palace storeys on its mapped footprint, Rangamahal, Garad Ghar and the Taleju temple placed on nearby mapped footprints by their written compass bearing. No enclosure wall, bastion or gate is drawn: no source describes one.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Durbar site outline · mapped (OSM way 277991688)';
  const P = h.byId('building-4');
  P.name = 'Nuwakot palace footprint · mapped (OSM way 238538626)';

  const SRC = 'Wikipedia "Nuwakot Palace" (secondary)';
  const KP = 'Kathmandu Post, "Nuwakot palace ravaged", 10 May 2015 (news report)';
  const ALL = ['1744', '1934', 'today'];
  const OLD = ['1744', '1934'];
  const pal = (id, eras, storeys, name, basis) => ({ id, kind: 'building', poly: P.poly, roof: 'hip', replaces: ['building-4'], h: { v: +(storeys * 3.2).toFixed(1), src: 'inferred', note: `${storeys} storeys (written source) x 3.2 m assumed per storey (the default storey height of the renderer); no height is given in any source read` }, src: 'osm:way/238538626', ev: 'schematic', conf: 0.3, eras, name, basis, unreachableOk: true, unreachableNote: 'a solid schematic block with no door or stair drawn; look at it from outside' });
  const fp = (id, from, name, eras, storeys, per, basis, replaces) => ({ id, kind: 'building', poly: T.elements.find((e) => e.id === from).poly, roof: 'hip', replaces: [replaces || from], h: { v: +(storeys * per).toFixed(1), src: 'inferred', note: `${storeys} storey(s) x ${per} m assumed per storey; no height is given in the sources read` }, src: `osm:${T.elements.find((e) => e.id === from).src.replace(/^osm:/, '')}`, ev: 'schematic', conf: 0.15, eras, name, basis, unreachableOk: true, unreachableNote: 'a solid schematic block with no door or stair drawn; look at it from outside' });

  T.constructed = [
    pal('c-palace-9', ['1744'], 9, 'Saat Tale Durbar as nine storeys · schematic, 28.8 m assumed',
      `${KP}: the palace is said to have been originally nine storeys, reduced to seven after the 1934 earthquake. This single press claim conflicts with ${SRC} (seven storeys); drawn on the mapped footprint (OSM way 238538626) and flagged as uncertain.`),
    pal('c-palace-7', ['1934', 'today'], 7, 'Saat Tale Durbar seven storeys · schematic, 22.4 m assumed',
      `${SRC}: seven-storey palace (locally Sat-talle-durbar) built by Prithvi Narayan Shah after he took Nuwakot in 1744, glazed-tile roof, main door facing east, walls about 6 ft thick, plinth about 84 x 36 ft (not used: the OSM footprint is drawn instead). Ground floor for courtiers and guards, upper floors for the king, prayer, army and a prison.`),
    fp('c-rangamahal', 'building-39', 'Rangamahal (theatre annex) · schematic, position by bearing', OLD, 2, 3.2,
      `${SRC} and Nepal Traveller (Nuwakot Palace Complex): the Rangamahal annex lies south-east of the main palace. Drawn on the mapped footprint OSM way 341546823 about 50 m SE; the true site and the storey count are not documented (2 storeys assumed). ${KP}: destroyed in the 2015 earthquake, so not drawn in today.`),
    fp('c-garad-ghar', 'building-37', 'Garad Ghar (guard house) · schematic, position by bearing', OLD, 2, 3.2,
      `${SRC}: the Garad Ghar housing armed forces and ammunition lies east of the main palace. Drawn on the mapped footprint OSM way 341423908 about 70 m E; storey count unknown (2 assumed). ${KP}: destroyed in 2015, so not drawn in today.`),
    fp('c-taleju', 'building-24', 'Taleju temple · schematic, position by bearing', ALL, 5, 3.0,
      `${SRC}: a five-storey Taleju temple on a small hill north of the palace, Malla period (date unknown, possibly 15th century); the distance is given as about 150 m (Wikipedia) or about 200 m north (${KP}). Drawn on the nearest mapped footprint (OSM way 341413075, ~120 m N), so its position is a guess. Height is five tiers at 3 m assumed.`),
  ];

  // historic eras: only the mapped outline is carried back
  T.diffs ||= {};
  const KEEP = new Set(['outline', 'building-4', 'building-39', 'building-37', 'building-24']);
  for (const id of OLD) T.diffs[id] = { remove: T.elements.filter((x) => !KEEP.has(x.id)).map((x) => x.id), add: [], modify: { 'building-4': { ev: 'inferred', conf: 0.3, name: 'Mapped footprint · carried back, inferred', note: 'mapped footprint carried back, assumed unchanged' }, 'building-39': { ev: 'inferred', conf: 0.2, name: 'Mapped footprint · carried back, inferred', note: 'mapped footprint carried back, assumed unchanged' }, 'building-37': { ev: 'inferred', conf: 0.2, name: 'Mapped footprint · carried back, inferred', note: 'mapped footprint carried back, assumed unchanged' }, 'building-24': { ev: 'inferred', conf: 0.2, name: 'Mapped footprint · carried back, inferred', note: 'mapped footprint carried back, assumed unchanged' }, outline: { ev: 'inferred', conf: 0.3, name: 'Durbar site outline · carried back, inferred', note: 'the present mapped outline assumed unchanged; no earlier plan was found' } } };

  T.eras = [
    { id: '1744', year: '1744', label: 'Prithvi Narayan Shah, after the conquest', short: '1744', lens: 'none',
      summary: 'Prithvi Narayan Shah took Nuwakot in 1744 and built the palace, then moved his capital here from Gorkha; the Rangamahal annex dates to 1726 and the Taleju temple to the Malla period.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Palace storeys follow one press report of nine storeys (conflicting with the seven in Wikipedia). Heights are assumed at 3.2 m per storey. Not drawn: Bhairavi temple and Lampati, the 1795 house of Rana Bahadur Shah (NE), the stupa, the second temple 200 m south, any enclosure wall or gate: no source gives a mapped position or description for them.',
      sources: [], facts: [`${SRC}: palace completed after the 1744 conquest of Nuwakot; Lalitpur craftsmen; modelled on Kathmandu architecture; Rangamahal built 1726.`, `${KP}: originally nine storeys.`] },
    { id: '1934', year: '1934', label: 'After the 1934 earthquake', short: '1934', lens: 'none',
      summary: 'After the 1934 earthquake the palace was reduced to seven storeys, the form still called Saat Tale Durbar.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'The reduction date comes from a single news report. The state of the other buildings in 1934 is not documented; they are drawn as in 1744. Not drawn: as in 1744.',
      sources: [], facts: [`${KP}: palace reduced to seven storeys after the 1934 earthquake.`] },
    { id: 'today', year: 'Today', label: 'As mapped, after 2015', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it, on Terrarium terrain. The April 2015 earthquake damaged the palace and destroyed the Rangamahal and Garad Ghar; reconstruction is under way.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown on the documented layer. Missing: a plan, building positions for the named buildings, and the current state of the rebuilding.',
      sources: [], facts: [`${KP}: palace lightly damaged (west and south of the 2nd and 3rd storeys); Rangamahal and Garad Ghar completely destroyed; Bhairabi temple tilted.`] },
  ];
}
