# Chandragiri Fort (Tirupati district, Andhra Pradesh): research pass

Daily run 2026-12-05. Id `chandragiri`. Tier reached **T1 + constructed (schematic)**, status `needs-recentre`. Not the Kerala fort (`chandragiri-fort-q3520635`, untouched). Curation: `tools/trace/curation/chandragiri.mjs`; levels `src/levels/chandragiri-t1.js`, `src/levels/chandragiri-hand.js` (re-exports the old makeFort scene from `pennar-chandragiri.js`).

## Mapped (OSM/terrain)
- The base trace (`data/traces/chandragiri.trace.json`) is centred on OSM way 1066683872, "Raja Mahal" (historic=castle, castle_type=palace), an irregular footprint about 50 x 17 m at the origin (13.58246 N, 79.30476 E). The grid is only +-200 m (about 400 m square), terrain 208-287 m (Terrarium z15, ~30 m source).
- It holds the palace, an OSM node "Chandragiri Fort" (historic=fort) at (57, 63) m, roads, and two unnamed buildings about 150 m east (one tagged place_of_worship, ~70 x 35 m; not named in any source, so not identified as the Rani Mahal or a temple).
- The only mapped wall (OSM way 1066689361, ~1.2 km, x -651..543, y -351..-175 m) lies almost wholly outside the grid, to the south and south-west; it is dropped. So **the trace misses the fort circuit**: it is a palace-area trace, not a fort trace. Roads are clipped to the grid.
- Re-centred trace needed: centre about 13.5802 N, 79.3043 E (about 250 m south, 50 m west of the origin), radius about 700 m, so the wall, hill and both palaces fall inside.

## Written sources read
- Wikipedia, "Chandragiri Fort, Andhra Pradesh" (https://en.wikipedia.org/wiki/Chandragiri_Fort,_Andhra_Pradesh), read 2026-12-05.
- Live History India, "Chandragiri: The Last Capital of the Vijayanagara Empire" (https://livehistoryindia.com/story/places/the-last-capital-of-vijayanagara).
- The News Minute, "Photo Essay: Chandragiri - where the Vijayanagara empire breathed its last" (https://www.thenewsminute.com/article/photo-essay-chandragiri-where-vijayanagara-empire-breathed-its-last-46627).
- Search also returned Britannica "Chandragiri", Incredible India, indianculture.gov.in and others; not fetched. No refusals.

## Documented facts (secondary)
- Built about 1000 CE (infobox: 11th century) under the Yadavaraya line; granite and lime mortar; rectangular bastions and a steep moat (Wikipedia).
- Taken by Vijayanagara in 1367 (Wikipedia); capital moved here from Penukonda after Golconda attacks (Live History India gives 1596; Wikipedia no year); 1639 land grant for Fort St George signed by Sriranga Raya (both); Golconda annexed it 1646, then Mysore (Wikipedia).
- Two carved-pillar gateways about 1 km apart; an inner enclosure with lower and upper fort; moat filled by rain; a reservoir at the foot of a granite hill (Live History India, News Minute).
- Raja Mahal: three storeys, central durbar hall, Hindu and Islamic influences, stone, brick and lime mortar with no timber, Dravidian-style crowning towers; now an ASI museum. Rani Mahal: smaller, flat roof, commanders' quarters per inscriptions (Wikipedia), commandant's residence (Live History India); now an ASI museum. Eight temples inside the fort.
- No dimensions, wall heights or gate positions appear in any page read.

## Inferred
- Era 1639 carries the mapped Raja Mahal outline back unchanged (inferred; no earlier plan).

## Plans and images found
- Commons search (`data/plans/search/chandragiri.json`), none downloaded or traced: "Chandragiri Fort - ASI Fort plan.jpg" (SnapMeUp, CC BY-SA 4.0: upper and lower fort plan; not traceable under the licence rules), "ASI Information Board.jpg" and "ASI plaque.jpg" (SnapMeUp, CC BY-SA 4.0), Imperial Gazetteer of India vol. 14 (Hunter, public domain; not read). No plan registered; T1 only.

## Constructed layer basis
- Raja Mahal on its OSM outline as a schematic block, 12 m assumed (three storeys at 4 m, rule stated), arched openings after the Indo-Saracenic description. Solid, `unreachableOk`.
- Eras: 1639 (Vijayanagara seat, Fort St George grant) and today.

## Not drawn and why
- Rampart, bastions, moat, gates, lower/upper fort, Rani Mahal, temples, reservoir: no mapped line or position inside the grid, and no source position. Gate towers need a tie to a mapped gate; none exists.

## Missing evidence for T2
- Re-centred trace (above); a registered plan (the ASI plan is CC BY-SA, so needs a licence-clean copy or an ASI/state survey); gate and Rani Mahal positions; wall and palace heights.

## Sources
OpenStreetMap contributors (ODbL); Terrarium terrain tiles per AWS Open Data; pages listed above.

## Earlier passes
`docs/research/chandragiri-pass.md` previously held the Kasaragod (Kerala) Chandragiri note (id `chandragiri-fort-q3520635`, T1, 2026-11-14: OSM way 799197980, 204 x 237 m outline, 17th-century Keladi Nayaka fort, laterite walls, eight bastions, no plan). It concerns a different fort and is summarised here only so it is not lost; its full text is in git history and the Kerala curation file is unchanged.

## Addendum 2026-12-15 (identity warning)
The ledger row chandragiri-fort-q3520635 is the Kerala fort (Kasaragod). The Wikipedia page "Chandragiri Fort, Andhra Pradesh" is a different fort and its facts (Raja Mahal, Vijayanagara dates) must not be applied to this row. No Kerala-fort source with heights was read; no constructed layer drawn.

## Constructed layer (2026-12-18, schematic)
Sources read (secondary): Wikipedia "Chandragiri Fort, Kerala", ancient-history-sites.com, Kerala Tourism. Documented: built 17th c. by Shivappa Nayak; laterite walls, some cannon-damaged; boundary about 7.76 acres; eight bastions (round per Kerala Tourism) with gun holes, main one facing north; entrances east and west leading into a trench that surrounds the fort on three sides; tunnel at the north-east corner (Kerala Tourism puts it only "inside"); barracks. None gives a wall height, thickness or any dimension.
Drawn (eras nayak and today, `~built`): a 6 m rampart (assumed) on the mapped outline; eight bastions at regular spacing with the main one on the northernmost vertex (8 m assumed; positions otherwise not evidence); east and west openings at assumed edge midpoints.
Not drawn: the trench, the tunnel, barracks and interior ruins, gun holes, wall thickness, any later (Tipu/British) phase (no dates on the pages read).
