// Public configuration. The Supabase publishable key is designed to be public;
// row level security protects the data. Secret keys live only in Netlify.
export const SUPABASE_URL = "https://qfigbsjiffsuoqoybxke.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_w8UD3SwUcPO6oryDHs9qdQ_-0WDaK98";
// Public Overpass instances listed on the OSM wiki, tried in order (VK Maps first: no rate limit).
export const OVERPASS_ENDPOINTS = [
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];
