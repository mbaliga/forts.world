# Lohagarh Fort, Bharatpur: research pass

Daily run 2026-12-05. Site id `lohagarh`. Tier reached **T1 + constructed (schematic)**, status `needs-plan`. Curation: `tools/trace/curation/lohagarh.mjs`; trace `src/levels/lohagarh.trace.js`; level `src/levels/lohagarh-t1.js`; the older generated scene is kept as `src/levels/lohagarh-hand.js`.

## Mapped (OSM and terrain)
- Fort area outline OSM way 184283578 (historic=castle, Q4208071), about 760 x 720 m, inside the terrain grid (-450..450 m).
- Two open wall ways, 567198202 and 567199758, that start at either side of the mapped south gate (city_gate node 2784872334, "bharatpur fort", with a mapped "fort gate" building, way 567199748, just inside). They do not close a circuit.
- Footprints: Bharatpur Museum (273652356), Kishori Mahal (567201607) and its museum part (567201613), Ganga mandir, a meadow zone, 57 road paths.
- Terrarium z15 terrain (about 30 m, 162-250 m above datum), so the moat and any scarps are smoothed.
- Not in the trace: the Sujan Ganga moat relation (2454408) and the two bridge lines. The canal way 759336526 lies wholly outside the grid and was dropped.

## Written sources read (this session)
- Wikipedia, "Lohagarh Fort", https://en.wikipedia.org/wiki/Lohagarh_Fort (secondary)
- Wikipedia, "Siege of Bharatpur (1825-1826)", https://en.wikipedia.org/wiki/Siege_of_Bharatpur_(1825%E2%80%931826) (secondary)
- Jatland, "Lohagarh Fort", https://www.jatland.com/home/Lohagarh_Fort (secondary, community encyclopedia; its figures conflict internally)
- Search also returned Britannica-style travel pages, tutorialspoint, ancient-history-sites and Lonely Planet; not read.

## Documented facts (as the sources state them)
- Commissioned by Maharaja Suraj Mal in 1732 (Wikipedia).
- Outer mud walls about 7 km long, built over about eight years; shot sank into the mud (Jatland). Combermere found a circuit of about 8 miles with 35 semicircular bastions of sun-baked clay and a dry moat about 150 ft wide and 59 ft deep that could be filled from a lake (Wikipedia, siege article).
- Jatland also gives an inner moat about 175 ft wide, a main wall about 100 ft high and 30 ft thick with only the face in stone and brick, and a conflicting 25 ft outer town wall; moat widths differ between accounts.
- Gates: Wikipedia names Ashtadhatu (north) and Chowburja (south); Jatland adds Lohiya (south) and describes two bridges over the moat. Jatland says eight bastions were built, Jawahar Burj the tallest.
- Jawahar Burj 1765 (Jawahar Singh); Fateh Burj 1805 (after the failed British siege). Kishori Mahal, Mahal Khas, Kothi Khas inside; Kamra Khas once armoury and treasury, now a museum.
- 1805: Lake attacked January-February, four assaults failed (about 3,200 British casualties per Jatland). 1825-26: Combermere's siege, breaches and mines, stormed 18 January 1826; afterwards the outer mud walls were broken down.

## Inferred
Bastion spacing, bastion radius, wall thickness drawn, all heights, and which OSM building is Kamra Khas (the "Bharatpur Museum" footprint is assumed).

## Plans and images found
Commons search (data/plans/search/lohagarh.json). Downloads failed (HTTP 429), so none was read or registered; they are leads:
- File:Plan of Bharatpur.jpg, Col. James Welsh, 1830, public domain. Best lead (a Lohagarh plan).
- File:Map of Bhurtpoor.jpg, 1845, public domain.
- File:PLAN OF BHURTPOOR.jpg, 1886, public domain.
- File:Lohagarh Fort Bharatpur by Dr. Raju Kasambe DSCN7788 (2) and (3).jpg, CC BY-SA 4.0: not used (no CC BY-SA pixels).
- Unrelated hit: Small Area Atlas of Bangladesh (not used).

## Constructed layer basis
Eras 1732, 1805 and today. Mud rampart (30 m high, 9 m thick, Jatland's figure, upper reading) on the two mapped wall lines; semicircular bastions every 75 m (r 6.5 m, 32 m) with none near the gate; two towers at the wall ends either side of the mapped south gate (Chowburja, 33 m, passage left open); Kamra Khas and Kishori Mahal masses on their mapped footprints (today only, 10 m and 7 m by storey rule). All `ev:'schematic'`, with basis and height rule in the file. Historic eras carry back only the mapped outline, wall lines and gate marker (inferred).

## Not drawn and why
Moat (not in trace, widths conflict), north Ashtadhatu gate, Lohiya gate, the other two Chowburja bastions, Jawahar Burj and Fateh Burj (no mapped positions), the bridges, the outer town wall and 8 mile circuit, flooding, the 1826 breaches, Ganga mandir and the many other buildings.

## Missing evidence for T2
A registered plan (the three Commons plans, once downloadable) giving the gates, burjs, moat and wall circuit; the moat geometry; surveyed wall heights; ASI documentation of the gates.

## Earlier passes
`docs/research/lohagarh-mapped-moat-pass.md` (left untouched) records an earlier makeFort scene rebuilt from present OSM: the fort area polygon as inner boundary of the Sujan Ganga water relation (outer water outline, level and depth unknown), the two wall ways drawn as open paths, two mapped bridge centre lines, the southern gate footprint, and generic masses on the museum and Kishori Mahal footprints. It cites the ASI inventory (ignca.gov.in/Asi_data/88329.pdf) and a Rajasthan urban report, withdrew the earlier 1805 scene as unsupported, and lists plans, topography, water surveys and dated evidence as needed.

## Sources
OpenStreetMap contributors (ODbL); Terrarium tiles (AWS Open Data); the three web pages above; Commons plan metadata (data/plans/search/lohagarh.json).
