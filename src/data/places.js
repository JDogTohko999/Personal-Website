import places from './places.json';

// Map data for the "places" section (extracted from the original WorldMap.jsx).
//
// THE TOUR (switched off on the site since Dec 2026; `tour` on TourGlobe turns it back on):
//   The touring globe (src/components/TourGlobe.jsx) flies between every place in
//   places.json that has `tour` set. `tour: 3` means "third stop"; stops are visited in number order, then it loops.
//   `tour: true` also works (those go after the numbered ones, in list order).
//   To drop a stop, delete its `tour` line (or set `tour: false`). To add one, give it a number.
//   The caption shows the place's `name` and `description`.
//   Current tour: Cambridge (home) -> Wyckoff -> London -> Valencia -> Marrakesh -> Kingston
//                 -> Antigua -> the Bay -> back to Cambridge.
//
// Exports:
//   geoUrl               TopoJSON of world countries (world-atlas 110m) for react-simple-maps.
//                        Country features are matched by numeric id ("840") or properties.ISO_A3.
//   cities               Every VISITED place; each has a marker + popup.
//                        { id, name, coordinates: [lon, lat], countryCode: [ISO_A3, ISO_numeric],
//                          description, images: string[], tour?: number | boolean, home?: true, lived?: true }
//                        `lived` places are drawn in their own colour; the rest are "visited".
//   goingSoon            Country codes (ISO_A3 and numeric, mixed) filled as "going" (no markers).
//   bucketList           Country codes (ISO_A3 and numeric, mixed) filled as "bucket list".
//   visitedCountryCodes  Set of every code in cities[].countryCode (a country is "visited" if in it).
//   citiesByCountry      { [numeric country code]: city[] }, used for the per-country glow.
//   getCountryCategory   (geo) => 'visited' | 'goingSoon' | 'bucketList' | null for a geography feature.
//   categoryColors       Colors the original map used for each category.
//   mapDefaults          Original projection / size / initial center constants (geoEqualEarth).
//   homePlace            The city with `home: true` (Cambridge / Boston).
//   tourPlaces           Cities with `tour` set, in tour order (see THE TOUR above).

export const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

// VISITED places only (with markers and popups). They live in places.json so the editor at
// /places/edit (dev server only, server/places.js) can write to them; editing the file by hand works too.
// The file's order is the order on the Places wall: where Jason has lived first, in the order given (Dec 2026), then
// newest first by each place's latest photo, and the ones without photos last.
export const cities = places;

// Countries for going soon and bucket list
// Going soon was dropped (Jason, Nov 2026): Armenia joined the bucket list. Kept empty so the category code still works.
export const goingSoon = [];
export const bucketList = [
  'ARM', '051', 'BRA', '076', 'IND', '356', 'MNG', '496', 'NPL', '524', 'NGA', '566',
];

export const visitedCountryCodes = new Set(
  cities.flatMap((city) => city.countryCode)
);

// Group cities by country code (numeric code)
export const citiesByCountry = cities.reduce((grouped, city) => {
  const key = city.countryCode[1] || city.countryCode[0];
  (grouped[key] = grouped[key] || []).push(city);
  return grouped;
}, {});

export const getCountryCategory = (geo) => {
  const id = geo.id;
  const iso = geo.properties?.ISO_A3;
  if (visitedCountryCodes.has(id) || visitedCountryCodes.has(iso)) return 'visited';
  if (goingSoon.includes(id) || goingSoon.includes(iso)) return 'goingSoon';
  if (bucketList.includes(id) || bucketList.includes(iso)) return 'bucketList';
  return null;
};

export const categoryColors = {
  visited: '#f4cc67', // marker/glow color; visited country base fill stays `base`
  goingSoon: '#5eb822',
  bucketList: '#A78BFA',
  base: '#374151',
  stroke: '#1F2937',
};

export const mapDefaults = {
  projection: 'geoEqualEarth',
  projectionConfig: { scale: 140, center: [0, 0] },
  width: 800,
  height: 560,
  initialCenter: [8, -34],
};

export const homePlace = cities.find((c) => c.home) || null;

const tourRank = (c) => (typeof c.tour === 'number' ? c.tour : Infinity);
export const tourPlaces = cities
  .map((c, i) => [c, i])
  .filter(([c]) => c.tour)
  .sort((a, b) => tourRank(a[0]) - tourRank(b[0]) || a[1] - b[1])
  .map(([c]) => c);
