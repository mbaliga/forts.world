# Vijaydurg (Gheria): research pass, tier T1 + constructed (schematic)

Curation: `tools/trace/curation/vijaydurg.mjs`; level `src/levels/vijaydurg-t1.js`; earlier makeFort scene kept as `src/levels/vijaydurg-hand.js`.

## Mapped (OSM / terrain)
- Outline: OSM relation 9158821 (historic=fort, Wikidata Q3827850, UNESCO link), site boundary about 430 x 360 m, not a surveyed wall.
- Nine wall ways: 113617762 (wall-4), 113617789, 113617791 (wall-7, the long outer/shore line), 658582732, 1026823414-16, 1026823418-19. They are separate, incomplete segments and cannot be assigned to the three historical lines.
- Coast: way 147730233 and the derived sea polygon; one unnamed building footprint (about 18 x 24 m, west side); a modern road (road-3) ending near the east walls; the fort marker node 9197015280.
- Dropped as outside the 740 m terrain grid: coastline ways 113617776 and 689861301, roads road-2 and road-9. The grid (Terrarium, 10 m cells, about 30 m source) covers the whole fort; the creek dockyard is outside it. Base-trace radius needed for the dockyard: about 3.5 km.

## Written sources read (this session)
- Wikipedia, "Vijaydurg Fort", https://en.wikipedia.org/wiki/Vijaydurg_Fort
- Wikipedia, "Battle of Vijaydurg", https://en.wikipedia.org/wiki/Battle_of_Vijaydurg
- "Vijaydurg (Gheira) Fort", Bilham / CIRES, https://cires1.colorado.edu/~bilham/JaitapurFolder/VijadurgFort.html (quotes the gazetteer and an 1862 list)
- "Vijaydurg Fort: Triple Walls, the Angre Navy and an Underwater Wall", https://anantamias.com/vijaydurg-fort/?pdf=1 (secondary, summarises the NIO report)
- Other search hits not opened: Maharashtra Tourism, Vikaspedia (ASI), UNESCO documents 219736, Cambridge chapter "Vijaydurg, the strongest place in all India", FIBIS Gheriah page.

## Documented facts (paraphrased, secondary)
- Shilahara Raja Bhoja II, about 1193-1205, first fort of about 5 acres; Shivaji took it from Bijapur in 1653 and added walls and towers; Angre capital from 1698; captured by Clive and Admiral Watson on 11 February 1756 after the Company ship Restoration set the anchored fleet alight and the magazine blew up.
- Three lines of wall; the two inner are older, the outer added by Shivaji (NIO account). Wikipedia says three walls of 36 m, which conflicts with the NIO account of walls on a rock face of about 15 m, so it is not used for heights.
- 27 bastions (gazetteer); a large round tower at the highest point; Commodore James counted 32 embrasures on the visible part. Enclosed area 17 to 20 acres, sources differ.
- A main gate exists (police quarters opposite, added 1951); wells, large buildings, a mosque near the flagstaff, a saint's tomb, a Khalbatkhana per Wikipedia.
- Submerged wall about 122 m long, 7 m wide, 3 m high west of the fort (NIO 1995); the 200 m tunnel is unverified. Rock-cut dock 3 km up Waghotan Creek, about 110 x 75 m.

## Inferred
Historic eras carry back only the mapped fort lines (marked inferred). The sea has breached parts of the west walls, so the lines are not identical to 1653 or 1756.

## Plans and images found
- Commons search (data/plans/search/vijaydurg.json), all marked Public domain, BnF Gallica scans: "Plan du port et ville Iz-druk, cote Malabar" (btv1b532578391, 1778), "Plan du port et la ville Iz-druk ... aux Marattes" (btv1b53257838k, 1778), "Plan de Gytapor dans les Indes orientalle a la cote de Malbar" (btv1b53258335p, 2 files, 17th century). Their identity with Vijaydurg is not established (subject headings list Vijaydurg and also Jaitapur). One download was requested and failed (HTTP 429); no plan is in data/plans/vijaydurg. Recorded as leads only: no registration, no T2.

- The same search also lists, as Public domain (not downloaded, not read as images): "Plan du fort de Geriah pris par l'escadre angloise le 13 fevrier 1756" (BnF), "A plan of Geriah fort when it's surrendered to the British fleet, 13 Feb. 1756" (1771), "A plan of the town and fortress of Gariah belonging to Angriah" (c. 1763), "Plan of Gariah harbour ... Hewett, 1756", "Plan de Gyria ou Vizendruk appartenant aux Angrias", "Plan de Wizendruck, port Maratte", "Plan du port et ville de Iz-druk" (btv1b532583453), BnF "Attaque du fort de Geriah par l'amiral Wuatson" (three files), Serres "The Capture of Geriah" (RMG), and the Gazetteer of the Bombay Presidency scan. Wikipedia gives Gheria as the old name of Vijaydurg and the 1756 date matches, so the Geriah plans are the strongest leads for T2, but they were not read or registered this pass. "Vijaygurg fort.jpg" is CC BY-SA 4.0 and must not be used; "A Plan of the Town & Fortress of Gariah.jpg" is listed "No restrictions" and the Dutch Rijksmuseum print CC0.

## Constructed layer basis
Rampart (9 m assumed) on every mapped wall segment; round bastions (11 m assumed) at 40-45 m spacing on six lines, chosen to approach the gazetteer's 27; one main gate with flanking towers tied to the end of the mapped road. All schematic, ev schematic, heights inferred with the rule stated. Eras 1653, 1756, today.

## Not drawn and why
First Shilahara fort (no position), the large round tower at the high point (no position), Khalbatkhana, wells, mosque, tomb, submerged wall, fleet, tunnel (unverified), dockyard (outside grid), the reclaimed eastern trench.

## Missing evidence for T2
A registered plan (Archaeological Survey or the BnF plans if confirmed as Vijaydurg), gate positions, which segments are the three lines, wall heights.

## Sources
The four pages above; Wikimedia Commons search results; OpenStreetMap contributors (ODbL).

## Earlier passes
`docs/research/vijaydurg-mapped-wall-pass.md` (left untouched): the earlier makeFort scene replaced an invented headland with ten OSM wall segments, the UNESCO component coordinate as origin, a partial western shoreline and SRTM30 terrain at 100 m; it noted the UNESCO triple fortification, that no measured plan was integrated, and that gates, buildings and dates were unassigned.
