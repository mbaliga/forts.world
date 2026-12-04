# Gulbarga Fort (Kalaburagi): research pass (2026-12-05, daily run)

Tier reached: T1 (mapped outline and wall lines on Terrarium terrain) plus a schematic constructed layer. No plan was registered.

## Mapped (OSM / terrain)
- Outline: OSM relation 9149272 (historic=fort, Wikidata Q5617266), about 520 x 650 m, perimeter about 2.2 km. Base trace data/traces/gulbarga.trace.json, terrain grid x,y -450..450 (covers the whole fort).
- 28 wall ways (OSM 329515923-329746099): two concentric rings (outer and inner) with bastion bumps and cross lines. 85 buildings and 62 roads are mapped in the window, but no gate, no moat and no building inside the fort (the mosque is not mapped as a building).
- Dropped as outside the grid: zone-5, water-11 (a reservoir that straddles the grid edge, outside the fort). Roads road-1/127/130 clipped to the grid. Heights of all documented elements stay unknown.

## Written sources read (this session)
- Wikipedia, "Gulbarga Fort", https://en.wikipedia.org/wiki/Gulbarga_Fort
- Wikipedia, "Jama Mosque, Kalaburagi", https://en.wikipedia.org/wiki/Jama_Mosque,_Kalaburagi
- Karnataka Tourism, "Kalaburagi Fort - History - Famous Forts in Karnataka", https://karnatakatourism.org/tour-item/kalaburagi-fort/
- Incredible India, "Gulbarga Fort", https://www.incredibleindia.gov.in/en/karnataka/kalaburagi/gulbarga-fort (general; it gives no measurements and conflicts with the others on the mosque's position and on dates)
- Also returned by search but not read: kupi.com history of Kalaburagi, Wikivoyage, TripAdvisor, Wikipedia "Bidar Fort"/"Kalaburagi".

## Documented facts (all from secondary web pages)
- Said to be first built by Raja Gulchand (a Kakatiya feudatory per Incredible India); enlarged and fortified by Ala-ud-Din Bahman Shah, who founded the Bahmani sultanate in 1347 (Wikipedia; the infobox gives 1327, a conflict); the city was called Ahsanabad. Capital moved to Bidar in 1424.
- Double fortification with a moat about 30 ft (9 m) wide between the walls; 15 bastions/towers; about 26 guns (one about 8 m / 25 ft long); perimeter about 3 km; area 57 acres (Wikipedia) or about 20 acres (Karnataka Tourism). Materials: basalt, granite, lime mortar.
- A citadel (Bala Hisar) at the centre of the fort (Wikipedia). Tomb of Bande Nawaz is named as an attraction (Karnataka Tourism lists it inside the fort).
- Jama Masjid: completed 1367 under Muhammad Shah I, architect Rafi, 66 x 54 m, lime brick, no minarets, 63 small domes over the covered court and four larger corner domes (Jama Mosque article); the Fort article instead counts one large dome, four small, 75 small domes and 250 arches, so the dome count is conflicting. The mosque article gives no position within the fort.
- Ruin in the care of the Government of Karnataka.

## Inferred
- Everything on the constructed layer is a schematic reading of the above. The Wikipedia coordinate (17 20 26 N, 76 49 52 E, arc-second rounded) is used for the mosque position, about [-14, -3] m from the trace origin, +-30 m.
- The 1367 era carries the present mapped outline and wall lines back (marked inferred); the double wall is not dated in any source read.

## Plans and images found (data/plans/search/gulbarga.json; none downloaded, none traced)
- Memoirs of the Geological Survey of India (IA scan), public domain: whole volume, no fort plan identified.
- Constable's hand atlas of India (Bartholomew, IA scan), public domain: whole-atlas scan, regional map only.
- Handbook for Travellers in India, Burma and Ceylon; Historic Landmarks of the Deccan (Haig); other IA volumes: public domain, text volumes, not read for plans.
- "Great Mosque in Gulbarga Fort" (Curzon Collection photograph), public domain: a photo of the mosque, not read for geometry.
- CC BY-SA 4.0 photographs (Gulbarga Fort Entry, Bala Qila inside Gulbarga Fort, Gulbarga fort Worth, Cannon-I/II at Balahisar, etc.) and Fort gate - panoramio (CC BY-SA 3.0): not used; no pixels shipped.
- The previous generated scene cited a 1934 Survey of India guide map; it was not found or read in this pass.

## Constructed layer basis
- Rampart: one 10 m wall (assumed; no height read; analogy to Bidar's 10-13 m scarp in Wikipedia) on each mapped wall way, so both rings are drawn.
- 15 round bastions, 12 m (assumed), spaced evenly along the outline and snapped to the nearest mapped wall within 45 m. The count is from the sources; positions are not.
- Jama Masjid: 66 x 54 m block, 8 m (assumed), 63 small domes plus four corner domes (Jama Mosque article), set 30 m south of the coordinate (still within its +-30 m error) so the arrival point (outline centroid) is not inside the solid block.

## Not drawn and why
- Gates: no source gives a position, and none is mapped (Wikipedia only has a "North Door" image caption). The moat: no mapped line, only a width. The Bala Hisar citadel, palaces, the tomb of Bande Nawaz (position not given), the guns, the 250 arches' detail, the mosque's entrance portal.

## Missing evidence for T2
A measured plan or ASI drawing of the fort with gates, bastions, the moat and the Bala Hisar (and the mosque footprint); a 1934 Survey of India sheet if it can be found; wall heights; dating of the inner and outer walls.

## Sources
Listed above; OSM (ODbL) and Terrarium credited in the trace header.

## Earlier passes
The earlier generated scene (src/levels/bahmani.js, export gulbarga, makeFort) was a schematic from Karnataka Tourism and district pages (double wall, 30 ft moat, mosque not modelled); kept as gulbarga-hand.
