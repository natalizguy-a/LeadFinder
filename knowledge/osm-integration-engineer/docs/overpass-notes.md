# Overpass API notes (source: https://wiki.openstreetmap.org/wiki/Overpass_API, retrieved 2026-12)

- Endpoint: https://overpass-api.de/api/interpreter (POST `data=`); other public instances exist.
- `[out:json][timeout:25];` returns `elements` with `type`, `id`, `tags`; `out center tags;` gives a center point for ways.
- Bounding box order: south,west,north,east.
- The main server is for the community; avoid heavy use: cache, small boxes, fallback instance.
- Attribution: © OpenStreetMap contributors (ODbL) https://www.openstreetmap.org/copyright
