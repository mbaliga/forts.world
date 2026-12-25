# Parenda (Paranda) Fort, Dharashiv district, Maharashtra: research pass 2026-12-05

Tier reached: T1 (outline-only) plus a schematic constructed layer. Status: needs-plan.
Earlier scene: `src/levels/marathwada.js` (`parenda`, makeFort blockout), kept as `src/levels/parenda-hand.js`.

## Mapped (OSM / terrain)
- Outline: OSM way 261196799 "Paranda Fort" (historic=fort, Wikidata Q18615537), about 222 x 173 m in local metres.
- Moat: OSM way 261196791 (water=reservoir), the outer edge of the ditch, roughly 30-40 m outside the outline. Drawn as a ring of assumed 22 m width because a filled polygon would flood the fort.
- Roads: Haider Ali Road (OSM ways 261196770, 1246445679) north of the fort; one OSM building (way 817775684) about 180 m north.
- Terrain: Terrarium DEM grid, 10 m stride, covers +-270 m, so the whole fort and moat are inside it.

## Written sources read
- Wikipedia, "Paranda Fort", https://en.wikipedia.org/wiki/Paranda_Fort
- durgbharari.in, "PARANDA", https://durgbharari.in/paranda/
- Dharashiv district site, "Paranda Fort", https://zpdharashiv.maharashtra.gov.in/en/places-centres/paranda-fort/
- The Top Tours, "Paranda Fort", https://www.thetoptours.com/asia/india/maharashtra/fort-tourism/paranda-fort (low quality; contains an evident typo "15 BC", used only for the moat/bastion description)
All four are secondary web pages; none was a survey. Fetch refusals: none.

## Documented facts (as the sources state them)
- Builder and date disputed: Mahmud Gawan in the 15th century (Imperial Gazetteer attribution, per Wikipedia and the district page) or the Nizam Shahi about 1600; contemporary sources do not mention Gawan (Wikipedia). durgbharari says 14th century, which conflicts.
- Plan: parallelogram or rectangle, north and south walls slightly longer, over 10 acres, double ramparts 50-60 ft apart, a glacis, an outer wall about 13 ft high, a water-filled moat crossed by a wooden drawbridge.
- Bastions: 26 rounded (Wikipedia, district page); durgbharari gives 27 outer + 19 inner and is internally inconsistent.
- Gates: main entrance in the north (a bastion holds it); durgbharari lists four gates, the fourth (north, Persian inscription) the only entrance to the main fort, 40-50 ft high with bastions about 60 ft; an east-facing third gate.
- Interior: mosque (a converted Mankeshwar temple per durgbharari), temples, palace remains, octagonal step-well, ammunition depot, cannons (Malik-e-Maidan about 20 ft long on the bastion by the north gate; a crocodile-mouthed gun; a VOC cannon dated 1627).
- History: Bahmani, Nizam Shahi capital about 1609-10, Adil Shahi, two failed Mughal sieges under Shah Jahan, Mughal from 1657, later the Nizam of Hyderabad.

## Inferred
- The mapped outline is taken as the inner rampart line; present outline assumed unchanged since building.
- The north gate x position (taken on the outline nearest x = -40 m, the vertex of the mapped Haider Ali Road north of the fort) is a guess; only the bearing is written.

## Plans and images found
`data/plans/search/parenda.json` lists only whole-book scans on Commons, all public domain: Imperial Gazetteer of India (IA imperialgazettee20grea), Haig "Historic Landmarks of the Deccan" (djvu and IA pdf), Sarkar "History of Aurangzib" vol 1, Elliot and Dowson "History of India" vol 7 and a second edition, "Shah Jahan" (IA cu31924006140374). No plan of the fort and no downloaded plan (`data/plans/parenda/` does not exist). Nothing was registered, so no T2.

## Constructed layer basis (all ev schematic, tinted)
- Rampart on the outline, 12 m assumed (two thirds of the 18 m bastion figure; no rampart height is given).
- 26 rounded bastions spaced evenly round the outline, r 5 m, 18 m (about 60 ft, durgbharari figure for the north-gate bastions, applied to all).
- North gate opening (5 m) and a tower pair, 18 m.
- Eras: 1450 ("15th c.", Bahmani, attributed) and today.

## Not drawn and why
Outer rampart and glacis, drawbridge, the other gates, mosque/temples, palace, step-well, depot, cannons, Hawa Mahal and town hall: described in text but with no mapped or plan position. The 1627 and 1630s phases: no dated physical change is described.

## Missing evidence for T2
A measured plan or ASI survey with the wall circuit, gate and bastion positions and interior building footprints; rampart and moat dimensions; the north-gate position.

## Sources
The four pages above; OpenStreetMap (ODbL) ways listed; Terrarium DEM; Commons search results in data/plans/search/parenda.json.
