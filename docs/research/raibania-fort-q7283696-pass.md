# Raibania Fort (Balasore district, Odisha): research pass, 2026-12-07. Status: BLOCKED

## Site check
Base trace `data/traces/raibania-fort-q7283696.trace.json`: location-only, 0 elements, no outline, `site: null`, grid 81 x 81 at 5 m stride (bounds -200..200 m) around 21.926406, 87.186728. The ledger point matches Wikipedia's coordinates (21.9264 N, 87.1867 E), so the centre is right. But the grid holds nothing to draw on: no outline, wall, moat, gate or building. Drawing a schematic layer here would be padding with no mapped anchor, so no curation file was written.

## Written sources read
- Wikipedia "Raibania fort" https://en.wikipedia.org/wiki/Raibania_fort (CC BY-SA; facts paraphrased only; fetched copy dated 2026-10-12). Eastern Ganga king Narasingha Deva I (r. 1238-1264) built it after defeating Humayun Khan, to block Turkish entry into Odisha. About 14 km from Jaleswar, 3.2 km from the Subarnarekha. Four forts reported, two near Raibania village and two near Phulta; called the largest medieval fort in eastern India; the Balasore Gazetteer says they were devastated after the Kalapahada invasion. No dimensions or plan.
- OrissaPost "Once a protective wall, Raibania fort in ruin" https://www.orissapost.com/once-a-protective-wall-raibania-fort-in-ruin (news, copyright not stated; paraphrased only). Remains spread over about 10 sq miles; seven moats and an earthen wall, crumbled; parts of four gates survive (two in ruins), with a tunnel way to the main gate; observation towers, over 50 ponds, a Jagannath temple being rebuilt since 2014; about 18 small forts nearby (local claim); excavation stalled.
- Other search leads, not fetched: orissapost.com/raibania-a-reminder-of-glorious-past/, orissapost.com/raibania-fort-cries-for-preservation, chitrolekha.com/?p=926, kalingatv.com/?p=300421, https://en.wikipedia.org/wiki/Jaleswar.

## Documented vs inferred
Documented (secondary only): builder and date range, the seven moats and earthen wall, four surviving gate remnants, 50+ ponds. Nothing has a position. Inferred: nothing drawn.

## Plan and photo leads for a later T2
None read. Candidates to search: ASI Bhubaneswar Circle / Odisha State Archaeology reports on Raibania, the Balasore District Gazetteer (archive.org), Commons category "Raibania fort" (licence check needed, unreachable from the sandbox), Dr Ashok Kumar Mitra's survey.

## Blocker and what is needed
The complex is reported at about 10 sq miles (roughly 26 km2), far larger than the 400 m grid, and the earthen wall and moats are likely only partly mapped. Needed: re-run the OSM and terrain request-file pipeline (see README) with the same centre (21.926406, 87.186728) and a radius of about 2500-3000 m (coarser DEM stride), and also check the Phulta forts (second pair, location not found in the sources read). Then a curation of the mapped wall/moat lines can be made, with the constructed layer limited to what the sources support (earthen wall and moats, four gate remnants only if mapped).
