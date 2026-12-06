# Overpass API notes (source: https://wiki.openstreetmap.org/wiki/Overpass_API, retrieved 2026-12)

- Endpoints: https://maps.mail.ru/osm/tools/overpass/api/interpreter (VK Maps, no rate limit) and https://overpass-api.de/api/interpreter (POST `data=`); some instances answer errors as HTML, so parse defensively.
- `[out:json][timeout:25];` returns `elements` with `type`, `id`, `tags`; `out center tags;` gives a center point for ways.
- Bounding box order: south,west,north,east.
- The main server is for the community; avoid heavy use: cache, small boxes, fallback instance.
- Attribution: © OpenStreetMap contributors (ODbL) https://www.openstreetmap.org/copyright
