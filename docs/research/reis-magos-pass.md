# Reis Magos: fort-fidelity pass (batch 1)

Date of pass: 2026-11-04. Branch `fort-fidelity`. Trace: `src/levels/reis-magos.trace.js`
(from `data/traces/reis-magos.trace.json` plus `tools/trace/curation/reis-magos.mjs`). Level: `src/levels/reis-magos.js`.
The previous hand level is kept as `src/levels/reis-magos-hand.js` (id `reis-magos-hand`, not registered in `index.js`) so its points of interest can be folded into a T2 trace.
Builds on `reis-magos-ground-truth-pass.md`; its caveats still stand unless corrected below.

**Method and limit.** Text only. Wikipedia and the Goa Government page were read this pass; Lopes fig. 7, Kiperman pp. 183-184 and the on-site plan photograph
were **not opened** (they are cited from the earlier pass). No plan or photograph was viewed, so nothing here reaches T2.

## What changed from the hand level, and why

The hand level drew things no source places: a gate at the "junction of the two levels", a stair between levels, two lower pavilions, a church mass of 8 m, a 20 m
church stair, 4 m walls 1.7 m thick, a spring marker and a 33-gun statement. Several were labelled "approximate" or "provisional", but they were still drawn as solid objects,
which is why this fort was judged the weakest. The new level keeps only mapped lines and documented dates. It is therefore **plainer** than the hand level, deliberately.
Those placements are in the hand file for T2.

## Documented (text sources)

| Fact | Value | Source | Strength |
|---|---|---|---|
| Erected | 1551, to guard the narrowest point of the Mandovi mouth | Goa Government (REIS-01/02), Wikipedia (REIS-16) | consistent |
| Earlier origin | Adil Shah outpost, 1493 | Wikipedia only | single source, unreconciled with 1551 |
| Conquest and church | Bardez conquered 1541; Franciscan church 1550 "on the ruins of a pagoda" | Wikipedia | secondary |
| Rebuilt | 1707, during the Maratha wars; never taken | Wikipedia; Goa Government gives only "early eighteenth century" | good for the date |
| Guns and garrison | 33 guns, small garrison, undated | Goa Government, Wikipedia | undated |
| British | occupied briefly 1798-1813 | Wikipedia | single source |
| Jail | from 1900; abandoned 1993 | Wikipedia (contains an inconsistent second account of the jail's start) | secondary |
| Restoration | begun 2008 (Helen Hamlyn Trust, INTACH, Government of Goa; architect Gerard da Cunha) | Wikipedia | secondary; completion date not found |
| Fabric | sturdy laterite walls, Portuguese turrets | both | no dimensions |

## Mapped (OpenStreetMap, ODbL)

Perimeter way 194550880 (about 123 x 136 m; tagged `historic=fort`, wikidata Q10283654); its wall line; church way 618726579, cemetery 618726580, church steps 618726581,
church paths 618724203/618726582, lower-fort path 618724204, reception 618724201, river-road retaining wall 1155270354, Reis Magos Road 330035641, eastern pedestrian way 1155294094,
Mandovi shoreline 590981192/194. No element carries a height.

## Inferred (flagged `inferred` in the trace)

- **Historic eras.** The present perimeter, coast and sea are carried back to 1551 and 1707; the church footprint to 1707. The 1551 extent may differ.
- **Heights.** None; everything is a kerb-high plan line.

## Not drawn, although text describes it

Gate (the hand level's position came from eye comparison with Lopes fig. 7), internal and church stairs, lower pavilions, Hall 2 and the craft centre, turrets, the 33 guns,
the spring (sources disagree on east of the fort or within it), tunnels, the restoration exhibit and model.

## Conflicts

- Origin: 1493 (Adil Shah outpost) versus 1551 (Portuguese erection).
- Jail: from 1900, or from after the British left.
- Spring: east of the fort or inside it.
- Wikipedia calls the fort "in a good state of preservation" yet crumbling after 1993.
- The Goa Government page still says the fort is not open to the public; the on-site photographs show a restored, visited site.

## Missing evidence for T2

1. Lopes (2018) fig. 7 opened and registered to the OSM perimeter; the 0-60 m scale used.
2. The restoration survey and drawings (INTACH Goa, Gerard da Cunha) and the on-site citadel plan at readable resolution.
3. Dated elevations and photographs for wall heights, turrets, stairs and the gate.
4. A dated source for the church building and the lower battery, and a spring position.

## 2026-12-14 daily run: constructed layer (minimal)
Re-read Wikipedia "Reis Magos" and goa.gov.in/what_to_see/forts (via WebSearch results). Stated: erected 1551, re-erected 1707, "sturdy laterite walls studded with typically Portuguese turrets", 33 guns, one bastion used as a prison, British 1798-1813, jail 1900-1993, restoration from 2008. Not stated: wall height or thickness, turret or bastion count, moat, gate, plan.
Drawn (schematic, eras 1551 and 1707): a 6 m assumed wall on the mapped perimeter wall line (OSM way 194550880). Not drawn: turrets, bastion, gate, guns, stair. Smoke: 5 scenes, 0 failures. Screenshot not taken (build-reconstructions failed in this sandbox in earlier runs; not retried).
