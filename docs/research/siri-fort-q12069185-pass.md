# Siri Fort: pass of 2026-12-06 (T1, location-only, no constructed layer)

Site check: ledger point 28.5524, 77.2235 (Wikipedia gives 28 33 09 N, 77 13 25 E, the same place). The base trace origin is that point and the OSM node "Siri Fort" (historic=castle, Q12069185, node 6383501086) sits at about 117 m east, 28 m south of it. So the base trace is the right place, but the ledger point is NOT on a surviving wall: it is the label point inside the Siri Fort sports and auditorium area of the former city. The only mapped wall (OSM way 80513399, barrier=city_wall, 42 nodes) runs from about 840 m west to 137 m east, 85 to 290 m north of the point, nearest about 265 m, wholly outside the 400 x 400 m (+-200 m) terrain grid. No older src/levels scene with this id exists (older_scene: none).

## Mapped (OSM / terrain)
- One historic=castle label node (inside a mapped building, way 354507180), that building, two road fragments (Siri Fort Road area, SBS Access Road). Kept, clipped to the grid.
- Dropped: the city_wall way (outside the grid), three long roads, Siri Fort Road fragment, and the Siri Fort Squash and Badminton Complex (straddles the grid edge). The OSM data holds further wall ways (barrier=wall, brick) of unclear age and a Children's Museum; none is the Khalji wall and they were not added.
- Terrarium z15 (about 30 m source), 41 x 41 grid at 10 m.

## Written sources read
- Wikipedia, "Siri Fort": https://en.wikipedia.org/wiki/Siri_Fort
- Wikipedia, "Gates of Delhi": https://en.wikipedia.org/wiki/Gates_of_Delhi
- Rana Safvi, "Siri, the second city of Delhi": https://ranasafvi.com/siri-the-second-city-of-delhi/
- The Islamic Heritage, "Siri Fort": https://www.theislamicheritage.com/detail/Siri-Fort-
- Refused or not read: the Pixelated Memories blog (http://pixels-memories.blogspot.com/2013/02/siri-fort-remains-new-delhi.html, redirect not followed), Tripadvisor, fandom mirror, a translate-proxy page.

## Documented facts (secondary sources)
- Built by Alauddin Khalji from 1303 (the text also gives 1297 to 1307) against Mongol invasion; the Mongol general Targhi besieged it in 1303 and withdrew. Siri was the second city of medieval Delhi.
- Stone and brick (rubble masonry; lime, stone and brick per Rana Safvi), battered walls with a protected passage inside; flame-shaped battlements, arrow loopholes and bastions on the eastern ruins.
- Oval or circular plan, ruins covering about 1.7 km2, about 5 km north-east of the Qutb Minar. Wall thickness about 17 ft per Ibn Battuta as cited by Rana Safvi (not read at source).
- Seven gates (Timur, 1398); only the south-eastern one survives; the Baghdad Gate is named, location presumed western (a guess in Rana Safvi). The Hazar Sutun palace stood outside the walls.
- Stone and brick were later taken by local rulers and by Sher Shah Suri. The Asian Games Village (1982) was built over unexcavated structures; ASI began excavating the buried wall in December 2008; wall stretches survive near Panchsheel Park and Shahpur Jat.
- No source read gives a wall height, circuit length, bastion count or gate coordinates.

## Inferred
Nothing is drawn as inferred.

## Plans and images found
None used or registered (Commons unreachable; search returned no open plan). Leads: ASI Delhi Circle excavation drawings (2008 on), Delhi Archaeological Survey volumes (Carr Stephen 1876, Hearn 1906), the Delhi Development Authority conservation plans for Siri Fort wall.

## Constructed layer basis
None. A schematic rampart needs a line: the sourced line (OSM city_wall) is outside the grid, and the oval outline cannot be fixed from text. Drawing a ring from "1.7 km2, oval" would be invention.

## Not drawn and why
Rampart, bastions, seven gates, south-eastern gate, Baghdad Gate, Hazar Sutun, ditch: no height, position or plan in any source read; the mapped wall lies outside the terrain window.

## Missing evidence for T2 (and to unlock a constructed layer)
A city-circuit plan or survey; positions of the surviving wall sections and the south-eastern gate; wall height. Technically: rebuild the base trace with a wider window (data/traces/build-options.json `bounds` or maxHalf, roughly x -900 to 300, y -150 to 400) so the mapped wall falls inside the grid; then a plain schematic rampart on the mapped wall lines becomes possible.

## Earlier passes
- 2026-11-16 auto-T1 and 2026-11-18 OSM refetch (864 elements): location-only, no hand level, no research note.

## Sources
OSM (ODbL); Terrarium tiles (AWS Open Data); the four pages listed above.
