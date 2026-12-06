// Pure lead logic (no DOM): areas, tiers, Overpass query, OSM → lead mapping, scoring.
// Used by the browser app and by the Node tests.

export const AREAS = {
  kendall: { label: "Kendall Square / Cambridge", bbox: [42.355, -71.098, 42.372, -71.075] },
  harvard: { label: "Harvard & Central Square", bbox: [42.362, -71.125, 42.378, -71.100] },
  seaport: { label: "Seaport / Fort Point", bbox: [42.340, -71.055, 42.356, -71.030] },
  downtown: { label: "Downtown Boston", bbox: [42.350, -71.066, 42.363, -71.050] },
  backbay: { label: "Back Bay", bbox: [42.343, -71.090, 42.355, -71.068] },
  somerville: { label: "Somerville (Union & Assembly)", bbox: [42.375, -71.105, 42.395, -71.075] },
  waltham: { label: "Waltham (Route 128)", bbox: [42.370, -71.265, 42.405, -71.215] },
};

export const TIERS = {
  1: {
    label: "Tier 1 · Tech & startups",
    short: "Tech & startups",
    filters: ['nwr["office"~"^(it|company|coworking|research|telecommunication|software)$"]'],
  },
  2: {
    label: "Tier 2 · Local businesses",
    short: "Local businesses",
    filters: [
      'nwr["amenity"~"^(dentist|clinic|doctors|restaurant|cafe|veterinary)$"]',
      'nwr["leisure"="fitness_centre"]',
      'nwr["office"~"^(lawyer|accountant|estate_agent|insurance|employment_agency|tax_advisor)$"]',
      'nwr["shop"~"^(beauty|hairdresser|optician)$"]',
    ],
  },
  3: {
    label: "Tier 3 · Corporate offices",
    short: "Corporate offices",
    filters: ['nwr["office"~"^(company|financial|insurance|consulting)$"]["website"]'],
  },
};

export function buildQuery(areaKey, tier, limit = 150) {
  const a = AREAS[areaKey];
  const t = TIERS[tier];
  if (!a || !t) throw new Error("Unknown area or tier");
  const bbox = a.bbox.join(",");
  const parts = t.filters.map((f) => `  ${f}["name"](${bbox});`).join("\n");
  return `[out:json][timeout:25];\n(\n${parts}\n);\nout center tags ${limit};`;
}

const pick = (tags, ...keys) => keys.map((k) => tags[k]).find((v) => v && String(v).trim());

const LABELS = { it: "IT / software company", company: "company office", coworking: "coworking space", research: "research office", fitness_centre: "fitness studio" };
export function category(tags) {
  const c = tags.office || tags.amenity || tags.leisure || tags.shop || "business";
  return LABELS[c] || c;
}

export function toLead(el, tier, areaKey) {
  const tags = el.tags || {};
  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  const street = [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" ");
  const address = [street, tags["addr:city"]].filter(Boolean).join(", ");
  let website = pick(tags, "website", "contact:website", "url");
  if (website && !/^https?:\/\//i.test(website)) website = `https://${website}`;
  const lead = {
    id: `${el.type}/${el.id}`,
    name: tags.name,
    tier: Number(tier),
    area: areaKey,
    category: category(tags).replace(/_/g, " "),
    website: website || "",
    phone: pick(tags, "phone", "contact:phone") || "",
    email: pick(tags, "email", "contact:email") || "",
    address,
    hours: tags.opening_hours || "",
    social: ["contact:facebook", "contact:instagram", "contact:linkedin", "contact:twitter", "facebook", "instagram"].some((k) => tags[k]),
    brand: Boolean(tags.brand || tags.operator),
    lat, lon,
  };
  return { ...lead, ...scoreLead(lead) };
}

export function scoreLead(lead) {
  const reasons = [];
  let s = 0;
  const add = (n, why) => { s += n; reasons.push(`+${n} ${why}`); };
  const weight = { 1: 30, 2: 20, 3: 15 }[lead.tier] || 0;
  add(weight, `Tier ${lead.tier} priority`);
  if (lead.tier === 2 && !lead.website) add(25, "no website listed — visibly under-marketed");
  if (lead.tier !== 2 && lead.website) add(10, "has a website we can research");
  if (!lead.social) add(10, "no social profiles listed");
  if (lead.phone) add(10, "phone available");
  if (lead.email) add(10, "email available");
  if (lead.hours || lead.address) add(5, "established listing (address/hours)");
  if (lead.tier === 3 && lead.brand) add(10, "brand/operator — larger organization");
  const score = Math.min(100, s);
  const heat = score >= 75 ? "Hot" : score >= 50 ? "Warm" : "Cold";
  return { score, heat, reasons };
}

export function rank(elements, tier, areaKey) {
  const seen = new Set();
  return elements
    .filter((e) => e.tags?.name)
    .map((e) => toLead(e, tier, areaKey))
    .filter((l) => { const k = l.name.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}
