# Palakkad Fort (Tipu's Fort), Palakkad, Kerala: research pass (2026-12-05, daily run)

Tier reached: T1 on the documented layer (mapped), plus a schematic constructed layer (eras 1766 and today). No plan was registered.

## Mapped (OSM / terrain)
- Base trace data/traces/palakkad.trace.json (OSM ODbL; Terrarium z15, about 30 m terrain, so the moat is not in the DEM). Window +-280 m covers the whole fort and its moat margin.
- Outline: OSM way 194242538 (the rampart band plus a margin). Rampart line: way 193362241, a closed wall line with nine round projections (four corners, side midpoints and one beside the entrance gap). Wall by the entrance: way 193362246 (a box outside the east face, with a 10 m open side). Buildings inside include Special Sub Jail (way 193362237) and Palakkad Sub Jail (way 193362248). Marker "Fort Entrance" is node 6871241101, about 100 m north of the rampart on the approach road, so it is not used to place the gate.
- The mapped square measures roughly 240 x 220 m on the rampart line (about 260 m with bastions); the heritage page below gives about 270 m a side.

## Written sources read (this session)
- Wikipedia, "Palakkad Fort", https://en.wikipedia.org/wiki/Palakkad_Fort (secondary)
- Onmanorama, "Palakkad fort, a reminder of Mysore's campaigns in Malabar", https://onmanorama.com/travel/kerala/2018/10/03/palakkad-fort-a-reminder-of-mysores-campaigns-in-malabar.html (secondary)
- Kerala Tourism newsletter, "Palakkad Fort", https://keralatourism.org/kerala-article/2020/palakkad-fort/1024 (secondary)
- Ancient History Sites, "Palakkad Fort: An Eighteenth-Century Mysorean Stronghold in India", https://www.ancient-history-sites.com/?p=123502 (secondary; its 73-acre figure is inconsistent with its own 270 m side and is not used)
- Palakkad District (Kerala government) page, https://palakkad.nic.in/en/palakkad-fort/
- Not fetched: Incredible India, palakkadtourism.org, Military Wiki and others that search returned; the ASI Thrissur Circle inventory (ignca.gov.in/Asi_data/88324.pdf, cited by the earlier pass) was not returned by search this session, so it was not re-read.

## Documented facts (from the pages above)
- Said to exist from ancient times; present form believed built 1766; Hyder Ali is said to have rebuilt an older fort. Palakkad Achchan, a former tributary of the Zamorin, sought Hyder Ali's help (1756-57); site chosen 1757; Mukarram Ali laid the foundation stone and a French engineer is credited with the design (Onmanorama); construction finished by 1766 per ASI documents quoted there.
- Square plan, bastions at each corner, surrounding moat that stays filled; built of solid rock (Onmanorama) or brick (Ancient History Sites), so the material is disputed. Bastions said to shelter about 10,000 soldiers.
- Entrance on the north-east reached by a modern bridge; L-shaped screen wall inside the door; second doorway into the citadel; stucco-decorated main gate; Onmanorama says the main gate is on the north with the door facing west and the armoury on the west side (this conflicts with the north-east entrance).
- Events: Col. Wood took it 1768, Hyder retook it; Fullarton 1783-84 after an 11-day siege; British under Stuart 1790 (remodelled in European style, Kerala Tourism); garrisoned to the mid-19th century; taluk office early 1900s; ASI protected.
- Present: sub-jail, taluk supply and land acquisition offices, a Hanuman temple beside the main entrance (district page), a museum, a stone stepwell, a tank, Rappadi open-air auditorium, Kota Maidanam ground.

## Inferred
- The mapped wall-33 box is read as the L-shaped screen wall (position fits "north-east entrance", shape does not obviously match "L"). The gate is placed on the east face of the rampart beside it (about 72, 56 m). The nine round projections are mapped; sources speak of corner bastions or eight projections, so the ninth is the OSM shape beside the gate.
- 1766 map lines are the present lines carried back; no earlier plan was seen.

## Plans and images found (data/plans/search/palakkad.json)
No plan or survey drawing. Photos only, none used or traced: File:Palakkad-Fort.jpg (Vipin PV, CC BY-SA 3.0); File:Palakkad fort palakkad.jpg (SIMILVM, CC BY-SA 4.0); File:Palakkad Fort15.jpg (CC BY-SA 4.0); about 40 "Palakkad Fort inside and around" photos by Vinayaraj (CC BY-SA 4.0, mis-described as Srinagar); File:Turtles and fish at Palakkad Fort 01/02.jpg and Mango tree at Palakkad Fort (CC BY 4.0, not used). The Bombay Natural History Society volume (public domain) is not a plan. No pixels shipped.

## Constructed layer basis
All elements are ev schematic, tinted, named schematic, with a basis and a stated height rule. Rampart on wall way 193362241 (8 m assumed: no source gives a height); nine round bastions at the mapped projections (10 m assumed, 2 m above the curtain); entrance gate cut (5 m) and a low screen wall (4 m) on way 193362246; the two sub-jail blocks on their OSM footprints (5 m, era today only; the sources say the British set up the prison but give no date).

## Not drawn and why
Moat (no mapped extent, not in the DEM; an offset ring was used in the old scene and is not repeated), bridge, second doorway, stucco gate, stepwell and tank (no position), Hanuman temple (no mapped feature in this window), armoury, mint, museum, the 1790 European-style remodelling (nothing specific to draw), interior buildings of the offices.

## Missing evidence for T2
A registered plan (the ASI inventory plan showing square fort, bastions and moat), the moat outline, the true doorway, and a measured wall height.

## Earlier passes
docs/research/palakkad-mapped-fort-pass.md (left untouched) records: the catalogue coordinate was moved about 1.1 km to 10.7637 N, 76.6567 E; the old scene extruded OSM way 194242538 with an eastern gap, with the bridge from ways 193362257 and 193362234 and a Hanuman temple point from node 2038676569; it cites the ASI Thrissur Circle inventory p. 9 plan, never registered; Kerala Tourism and district pages for bridge, L-shaped screen wall, second doorway, stepwell, moat and temple; a provisional moat made by offsetting the mapped outer rampart (indicative only); the generic 1770 period was withdrawn. That scene is kept as src/levels/palakkad-hand.js.

## Sources
The five pages listed above; OpenStreetMap contributors (ODbL); Terrarium tiles.
