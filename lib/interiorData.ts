import type { Storefront } from "./mallData";

export type InteriorArchetype =
  | "apparel"
  | "luxury"
  | "beauty"
  | "technology"
  | "books"
  | "grocery"
  | "food"
  | "jewelry"
  | "footwear"
  | "fitness"
  | "service"
  | "entertainment"
  | "home"
  | "surf"
  | "department"
  | "big-box";

export type InteriorProfile = {
  archetype: InteriorArchetype;
  floor: string;
  wall: string;
  accent: string;
  fixture: string;
  metal: string;
  productColors: string[];
  light: "warm" | "neutral" | "bright" | "dramatic";
  density: number;
  signature: string;
  hero: boolean;
};

const defaults: Record<InteriorArchetype, Omit<InteriorProfile, "signature" | "hero">> = {
  apparel: {
    archetype: "apparel", floor: "#b9aea0", wall: "#eee8df", accent: "#b66f54",
    fixture: "#6d5c50", metal: "#2f3435", productColors: ["#d9c5a6", "#496d7e", "#a55c57", "#d8d5ce", "#4b4e52"],
    light: "neutral", density: 0.78,
  },
  luxury: {
    archetype: "luxury", floor: "#d6cab6", wall: "#eee8dc", accent: "#96734e",
    fixture: "#614b3c", metal: "#b09158", productColors: ["#d8c1a0", "#202426", "#955953", "#849078"],
    light: "warm", density: 0.46,
  },
  beauty: {
    archetype: "beauty", floor: "#e4e1db", wall: "#f5f1eb", accent: "#cc7d8d",
    fixture: "#27292c", metal: "#d7d3ca", productColors: ["#f4c0c7", "#b989a8", "#db965e", "#ece8d9", "#191b1d"],
    light: "bright", density: 0.72,
  },
  technology: {
    archetype: "technology", floor: "#d8d5cf", wall: "#f2f0ea", accent: "#91a9b1",
    fixture: "#cba979", metal: "#9ba3a5", productColors: ["#d9dde0", "#303638", "#91a7b5"],
    light: "bright", density: 0.52,
  },
  books: {
    archetype: "books", floor: "#8f755e", wall: "#dfd4c3", accent: "#526953",
    fixture: "#55402f", metal: "#343638", productColors: ["#b94343", "#d5a144", "#4d7195", "#75945d", "#e5dbcc"],
    light: "warm", density: 0.88,
  },
  grocery: {
    archetype: "grocery", floor: "#9e9c94", wall: "#eee9dc", accent: "#508356",
    fixture: "#8b6a47", metal: "#8d9694", productColors: ["#4c934e", "#d5a43f", "#d76448", "#7e4f98", "#e7dfc5"],
    light: "bright", density: 1,
  },
  food: {
    archetype: "food", floor: "#ad9072", wall: "#e7d5bd", accent: "#bb5d3f",
    fixture: "#704832", metal: "#3b3c3b", productColors: ["#e7a53a", "#be4938", "#5b8c59", "#e9d9b9"],
    light: "warm", density: 0.62,
  },
  jewelry: {
    archetype: "jewelry", floor: "#d4cec3", wall: "#eeeae3", accent: "#887657",
    fixture: "#5f5549", metal: "#c1a163", productColors: ["#f4e3a0", "#c7d8df", "#dcc6c6"],
    light: "dramatic", density: 0.42,
  },
  footwear: {
    archetype: "footwear", floor: "#aaa49c", wall: "#e8e4dc", accent: "#507185",
    fixture: "#5c5d59", metal: "#30383a", productColors: ["#e7e3db", "#d04f43", "#4976a8", "#d1a13f", "#25282b"],
    light: "neutral", density: 0.75,
  },
  fitness: {
    archetype: "fitness", floor: "#474a4a", wall: "#dddcd4", accent: "#6d4f94",
    fixture: "#383c3e", metal: "#b1b4b1", productColors: ["#72509b", "#f2d343", "#d9dbd8"],
    light: "bright", density: 0.72,
  },
  service: {
    archetype: "service", floor: "#c3beb4", wall: "#ebe8df", accent: "#51798a",
    fixture: "#756a5b", metal: "#777f80", productColors: ["#d9e0e2", "#567c8c", "#d6b35c"],
    light: "neutral", density: 0.38,
  },
  entertainment: {
    archetype: "entertainment", floor: "#323136", wall: "#25272c", accent: "#c85e75",
    fixture: "#24262b", metal: "#636a70", productColors: ["#df526e", "#4fc4c8", "#e2c84f", "#765ac5"],
    light: "dramatic", density: 0.82,
  },
  home: {
    archetype: "home", floor: "#c7b69b", wall: "#eee8da", accent: "#668071",
    fixture: "#8b6b4d", metal: "#555c5b", productColors: ["#d6c39f", "#789083", "#b86b5c", "#ede5d6"],
    light: "warm", density: 0.6,
  },
  surf: {
    archetype: "surf", floor: "#b59c7c", wall: "#e9e1d0", accent: "#3f8a91",
    fixture: "#806343", metal: "#4c5556", productColors: ["#eb9d47", "#3f91a0", "#d85f50", "#f0e6cf"],
    light: "neutral", density: 0.65,
  },
  department: {
    archetype: "department", floor: "#d1c7b7", wall: "#ece7de", accent: "#8b6a56",
    fixture: "#705746", metal: "#9b8f80", productColors: ["#c28f83", "#596f80", "#d8c7a5", "#4c5153"],
    light: "warm", density: 0.88,
  },
  "big-box": {
    archetype: "big-box", floor: "#a9aaa6", wall: "#efeee9", accent: "#bf353c",
    fixture: "#d4d1ca", metal: "#888f91", productColors: ["#ca3940", "#3f70a2", "#e1b143", "#5f985c", "#f0ede4"],
    light: "bright", density: 1,
  },
};

