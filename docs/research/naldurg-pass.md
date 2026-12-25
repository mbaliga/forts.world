# Naldurg Fort (Dharashiv / Osmanabad district, Maharashtra) - research pass, daily run 2026-12-05

Tier reached: T1 (outline-only) + constructed layer (schematic). Curation: `tools/trace/curation/naldurg.mjs`. Level: `src/levels/naldurg-t1.js`. Earlier generated scene kept as `src/levels/naldurg-hand.js`.

## Mapped (OSM / terrain)
- Outline: OSM way 281999126 (historic=fort, Wikidata Q24908269), 88 vertices, several lobes, x -461..576 m, y -647..464 m from the origin (17.8187 N, 76.2886 E). It is a site boundary, not a surveyed wall; its interior chords separate enclosures.
- Terrain grid: Terrarium z15 (about 30 m SRTM-derived), 91 x 91 cells at 10 m, x,y -450..450 m, heights 524-574 m. The outline lies partly outside it (south and east): about 700 m radius is needed to cover the site.
- Stream: OSM way 305519534 "Bori", clipped to the grid (three runs kept). One OSM road stub (way 1152515829) lies on the grid corner and was dropped.
- Not mapped in the base trace: gates, bastions, the dam, the Pani Mahal, buildings, tanks, moat.

## Written sources read
- Wikipedia, "Naldurg Fort", https://en.wikipedia.org/wiki/Naldurg_Fort (secondary).
- Maharashtra Tourism, "Naldurg", https://maharashtratourism.gov.in/fort/naldurg/ (only the first 100,000 characters read; the useful text was the summary).
- 30 Stades, "Naldurg: The little-known Maharashtra fort where water became a weapon", https://30stades.com/travel/naldurg-the-little-known-maharashtra-fort-where-water-became-a-weapon-11864174 (secondary).
- Forts of Maharashtra, "Naldurg Fort", https://www.fortsmaharashtra.com/naldurg-fort/ (secondary).
- Dharashiv Zilla Parishad, "Naldurg Fort", https://zpdharashiv.maharashtra.gov.in/en/places-centres/naldurg-fort/ (official, short).
- Durg Bhari, "Naldurg", https://durgbharari.in/naldurg/ (secondary; the only page with detailed dimensions).
- Refused/blocked: http://ourosmanabad.blogspot.com/2010/03/naldurg-fort.html returned a redirect that WebFetch would not follow in two attempts (not read). No archive.org gazetteer or ASI page was returned by search.

## Documented facts (paraphrased, with source)
- Basalt knoll projecting into the Bori valley, fortified on three sides, circumference about 1.5 miles (Wikipedia, ZP Dharashiv). Other pages give a 3 km wall (30 Stades, Forts of Maharashtra) or about 4 km of rampart (Durg Bhari): the figures disagree.
- Bastion counts disagree: 114 (Forts of Maharashtra), more than 100 of semicircular, hexagonal and polygonal shape (30 Stades), 86 on the main fort plus 22 on the Ranmandal (Durg Bhari; shapes circular, semicircular, square, pentagonal, octagonal and the lotus-shaped Nav Buruj).
- Named bastions: Upli, Paranda, Nagar, Sangram, Bandh, Pune (Wikipedia); gates Hathi Darwaza and Hurmukh/Halmukh (Wikipedia, Durg Bhari). Two tanks.
- Upli Buruj: the tallest point, 150 ft high with 77 steps, built for three cannons of which two survive (Durg Bhari); described as central to the fortifications (Forts of Maharashtra).
- Moat: about 40 ft wide at the entrance, elsewhere 70-150 ft wide and 30-40 ft deep (Durg Bhari).
- Dam and Pani Mahal on the Bori completed 1613 under Ibrahim Adil Shah II (Wikipedia, ZP Dharashiv, Maharashtra Tourism). Dam size disagrees: 275 m x about 31 m x 90 ft (Forts of Maharashtra) against 550 ft x 40 ft x 60 ft (Durg Bhari). The dam links the fort and Ranmandal, a separate fort of 24 acres and 22 bastions (Durg Bhari).
- History: Western/Kalyani Chalukya origin (legend of Nalaraja); Bahmani 1351-1480 (Wikipedia; Forts of Maharashtra says captured in the 14th century); Adil Shahi expansion (Wikipedia says from 1558, Forts of Maharashtra says after 1480, about 15 years of works); Mughal 1686; Nizams of Hyderabad until 1948 (Wikipedia).

## Inferred
- That the rampart follows the OSM outline; the outline is a boundary only.
- Bastion spacing 46 m (4000 m / 86). Round form (the majority of described shapes are circular or semicircular).
- Heights: rampart 9 m and bastions 11 m are assumptions; no wall height was found.

## Plans and images found (not used)
All from `data/plans/search/naldurg.json`; no plan was downloaded and nothing was registered. None is a plan.
- File:Naldurg fort,India.jpg, Talahab kazi, CC BY-SA 3.0 (photo; not usable).
- File:Upali-buruj-naldurg.jpg, Damitr, CC BY-SA 3.0 (photo of the Upli Buruj; not usable).
- File:Naldurga Fort Naldurga.jpg, Spkumar07, CC BY-SA 4.0 (photo; not usable).
- File:USENIX '10 Security Symposium Proceedings.djvu and File:Indian Islamic architecture.pdf (Burton-Page), public domain: irrelevant search hits, no Naldurg plan.
- The earlier scene (`maharashtra-deccan.js`) cites a published 2013 architectural survey (NAL-01) whose wall paths were redrawn without georeference; that survey was not read here.

## Constructed layer basis
`c-wall-N`: schematic rampart on each outline run inside the grid, 9 m assumed, merlons. `c-bastion-N-k`: round bastions r 6 m, 11 m assumed, every 46 m. Both `ev:'schematic'`, `src:'inferred'`, eras 1613 and today. Total 89 elements.

## Not drawn and why
Gates (no mapped position; the gate names exist but no lobe or road end ties them), Upli Buruj (position unmapped; "central" is the only locator and the outline has several lobes), Nav Buruj, moat, dam and Pani Mahal (not mapped, dimensions disputed), Ranmandal as a separate unit, tanks, Baradari, Ambarkhana, Rang Mahal, mosque, cannons.

## Missing evidence for T2
A georeferenced plan or survey (the 2013 survey in the earlier scene, or ASI) with at least three points common with OSM; the mapped position of the Hathi and Halmukh gates, the Upli Buruj, the dam and Pani Mahal; which outline lobe is the main fort, the southern/Naya Qilah enclosure and the Ranmandal; terrain beyond the 900 m grid.

## Sources
Pages above; OpenStreetMap (ODbL); Terrarium tiles (AWS Open Data).
