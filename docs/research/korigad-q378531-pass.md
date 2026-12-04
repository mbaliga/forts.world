# Korigad (Koraigad), Pune district: research pass

Daily run 2026-12-05. Site id `korigad-q378531`. Tier reached **T1 + constructed (schematic)**, status `needs-plan`. Curation: `tools/trace/curation/korigad-q378531.mjs`; trace: `src/levels/korigad-q378531.trace.js`; level: `src/levels/korigad-q378531-t1.js`. No earlier scene existed for this id (no hand level).

Site identity check: trace origin 18.62077 N 73.38558 E, ledger coords 18.620278 73.386111, outline OSM name "Korighad Fort"; consistent with Korigad about 18 km south of Lonavala (Wikipedia). Same site.

## Mapped (OSM / terrain)
- Outline: OSM way 97391941 (historic=fort, name "Korighad Fort", no wikidata, no wall tags), 849 vertices, an elongated plateau-rim polygon about 4.5 km round, x -111..217 m, y -525..455 m. The terrain grid is only +-450 m, so about 100 vertices (north tail and south end) lie outside it; the constructed wall is clipped to +-440 m. Suggested base-trace radius: about 600 m.
- "Koraigad Trek Route" (OSM way 96974917) ends at the outline's east rim near (46, -28); other unnamed paths (way 96974836, 96974863, 252847475, ...) lead away, several leave the grid. Roads were clipped to their in-grid stretch; building way 1378846044 (outside the grid) was dropped.
- Three ponds (OSM ways 252848670, 252848697 "Koraigad fort pond", 252848705); levels derived from the DEM (lowest outline value), not mapped.
- Terrarium z15 terrain (about 30 m), so scarps are smoothed.

## Written sources read
- Wikipedia, "Korigad" https://en.wikipedia.org/wiki/Korigad
- Outlook Traveller, "Korigad Fort: A Monsoon-Perfect Sahyadri Trek Packed With History" https://www.outlooktraveller.com/explore-maharashtra/korigad-fort-a-monsoon-perfect-sahyadri-trek-packed-with-history (marked sponsored content; used only where it agrees with Wikipedia).
- Search also returned a Military History Fandom copy of the Wikipedia article, Wikipedia pages for neighbouring forts (Lohagad, Visapur, Tung etc.); not read. No ASI, gazetteer or journal source was returned.

## Documented facts (secondary)
Hill fort about 18 km south of Lonavala, 923 m above sea level, over 200 m above the valleys; also called Koraigad, Kumwarigad. Construction date unknown, probably before 1500. Taken into Shivaji's kingdom in 1657 with Lohagad, Visapur, Tung, Tikona. Siege by Colonel Prother began 11 March 1818 without result; on 14 March stored ammunition exploded (a loose cannonball is blamed) and the fort passed to the British. Perimeter wall described as intact, walkable for about 2 km, with bastions, gateways and parapets; a massive main gate reached by stone steps; ruins of older structures; six cannons (largest "Laxmi Toph" near the Korai Devi temple); two lakes on top; temples of Korai Devi (3 ft lamp tower), Vishnu and Shiva. Approach from Peth Shahpur, about 1 km north, by a 5 ft earthen path then steps.

## Inferred
The 1657 and 1818 outlines are the present mapped outline carried back (ev inferred). The sources describe the fort as seen today; the 1657 and 1818 constructed layers assume the same rampart.

## Plans and images found
None. `data/plans/korigad-q378531/` and `data/plans/search/korigad-q378531.json` do not exist; no Commons search was run. No plan registered, so no T2.

## Constructed layer basis
Rampart on the mapped outline, in three clipped runs (5 m assumed height: no height in sources; assumption for a hill-fort curtain), round bastions every 140 m (4 m radius, 7 m), a main gate with two flanking towers (8 m) where the Koraigad Trek Route reaches the rim, about 14 m from its end. Wikipedia and Outlook Traveller describe bastions and a massive gate but give no count, form, position or dimension, so all of those are schematic. Eras: 1657 (Shivaji), 1818 (British siege), today.

## Not drawn and why
Korai Devi, Vishnu and Shiva temples, six cannons, ruined older structures, magazine, explosion damage, siege works: no source position. The ponds are drawn only as mapped. The real 2 km wall course: the OSM outline is longer than that, so the rampart is probably not on the real wall line.

## Missing evidence for T2
A plan or survey (ASI, Maharashtra archaeology department, a gazetteer plan) with the wall course, gate, bastions, temples and tanks; wall heights; positions of the Korai Devi temple and cannons; a base-trace radius of about 600 m so the whole outline fits the terrain grid.

## Sources
- OpenStreetMap contributors (ODbL); Terrarium terrain per AWS Open Data.
- The two pages above.
