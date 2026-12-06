# Lakhpat Fort (Kutch, Gujarat): research pass 2026-12-07

Status: BLOCKED on the base trace. No curation file, trace.js or level wrapper written.

## Why blocked
`data/traces/lakhpat-fort-q98871090.trace.json` is centred on lat 23.82675, lon 68.7767645 with a +-450 m terrain grid (181 x 181, 5 m stride). The OSM fort outline (way 1243926300, 32 vertices) and the OSM wall (way 128728155, closed, 33 vertices) run from x -591 to +871 m and y -454 to +494 m (about 1.46 km x 0.95 km). Roughly a third of the circuit lies outside the grid on the west and east sides, so wall lines would hang in the air and a clipped closed ring is not a fort. The ledger point (23.823611, 68.78) is inside the walls and about 350 m from the trace centre, so it is the right place, only the window is wrong.
Needed refetch: centre about 23.82693 N, 68.77814 E (outline bbox centre, offset +140 m east, +20 m north of the current origin), half-width at least 750 m (grid +-800 m or more) to hold the whole 7 km circuit with margin.
Inside the current grid are only a few elements: the outline, wall, 2 roads, 3 small buildings at x~430-470, a zone "Pir Ghaus Mohammed Kubo" with a building and a small water body at x~-400 (the tomb/pond area). road-4 and road-5 and coastline-6 are far outside and would be dropped.

## Sources read
- Wikipedia, "Lakhpat", https://en.wikipedia.org/wiki/Lakhpat (CC BY-SA, text only, secondary; fetched via WebFetch from a stored copy): wall length 7 km, "of considerable height but not thick", no measured height or thickness; irregular polygon with round towers, hard brown stone; rebuilt and expanded 1801 by Fateh Muhammad; a gate with a tower beside it (photo only); houses in 1820 filled less than a third of the enclosed area, walls in good repair about 1820; 1819 earthquake made the Allahbund, the Indus changed course, port declined; other sites: Kubo tomb, Sayyed Pir Shah Dargah, Nani Mai Dargah, Hatkeshwar Temple; BSF posted on the fortifications today.
- Live History India, "Lakhpat: The Last Bastion", https://www.livehistoryindia.com/story/amazing-india/lakhpat-the-last-bastion (licence unstated, secondary, used for facts only): built 1801 by Fateh Muhammad Notiyar; "20-foot-tall walls" on a 7 km circumference; 24 watchtowers and 4 gates. It places no building inside the walls.
- Other search hits not fetched: gosahin.com, thetoptours.com, dreamtrails.in, travelkutch.org, kutchtoursandtravels.com, visitkutch.com (tourist pages).

## Documented vs inferred (for the later constructed layer)
Documented (secondary): 1801 rebuild; about 7 km circuit, about 6 m (20 ft) high, not thick; round towers, 24 in total; 4 gates; irregular polygon plan. The OSM circuit length should be checked against 7 km after refetch.
Not documented: positions of the 24 towers and 4 gates, wall thickness, any plan.
Plan for the constructed layer after refetch: schematic rampart on OSM wall 128728155, h about 6 m (rule: 20 ft from the written description), 24 round towers spaced evenly by length (bastionRing, spacing = perimeter/24, positions assumed), gates only where the mapped roads (OSM way 128728130 and others) meet the wall, labelled assumed; no interior buildings beyond the OSM ones.

## Leads for a later T2 (none read, no Commons access from the sandbox)
Look for an ASI/Gujarat state archaeology plan of Lakhpat; Commons category "Lakhpat Fort" (check each file licence, only CC0/PD usable); Archive.org "Gazetteer of the Bombay Presidency, Cutch" (1880) and Burnes/Macmurdo 1820s descriptions (public domain).

## Missing
A plan or survey; wall and tower measurements; positions of towers and gates; photos with licences.