const luxuryNames = /Gucci|Hermès|Dior|CELINE|Saint Laurent|Balenciaga|Burberry|Dolce|Miu Miu|Moncler|Valentino|Brunello|Golden Goose|Chanel|Bottega|Armani|Margiela|Prada|Max Mara|Loewe|Louis Vuitton|Zegna|RIMOWA/i;
const jewelryNames = /Cartier|Tiffany|Harry Winston|Bulgari|OMEGA|Breitling|Rolex|Montblanc|Panerai|Grand Seiko|Ben Bridge|Swarovski|Maui Divers|Na Hoku|Hublot|TAG Heuer|Kay Jewelers|Fossil|PANDORA|Swatch/i;
const beautyNames = /Sephora|Aēsop|Face Shop|Bath & Body|Kailua Crystals|mālie|Salon|\bSpa\b|LaserAway/i;
const technologyNames = /Apple|Tesla|AT&T|T-Mobile|Spectrum|Evo Gadgets/i;
const footwearNames = /Foot Locker|Skechers|Famous Footwear|Shoe Palace|Journeys|Vans|HOKA|Oakley|Ray-Ban|Sunglass|QUAY|Eyeland|LensCrafters/i;
const entertainmentNames = /Dave & Buster|Jungle Fun|Cat Cafe|Escape Game|Game Show|Kids City|Space 62|Pop Mart|Kpop Friends|BoxLunch|Hot Topic|Kawaii Kingdom|Moomin|IT'SUGAR|LEGO|Children's Play|The Gallery|Fanfancy/i;
const homeNames = /SoHa Living|Noho Home|CocoNene|Martin & MacArthur|Zwilling|Koawood|Happy Wahine/i;
const surfNames = /Rip Curl|Local Motion|T&C Surf|Aloha Collection|Hawaiian Island Creations|Kahala|Tori Richard|Reyn Spooner|KaiAloha|Hae Hawaiʻi|Lexbreezy|Tanoa|Manaola|Kahulaleʻa/i;
const serviceNames = /Guest Services|Post Office|Bank|Currency|City Hall|Dry Cleaners|Barbershop|Massage|Studs|Card Lounge|Pearl Plus|CBD|Health Korea/i;
const foodNames = /Coffee|Cafe|Café|Ramen|Sushi|Burger|Barbecue|BBQ|Chicken|Shrimp|Pizza|Bakery|Tea|Lemon|Jamba|CINNABON|Pretzel|Gelato|Steak|Dumpling|Szechuan|Patisserie|Sandwich|Pho|Restaurant|Grill|Teppanyaki|Izakaya|Assaggio|Food|Market|Poi Bowl|Ahi|Poke|Cookie|Candies|Minamoto|Häagen|Eggs|Baskin|Yogurt|Yoajung|Nara|Tandoori|Champon|Manna Myon|Señor Pepé|Jack in the Box|Jollibee|Raising Cane|Chick-fil-A|Panda Express|Olive Garden|Texas de Brazil|Mai Tai|Morton|GEN Korean|Jade Dynasty|Shabuya/i;

