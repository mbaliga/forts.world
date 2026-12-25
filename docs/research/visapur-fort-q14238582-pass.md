# Visapur Fort (Malavli, Pune district, Maharashtra): research pass 2026-12-05

Tier reached: T1 on the documented layer plus a schematic constructed layer. No plan was found or registered.

## Mapped (OSM / terrain)
- Base trace `data/traces/visapur-fort-q14238582.trace.json`: terrain grid only +-200 m (81 x 81 cells, 5 m) around the trace origin (18.72206 N, 73.48906 E).
- The "outline" is OSM way 42790718, tagged only `historic=ruins`: a 30 x 12 m ruin at the origin. OSM does not say which building. It is not the fort boundary.
- OSM node 9197072318 "Visapur Fort" (`historic=fort`) is at about (-8, -135) m.
- OSM way 42790050 is a long wall line (~2.5 km circuit, 476 vertices) spanning roughly x -583..827, y -585..354 m, so mostly outside the grid. Three runs lie inside the grid (A south ~30 m, B west ~150 m, C north-east ~40 m) and are kept; the rest is dropped.
- Also kept: a small building (way 42790717), three reservoir zones near (100, 100), a waterway and clipped paths (ways 1395123182-4).
- The base trace misses the fort: re-centre on the plateau and use a radius of about 1.5 km so that the whole wall circuit and both gates are inside the terrain grid.

## Written sources read
- Wikipedia, "Visapur Fort", https://en.wikipedia.org/wiki/Visapur_Fort
- Ancient History Sites, "Visapur Fort: A Maratha Hill Fort in Maharashtra", https://www.ancient-history-sites.com/?p=122683
- Durgbharari, "Visapur", https://durgbharari.in/visapur/

## Documented facts (as the sources state them)
- Built 1713-1720 by Balaji Vishwanath, the first Peshwa (Wikipedia, ancient-history-sites). durgbharari says Kanhoji Angre took it in 1713 and that Balaji Vishwanath likely built the present works about 1720: sources differ slightly.
- Elevation 1,084 m (Wikipedia); durgbharari gives conflicting feet figures in header and text. Larger and higher than Lohagad, on the same plateau.
- Walls of stone, winding; about 3 ft thick on moderate slopes; a dry-stone parapet where the plateau ends in a cliff; towers on the west face (Wikipedia). durgbharari: western wall about 1 km long, 8-10 ft wide, from the Delhi Gate to the Gaimukh pass, with semicircular bastions, loopholes and walkways; a north-west bastion with a large cannon; a north-east circular gun platform.
- Gates: Wikipedia says the north (Konkan) and south (Deccan) gateways were blown up by the British and two massive bastions flank the ruined central gate. durgbharari names a Delhi Gate (north) and a Konkan Gate (south), both wrecked by British guns. The sources disagree on which gate is which.
- 4 March 1818: British forces attacked and occupied Visapur and used it to bombard Lohagad (all three).
- Inside: rock-cut cisterns (some with Brahmi inscriptions), caves, a "Peshwa's palace" ruin, a sadar, a citadel on two hillocks, Hanuman carvings and temples, a Mahadev shrine, a large tank with a Maruti temple, an iron gun (Wikipedia, durgbharari).

## Inferred
- The mapped wall line is assumed to be the Peshwa-era wall (carried back as inferred in 1720 and 1818).
- The southern gate is placed where the mapped path (OSM way 1395123182) from the south meets wall run A at about (118, -191) m. That this path is the Konkan approach is an inference.
- All heights, bastion spacing and count.

## Plans and images found
- `data/plans/search/visapur-fort-q14238582.json` and `data/plans/visapur-fort-q14238582/` do not exist. No plan was registered. Wikipedia lists a Commons image (File:Visapur Fort Pune Maharashtra.jpg, seen only as a search hit, licence not checked); it was not used.

## Constructed layer basis
- Rampart (4 m, 3 m thick) on the three mapped wall runs; heights are assumed (sources say only that it is high on gentle slopes and a parapet at cliffs).
- Semicircular bastions (r 5 m, h 6 m) every 45 m along the west run B only, from durgbharari's description of the western wall.
- A 4 m gate cut in run A, with a pair of towers in 1720 and 1818 only (gates destroyed after 1818). All flagged schematic.

## Not drawn and why
North (Delhi) gate, citadel, Peshwa's palace, sadar, cisterns, caves, tanks, temples, Hanuman carvings, guns: no source position inside the grid, and the OSM ruin at the origin is not identified with any of them. The remaining ~2 km of wall is outside the terrain grid.

## Missing evidence for T2
A survey plan or ASI plan of the plateau; a wider terrain trace; OSM gate positions; a dated photograph or elevation for wall heights.

## Sources
The three pages above; OpenStreetMap contributors (ODbL); Terrarium terrain tiles (AWS Open Data).
