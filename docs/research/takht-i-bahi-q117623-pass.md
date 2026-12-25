# Takht-i-Bahi (takht-i-bahi-q117623): pass note, 2026-12-07

Status: BLOCKED (no curation written). The auto-T1 trace is centred on the wrong place and has no elements.

## Trace check
- data/traces/takht-i-bahi-q117623.trace.json: origin 34.320833, 71.945833 (the ledger point), grid +-200 m at 5 m stride, `elements: []`, `site: null`, status location-only. Only terrain heights exist.
- Wikipedia (secondary, https://en.wikipedia.org/wiki/Takht-i-Bahi, licence not stated on the fetched copy; Wikipedia text is normally CC BY-SA, so facts only, no text copied) gives the monastery at 34.28611 N, 71.94667 E (34 17 10 N, 71 56 48 E), about 15 km from Mardan on Malakand Road, on a small hill about 150 m above its surroundings, about 2 km from the village bazar.
- The ledger point is therefore about 3.9 km north of the monastery (0.0347 deg lat). The 400 m window holds only the plain, not the site. That also explains why OSM returned nothing: the fetch was in the wrong place.

## Documented vs inferred
- Documented (Wikipedia, secondary): founding early 1st c. CE, used to the 7th c.; parts named Stupa Court, monastic chambers around a courtyard with assembly halls and dining area, Temple complex, Tantric monastic complex (small dark cells); a small fortified city of the same era nearby (Sahr-i-Bahlol); UNESCO 1980, ref. 140, criterion iv.
- No positions for any part were read. Nothing drawn.

## Leads for T2
- Ledger: excavation plan "Excavations at Takht-i-Bahi Main Monastery plan" (1908, Commons, public domain, fetched earlier per ledger). Not re-read here (Commons unreachable).
- UNESCO nomination document (https://whc.unesco.org/document/164709) and the Oxford CARC essay (https://www.carc.ox.ac.uk/PublicFiles/media/Essay_Takht_i_Bahi.pdf) came up in search; not fetched; licences unchecked. They may carry a site plan and coordinates for registration.

## Needed to unblock
- Re-run the request-file pipeline (OSM + DEM) centred on 34.28611, 71.94667 (verify against the UNESCO nomination coordinates), radius 400-600 m so the hill and the Sahr-i-Bahlol city remains (nearby, location not yet read) can be checked. Then correct the ledger lat/lon. Only then register the 1908 plan to mapped features or control points.