const heroOverrides: Record<string, Partial<InteriorProfile> & { signature: string }> = {
  "Apple": { floor: "#d8d7d1", wall: "#f4f3ef", accent: "#9aaeb3", fixture: "#d0ad7b", metal: "#a4aaac", light: "bright", density: 0.48, signature: "Light-oak product tables, pale stone floor, full-height glass and a luminous Today at Apple video wall" },
  "Aritzia": { floor: "#c8bba8", wall: "#e8dfd2", accent: "#93765d", fixture: "#a68d70", light: "warm", density: 0.42, signature: "Gallery-like limestone tones, sculptural seating and sparse fashion rails" },
  "Barnes & Noble Booksellers": { archetype: "books", floor: "#8d725a", wall: "#ddd0bb", accent: "#3e6049", fixture: "#4d3829", density: 1, signature: "Tall dark-wood bookshelves, new-release tables, reading nooks and café cues" },
  "Bloomingdale's": { archetype: "department", floor: "#d8d1c7", wall: "#ece6da", accent: "#16191b", fixture: "#ece8df", metal: "#ad9267", density: 1, signature: "Black-and-white cosmetics floor, warm wood ceiling grid, glass jewelry islands and suspended art" },
  "Chanel": { floor: "#ddd5c7", wall: "#eee9df", accent: "#151719", fixture: "#1c1d1f", metal: "#bd9c64", density: 0.42, signature: "Black, white and gold salon with sunset-toned accents, lit niches and a 24-karat gold-leaf shoe-wall cue" },
  "Cartier": { floor: "#d2c5b1", wall: "#e8ddcb", accent: "#8d1f29", fixture: "#563b35", metal: "#c3a66d", signature: "Deep Cartier-red portals, warm walnut and gold-edged jewelry vitrines" },
  "Dior": { floor: "#c9c4bc", wall: "#ece9e3", accent: "#7f8990", fixture: "#d8d2c8", metal: "#b9aa8d", density: 0.4, signature: "Soft gray salon, parquet cues, decorative lattice and backlit accessory niches" },
  "Foodland Farms": { archetype: "grocery", floor: "#92938f", wall: "#ebe4d4", accent: "#397347", fixture: "#8c6845", density: 1, signature: "Local-market produce islands, prepared-food counters, warm timber beams and overhead department signs" },
  "GEN Korean BBQ House": { archetype: "food", floor: "#35363d", wall: "#c9c4bc", accent: "#376fc4", fixture: "#383a40", metal: "#aeb2b0", density: 0.9, signature: "Large Korean barbecue dining room with 72 built-in grill tables, stainless hoods and saturated blue uplighting" },
  "Gucci": { floor: "#d3c4a9", wall: "#e6dece", accent: "#315a44", fixture: "#7a5841", metal: "#bd955c", density: 0.47, signature: "Patterned stone floor, floral lounge seating, brass rails and illuminated handbag walls" },
  "Hermès": { floor: "#c8b28e", wall: "#e9deca", accent: "#d36b2f", fixture: "#755239", metal: "#b59661", density: 0.42, signature: "Leather-goods salons in honeyed wood with Hermès-orange portals and silk displays" },
  "Louis Vuitton": { floor: "#c4ad8c", wall: "#dfd2bd", accent: "#9c724d", fixture: "#6b4b34", metal: "#b69761", density: 0.48, signature: "Venetian-plaster and warm-wood rooms with a tall trunk wall, stone-and-glass stair cue and luminous LED tower" },
  "Liliha Bakery": { archetype: "food", floor: "#b79f86", wall: "#eee0ce", accent: "#d85d70", fixture: "#704b39", metal: "#a5a5a0", density: 0.78, signature: "Classic local bakery-counter atmosphere with a long glass pastry case, diner seating and pink cake-box accents" },
  "Martin & MacArthur": { archetype: "home", floor: "#9d7c59", wall: "#e4d5c1", accent: "#6e4d34", fixture: "#6a462e", metal: "#826d55", density: 0.68, signature: "Koa-wood gallery with polished furniture, island-made gifts and museum-like warm lighting" },
  "Macy's": { archetype: "department", floor: "#d8d0c2", wall: "#e9e4da", accent: "#a4222b", fixture: "#e1ddd5", metal: "#9c9487", density: 1, signature: "Cream tile, open jewelry islands, mannequin pads and broad escalator sightlines" },
  "Nordstrom": { archetype: "department", floor: "#c6b6a1", wall: "#e7dfd3", accent: "#594337", fixture: "#694f3e", metal: "#a68e6b", density: 0.92, signature: "Bright three-level fashion floor with warm walnut tables, shoe salons and a compact Ruscello bar-lounge vignette" },
  "Rolex": { floor: "#c7b99f", wall: "#e8deca", accent: "#315c48", fixture: "#594735", metal: "#c0a363", density: 0.38, signature: "Rolex-green presentation wall, warm wood and gold-trimmed watch vitrines" },
  "Sephora": { floor: "#e8e4dc", wall: "#f0ede7", accent: "#17191b", fixture: "#202225", metal: "#b9babc", density: 0.85, signature: "Black-and-white striping, long cosmetic gondolas, mirror stations and bright linear lighting" },
  "Tanaka of Tokyo": { archetype: "food", floor: "#4d443b", wall: "#d9ccb9", accent: "#a52d2d", fixture: "#493c34", metal: "#b7b9b6", density: 0.74, signature: "Teppanyaki dining room organized around stainless communal grill tables and warm timber dividers" },
  "Target": { archetype: "big-box", floor: "#a2a49f", wall: "#eeede8", accent: "#c72f3a", fixture: "#d6d3cc", metal: "#858c8d", density: 1, signature: "Polished gray floor, red checklanes, wide grocery runs, local aloha merchandise and an entrance art cue" },
  "Tesla": { archetype: "technology", floor: "#c9cbca", wall: "#eeefec", accent: "#b7282f", fixture: "#e3e2dd", metal: "#9ca2a3", density: 0.34, signature: "Minimal white showroom with a display vehicle, configuration desk and charging wall" },
  "The LEGO Store": { archetype: "entertainment", floor: "#d8b72f", wall: "#f0df72", accent: "#d92e2e", fixture: "#e7d34f", metal: "#777a78", density: 0.9, signature: "Yellow play floor, colorful set walls, build tables and oversized brick sculptures" },
  "Tiffany & Co.": { floor: "#d5d2c8", wall: "#e8e7e0", accent: "#75c9c7", fixture: "#eee8df", metal: "#b7a06f", density: 0.38, signature: "Tiffany-blue portals, pale salon finishes and crystalline jewelry cases" },
  "Tori Richard": { archetype: "surf", floor: "#b4926c", wall: "#eadcc8", accent: "#2f7180", fixture: "#a88764", density: 0.64, signature: "Light-wood island boutique with stone alcoves, woven pendants and teal seating with yellow bolsters" },
  "Reyn Spooner": { archetype: "surf", floor: "#aa8f70", wall: "#e8ddcc", accent: "#42717e", fixture: "#79583f", density: 0.7, signature: "Heritage aloha-shirt shop with reverse-print color walls, timber racks and island-history graphics" },
  "lululemon": { archetype: "apparel", floor: "#a8a39a", wall: "#e8e5de", accent: "#a92838", fixture: "#5e5650", metal: "#3c4142", density: 0.7, signature: "Airy athletic boutique with pale wood display tables, technical apparel walls and a community message zone" },
  "Uniqlo": { floor: "#bdafa0", wall: "#eee9df", accent: "#dc2933", fixture: "#b59a78", metal: "#858a89", density: 0.94, signature: "Open two-level feel, red LED ticker bands, mirrored surfaces and dense Hawaiʻi-exclusive graphic tee walls" },
  "ZARA": { floor: "#c5c2ba", wall: "#e9e7e1", accent: "#2d3031", fixture: "#8f8a80", metal: "#5a5e5e", density: 0.7, signature: "Minimal gray gallery with long garment rails, neutral mannequins and broad sightlines" },
};

