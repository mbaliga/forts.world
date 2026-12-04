# Purana Qila (Old Fort), Delhi: research pass (2026-12-05, daily run)

## Base trace problem (read first)
The auto base trace `data/traces/purana-qila.trace.json` takes as its "outline" OSM way 545405140, the **Purana Qila Baoli**, a stepwell about 20 x 28 m (reaches ~14 m from the origin). It is not the fort. The fort circuit is mapped as OSM way 973075081 (historic=castle, 111 vertices) and way 973075080 (city wall, same course), about 650 x 700 m, spanning x -339..318 m and y -327..362 m from the origin. The terrain grid is only +-200 m (41 x 41 cells at 10 m), so most of the circuit, the Humayun Darwaza (119, -259), the Talaqi Darwaza (-264, 279), the Sher Shah Suri Gate (OSM, ~-514, -61, outside the circuit) and Old Fort Lake (x -386..-251) lie outside it. A re-centred base trace is needed: centre about (-10, 16) m from the present origin (28.6093 N, 77.2442 E), half-width about 400 m.

## Mapped (OSM / terrain)
Baoli; Sher Mandal (way 233262400, octagon about 17 m across); Qila-i-Khuna Mosque (370569205, about 20 x 52 m); Bada Darwaza (370944284, spans x -216..-174, clipped at the grid edge to x >= -196); city-wall line 973075080 (clipped to +-196 m, giving the runs inside the grid); roads and unnamed buildings. The zone way 973075081 was dropped (hangs outside the grid). Terrain: Terrarium z15, 198 to 225 m.

## Written sources read
- Incredible India, "Purana Quila": https://www.incredibleindia.gov.in/en/delhi/delhi/purana-quila (walls nearly 1.5 km, 18 m high; Bara Darwaza west; Humayun Gate south; Talaqi "forbidden"; mosque 1541 with one dome; Sher Mandal double-storied octagon; attributes it to Babur, which conflicts with Archnet).
- ancient-history-sites.com, "Purana Qila: The Sixteenth-Century Citadel of Delhi": https://www.ancient-history-sites.com/?p=175984 (walls ~18 m, ~1.5 km; three arched gateways, each two-storey sandstone with large semicircular towers; mosque 1541, prayer hall 51.20 x 14.90 m, five horseshoe-arched entrances, one dome, five mihrabs; Sher Mandal two-storey red sandstone octagon with eight-pillared chhatri; lake outside; founded 1538; ASI seasons).
- World Monuments Fund, "A Walk Around Purana Qila": https://www.wmf.org/node/15826 (walls up to 20 m, about 4 m thick, over a mile round, rubble and dressed stone, three gates).
- Archnet, "Purana Qil'a": https://archnet.org/sites/2541 (Humayun began 1533; Sher Shah completed the walls and built Sher Mandal and the mosque near the west gate).
- Delhi Tourism, "About Delhi": https://delhitourism.gov.in/tourist_place/purana_quila.html (circuit "nearly two kilometres", merlons, three gates flanked by bastions, Talaqi north, Humayun south, wide moat once linked to the Yamuna).
- Not read: Wikipedia "Purana Qila" / "Din Panah" (https://en.wikipedia.org/wiki/Din_Panah): WebFetch returned PROVENANCE_REQUIRED (permission not answered); the wikipedia.com address redirected there. Recorded as blocked.

## Documented facts (as read)
Founding 1538 (Incredible India, ancient-history-sites) or work begun 1533 (Archnet): conflict kept. Wall about 18 m (up to 20 m) high, about 4 m thick, 1.5 km (some pages say nearly 2 km or "over a mile"): length figures disagree. Mosque 1541, hall 51.20 x 14.90 m. Gate names and directions as above.

## Inferred
The mapped wall line is assumed unchanged since 1538 (historic eras carry back only mapped lines, marked inferred). A uniform 18 m wall height, the heights of the gate, Sher Mandal and mosque, and the dome position are assumptions.

## Plans and images found
- data/plans/search/purana-qila.json (Commons search). "File:Site Plan - Old Fort - New Delhi 2014-05-13 2780.JPG", Biswarup Ganguly, CC BY 3.0 (photo of the on-site plan board, 6016 x 4000): download failed with HTTP 429 (data/plans/purana-qila/manifest.json), so it was not read or registered. **Lead:** retry the download; if it shows the wall, gates and named buildings it could be registered to OSM (three common points: the three gate buildings and Sher Mandal) for T2 (partial).
- "File:Site Plan of Purana Qila (01)/(02).jpg", Moheen Reeyad, CC BY-SA 4.0: not used (share-alike, no pixels shipped, not downloaded).
- Other search entries were not used.

## Constructed layer basis
Rampart pieces on the clipped mapped wall line (18 m, 4 m thick, merlons: Incredible India, ancient-history-sites, WMF); Bara Darwaza block on the clipped mapped gate footprint (14 m assumed, two storeys per ancient-history-sites); Sher Mandal on its mapped octagon (12 m assumed, chhatri); mosque on its mapped footprint (10 m assumed, one dome, five arches). Eras: 1538 (rampart, west gate), 1541 (adds mosque and Sher Mandal), today. All named "schematic", conf 0.2.

## Not drawn and why
Humayun Darwaza, Talaqi Darwaza, bastions along the wall (no count read), the flanking semicircular gate towers (outside the grid), lake and moat (outside the grid, Delhi Tourism and ancient-history-sites disagree on the moat), Sher Shah Suri Gate (OSM, outside the circuit), the Yamuna, interior palaces and houses, excavated levels.

## Missing evidence for T2
A registered plan (the CC BY 3.0 site-plan board photo), the base trace re-centred on the fort so the whole circuit and the other two gates fit, measured wall and gate heights, bastion positions, Sher Mandal height.

## Sources
OSM (ODbL) data/geometry/purana-qila; Terrarium (AWS Open Data); pages listed above.
