# 06 — Testing and accessibility

- **Unit tests** (Node, no network): lead scoring rules, Overpass query builder, OSM → lead mapping, path allow-list, diff builder.
- **Function tests** with mocked AI, Supabase and GitHub APIs: unauthorized → 401, non-admin → 403, admin propose → allowed paths only, approve → correct GitHub calls.
- **Browser test** (Playwright): phone (390×844) and desktop layouts render; search results render from a fixture; Agents page shows sign-in.
- **Accessibility:** WCAG 2.2 AA contrast, every control keyboard reachable, visible focus, labels on inputs, `aria-live` for result counts, no information by color alone (score badge shows text "Hot/Warm/Cold"). [W3C WCAG 2.2]