function inferArchetype(store: Pick<Storefront, "name" | "category">): InteriorArchetype {
  const { name, category } = store;
  if (/Nordstrom|Macy's|Bloomingdale/i.test(name)) return "department";
  if (/Target|Marshalls|Ross Dress|Longs Drugs/i.test(name)) return "big-box";
  if (/Foodland|Nijiya|Vitamin Shoppe|GNC/i.test(name)) return "grocery";
  if (/Barnes & Noble/i.test(name)) return "books";
  if (/Planet Fitness|Roger Dunn Golf/i.test(name)) return "fitness";
  if (technologyNames.test(name)) return "technology";
  if (jewelryNames.test(name)) return "jewelry";
  if (luxuryNames.test(name)) return "luxury";
  if (beautyNames.test(name)) return "beauty";
  if (footwearNames.test(name)) return "footwear";
  if (entertainmentNames.test(name)) return "entertainment";
  if (homeNames.test(name)) return "home";
  if (surfNames.test(name)) return "surf";
  if (category === "food" || foodNames.test(name)) return "food";
  if (category === "service" || serviceNames.test(name)) return "service";
  return "apparel";
}

function tint(hex: string, name: string, amount = 0.055) {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) hash = (hash * 31 + name.charCodeAt(index)) | 0;
  const direction = (Math.abs(hash) % 3) - 1;
  const value = Number.parseInt(hex.slice(1), 16);
  const channels = [value >> 16, (value >> 8) & 255, value & 255].map((channel) =>
    Math.max(0, Math.min(255, Math.round(channel + 255 * amount * direction))),
  );
  return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

export function getInteriorProfile(store: Pick<Storefront, "name" | "category">): InteriorProfile {
  const archetype = inferArchetype(store);
  const base = defaults[archetype];
  const override = heroOverrides[store.name];
  const signature = override?.signature ?? `${archetype.replace("-", " ")} interior with store-specific fixtures, displays and merchandise`;
  return {
    ...base,
    floor: tint(base.floor, store.name),
    wall: tint(base.wall, `${store.name}-wall`, 0.035),
    accent: tint(base.accent, `${store.name}-accent`, 0.045),
    ...override,
    archetype: override?.archetype ?? archetype,
    signature,
    hero: Boolean(override),
  };
}

export const interiorArchetypeLabels: Record<InteriorArchetype, string> = {
  apparel: "Fashion showroom",
  luxury: "Luxury salon",
  beauty: "Beauty studio",
  technology: "Technology showroom",
  books: "Bookshop",
  grocery: "Market interior",
  food: "Restaurant or food counter",
  jewelry: "Jewelry salon",
  footwear: "Footwear showroom",
  fitness: "Fitness interior",
  service: "Service interior",
  entertainment: "Entertainment interior",
  home: "Home and design showroom",
  surf: "Island and surf shop",
  department: "Department store floor",
  "big-box": "Large-format store",
};
