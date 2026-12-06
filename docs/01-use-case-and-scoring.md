# 01 — Use case and lead scoring

## The user
The founder of a small marketing agency who spends hours every week hunting for prospects in Google Maps, LinkedIn and spreadsheets.

## The job to be done
1. Choose an **area** (Kendall Square / Cambridge, Seaport, Back Bay, Downtown Boston, Somerville, Waltham).
2. Choose a **tier**: Tier 1 tech & startups, Tier 2 local businesses, Tier 3 corporate offices.
3. See a ranked list of businesses with a **Lead Score (0–100)**, the reasons, contact details, a map link, and a **first outreach message**.
4. Save good leads to a personal pipeline (requires login).

## Data source: OpenStreetMap via Overpass API
- Main endpoint: `https://overpass-api.de/api/interpreter`; other public instances exist (e.g., private.coffee). Default timeout is 3 minutes; queries use `[out:json]` and return an `elements` array where each element has `type`, `id` and `tags`. Bounding boxes are ordered **south, west, north, east**. [OSM Wiki: Overpass API]
- The main server is meant for the OSM community and discourages heavy use from apps, so LeadFinder: caches results in the browser for 24 hours, queries one small bounding box at a time, and falls back to a second public instance. [OSM Wiki: Overpass API]
- Data is © OpenStreetMap contributors, ODbL — the app must show attribution. [openstreetmap.org/copyright]

## OSM tags used per tier
| Tier | Overpass filters |
|---|---|
| 1 Tech & startups | `office=it`, `office=company`, `office=coworking`, `office=research`, `office=telecommunication` |
| 2 Local businesses | `amenity=dentist|clinic|doctors|restaurant|cafe`, `leisure=fitness_centre`, `office=lawyer|accountant|estate_agent|insurance|employment_agency`, `shop=beauty|hairdresser` |
| 3 Corporate offices | `office=company|financial|insurance` with `building` or `operator`/`brand` tags (larger organizations) |

Fields read: `name`, `website`/`contact:website`, `phone`/`contact:phone`, `email`/`contact:email`, `opening_hours`, `addr:*`, `contact:facebook|instagram|linkedin`, `brand`, `operator`.

## Lead Score (0–100)
Need for marketing help + ability to reach + fit with the agency's priorities:

| Signal | Points | Why |
|---|---|---|
| Tier weight: Tier 1 / 2 / 3 | +30 / +20 / +15 | Agency's priority order (decision D2) |
| No website (Tier 2) | +25 | Visibly under-marketed |
| Has a website (Tier 1/3) | +10 | Real company we can research |
| No social profiles in OSM | +10 | Gap in digital presence |
| Has phone | +10 | Reachable |
| Has email | +10 | Reachable for outreach |
| Has opening hours / full address | +5 | Active, established |
| Brand or operator tag (Tier 3) | +10 | Larger organization |

Capped at 100. **75+ = Hot · 50–74 = Warm · below 50 = Cold.** Every score lists its reasons so the user can trust it.
