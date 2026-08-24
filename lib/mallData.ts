export type Wing = "ʻEwa" | "Center Court" | "Diamond Head" | "Mauka" | "Makai";

export type Storefront = {
  name: string;
  level: number;
  x: number;
  z: number;
  rotation: number;
  width: number;
  depth: number;
  wing: Wing;
  category: "shop" | "food" | "service" | "anchor";
  color: string;
};

export type Destination = {
  id: string;
  name: string;
  detail: string;
  level: number;
  x: number;
  z: number;
  yaw: number;
  category: "landmark" | "wing" | "dining" | "parking" | "arrival";
};

export type Landmark = {
  name: string;
  detail: string;
  x: number;
  z: number;
  level: number;
  radius: number;
};

export type NestedVenue = {
  name: string;
  parent: string;
  parentLevel: number;
  offsetU: number;
  offsetV: number;
  category: "shop" | "food" | "service";
  detail: string;
};

export const LEVEL_HEIGHT = 9;

export const levelNames = [
  "Street Level 1",
  "Mall Level 2",
  "Level 3",
  "Hoʻokipa Terrace · Level 4",
];

const colors = [
  "#d6b98d",
  "#8bb5ae",
  "#d58a75",
  "#9aa7bd",
  "#a7b879",
  "#c69aba",
  "#d7c56e",
  "#82a6c4",
  "#bc8e67",
  "#8fb19a",
];

const l1Ewa = [
  "Nijiya Market", "Marshalls", "Dave & Buster's",
  "U.S. Post Office", "BRUG", "Aliʻi Coffee Co.", "Spectrum",
  "Hawaiʻi's Finest", "Jeans Warehouse", "Massage Palace", "LaserAway",
  "Territorial Savings Bank", "The Vitamin Shoppe", "Nagasaki Champon By Ringer Hut",
  "L&L Hawaiian Barbecue", "Tandoori Express",
  "Koawood Ranch", "Studs", "Noho Home", "Evo Gadgets",
  "Lagree Oahu", "Tricked Out Phone Repair", "Vim N\" Vigor Health & Fitness",
  "Starbucks", "ABC Stores", "Hawaiian Island Creations",
];

const l1Center = [
  "Guest Services", "ABC Stores", "AT&T", "Big Island Candies",
  "Island Vintage Coffee", "The Cookie Corner", "Moomin Shop Hawaiʻi",
  "CocoNene", "Manaola", "Happy Wahine", "LUPICIA", "K. Minamoto",
  "Teapresso Bar", "Swatch", "San Lorenzo Bikinis", "Kailua Crystals",
  "Jungle Fun Island", "Cat Cafe MOFF", "Baskin-Robbins", "Global Currency",
  "Bedmart", "Balsam Hill Studio", "Bearberry", "E&K Jewelry", "GRATiAE",
  "H.I.S. Hawaii", "Hawaii Vault", "Honolulu Sunglass Shop", "Jejubing Dessert Cafe",
  "Two Palms", "Wai Nani Gifts", "Lids", "Sunglass Hut", "The Cookie Corner",
  "Kawaii Kingdom",
];

const l1Diamond = [
  "Barnes & Noble Booksellers", "Assaggio", "Goma Tei Ramen", "Honolulu Satellite City Hall",
  "Old Navy", "Ross Dress for Less", "Famous Footwear", "Hilo Hattie",
  "Eyeland Hawaiʻi", "GNC", "Locker Room by Lids", "Eco Town",
  "Aloha Dry Cleaners And Laundry", "Volcano", "Meet Fresh", "GangnamCha",
  "Roger Dunn Golf Hawaiʻi", "Planet Fitness", "Eggs ʻn Things", "Cho Dang Restaurant",
  "Amaterasu", "Body Balance", "POPOKI MASSAGE", "V", "Agua Cabana", "Aloha Lane",
  "Mrs. Fields", "L1 Iniki Popcorn", "Aloha Accessories And Cases", "Innovative Foto",
];

const makaiMarket = [
  "Jollibee", "Raising Cane's", "Chick-fil-A", "Panda Express",
  "Yummy Korean BBQ", "Lahaina Chicken", "Steak & Fish Company",
  "Fumi's Kahuku Shrimp", "Ala Moana Poi Bowl", "Aja Sushi & Bento",
  "Bodega Smash Burgers", "Poke & Box", "Naniwa-Ya Ramen", "Manna Myon",
  "Moana Sushi", "Little Café Siam", "Jack in the Box", "Sbarro The Original New York Pizza",
  "Charleys Philly Steaks", "Señor Pepé", "CINNABON", "Auntie Anne's",
  "Jamba Juice", "Happy Lemon", "Sunrise Shack", "Häagen-Dazs",
  "The Coffee Bean & Tea Leaf", "Honolulu Cookie Company", "Zagu", "Yoajung",
  "Aloha Pho And Sugarcane Juices", "Island Crepes & Lemonade", "La Brisket",
  "Mr. Cow Hawaii", "Roots & Greens", "See’s Candies", "Steak Teppei",
];

const l2Ewa = [
  "Uniqlo", "ZARA", "Aritzia", "lululemon", "Sephora", "Victoria's Secret",
  "Longs Drugs", "Gucci", "Hermès", "Dior", "CELINE", "Saint Laurent",
  "Balenciaga", "Burberry", "Dolce & Gabbana", "Miu Miu", "Moncler",
  "Valentino", "Brunello Cucinelli", "Golden Goose", "Coach", "Tory Burch",
  "Marc Jacobs", "Madewell", "Zimmermann", "Johnny Was", "Aēsop",
  "RIMOWA", "TUMI", "Zegna", "TAG Heuer", "Hublot", "Na Hoku",
  "Tesla", "Genki Sushi", "Shabuya", "Rokkaku Hamakatsu", "The Alley",
  "Tanaka Ramen & Izakaya", "Gelato Bar", "gorjana", "Psycho Bunny",
  "SkinCeuticals SkinLab™ Honolulu", "L’Occitane", "Dior", "Jamba Juice", "Prada",
];

const l2Center = [
  "Chanel", "Cartier", "Tiffany & Co.", "Bottega Veneta", "Giorgio Armani",
  "Harry Winston", "Canada Goose", "Maison Margiela Paris", "Prada", "Max Mara",
  "Rothy's", "SoHa Living", "Morton's The Steakhouse", "Supreme Dumplings",
  "SXY Szechuan", "Bulgari", "OMEGA", "Breitling", "Loewe", "Michael Kors",
  "2bdesired", "abercrombie kids", "Crocs", "Lume Harmony", "Meta Lab", "Ua Hawaii",
  "Wabisabi - Hawaii",
];

const l2Diamond = [
  "Apple", "Louis Vuitton", "Rolex", "Montblanc", "Panerai", "Grand Seiko",
  "Ben Bridge", "LeSportsac", "Ray-Ban", "Swarovski", "Martin & MacArthur",
  "Maui Divers Jewelry", "Reyn Spooner", "Kahala", "Tori Richard",
  "Levi's", "Bath & Body Works", "Alo Yoga", "GANNI", "TravisMathew",
  "Zwilling J. A. Henckels", "Patisserie La Palme D'Or", "Premier Barbershop",
  "Banyan Tree Tattoo", "Valextra", "Evo", "Herve Chapelier", "Mani Pedi Spa",
];

const l2Target = [
  "The Escape Game", "Great Big Game Show", "PANDORA",
  "The Face Shop", "Lexbreezy Hawaiʻi", "Coconut Ave", "Around The Pearl",
  "Ocean Queen", "Pink Box", "Potobox", "Kawaii Kingdom", "Health Korea",
  "Green Planet CBD", "Hae Hawaiʻi", "Pearl Plus",
  "Kpop Friends", "ITL Golf Club",
];

const lanai = [
  "Teppanyaki Farmer", "Musubi Cafe Iyasume", "Mahaloha Burger",
  "Yung Yee Kee Dim Sum", "Kamukura", "Seoul Mix", "Sharetea",
  "Ahi & Vegetable", "Agave And Vine", "Mana Sandwiches", "HiTea Cafe",
  "BRUG", "Musubi Cafe Iyasume",
];

const l3Ewa = [
  "The LEGO Store", "The North Face", "American Eagle Outfitters", "Gap", "GapKids",
  "BoxLunch", "Hot Topic", "Foot Locker", "Skechers", "Oakley", "Rip Curl",
  "Local Motion", "T&C Surf Designs", "Columbia Sportswear", "Aloha Collection",
  "Brandy Melville", "Windsor", "Garage", "Zumiez", "Claire's", "QUAY",
  "LensCrafters", "Fossil", "Kay Jewelers", "T-Mobile", "mālie",
  "Laine Honolulu", "Kahulaleʻa", "KaiAloha Supply", "Tanoa",
  "Island Brew Coffeehouse", "Mango Mango Dessert", "Rakuten Card Lounge",
  "Alia At 888 Ala Moana", "Always A.Line", "Lovisa", "Ocean Creations",
  "Sugar Sugar Hawaii", "The Agency", "Lids",
];

const l3Center = [
  "Anthropologie", "Abercrombie & Fitch", "Tommy Bahama", "YETI",
  "Lacoste", "Crazy Shirts", "HOKA", "Miniso", "Honolulu Coffee Co.",
  "Hawaiian Island Creations", "Mahina", "Makena", "Sweet As Ice Cream",
  "Ho'āla Salon and Spa - Aveda", "Hawaii Modern Realty", "Hawaii Wellness Llc",
  "Honolulu Dental Care", "J Plastic Surgery/Hawaii Ear Nose Throat", "Jung Hoon Ji, Cpa",
  "Kenneth H Arakawa Dds", "Kim Kyo Young, Md", "Kurt I. Uyehara, Dds",
  "Samuel C.H. Lo, Md",
];

const l3Diamond = [
  "Hollister Co.", "Vans", "PacSun", "Journeys", "Shoe Palace",
  "85°C Bakery Cafe", "Dodgers Clubhouse", "Sunglass Hut",
  "Brighton Collectibles",
  "Pop Mart",
];

const l3Target = [
  "IT'SUGAR", "Buffalo Wild Wings", "Space 62", "Fanfancy+", "LUCKY STRIKE SOCIAL",
  "Sunglass Hut",
];

const l4Dining = [
  "Mai Tai's", "Olive Garden", "GEN Korean BBQ House", "Texas de Brazil",
  "California Pizza Kitchen", "Tanaka of Tokyo", "Jade Dynasty Seafood Restaurant",
  "Mama Pho",
];

const storefronts: Storefront[] = [];

function addHorizontal(
  names: string[],
  level: number,
  x1: number,
  x2: number,
  zCenter: number,
  wing: Wing,
  category: Storefront["category"] = "shop",
  depth = 20,
) {
  const perSide = Math.ceil(names.length / 2);
  const span = Math.abs(x2 - x1);
  const width = Math.max(5.5, Math.min(13, span / Math.max(perSide, 1)) - 0.5);
  names.forEach((name, index) => {
    const side = index % 2;
    const slot = Math.floor(index / 2);
    const t = perSide <= 1 ? 0.5 : slot / (perSide - 1);
    const x = x1 + (x2 - x1) * t;
    storefronts.push({
      name,
      level,
      x,
      z: zCenter + (side ? 23 : -23),
      rotation: side ? Math.PI : 0,
      width,
      depth,
      wing,
      category,
      color: colors[(storefronts.length + level * 3) % colors.length],
    });
  });
}

function addVertical(
  names: string[],
  level: number,
  z1: number,
  z2: number,
  xCenter: number,
  wing: Wing,
  category: Storefront["category"] = "shop",
) {
  const perSide = Math.ceil(names.length / 2);
  const span = Math.abs(z2 - z1);
  const width = Math.max(5.5, Math.min(12, span / Math.max(perSide, 1)) - 0.5);
  names.forEach((name, index) => {
    const side = index % 2;
    const slot = Math.floor(index / 2);
    const t = perSide <= 1 ? 0.5 : slot / (perSide - 1);
    const z = z1 + (z2 - z1) * t;
    storefronts.push({
      name,
      level,
      x: xCenter + (side ? 25 : -25),
      z,
      rotation: side ? -Math.PI / 2 : Math.PI / 2,
      width,
      depth: 20,
      wing,
      category,
      color: colors[(storefronts.length + level * 3) % colors.length],
    });
  });
}

addHorizontal(l1Ewa, 0, -297, -80, 0, "ʻEwa");
addHorizontal(l1Center, 0, -65, 55, 0, "Center Court");
addHorizontal(l1Diamond, 0, 70, 295, 0, "Diamond Head");
addHorizontal(makaiMarket, 0, -75, 55, 80, "Makai", "food", 14);

addHorizontal(l2Ewa, 1, -295, -78, 0, "ʻEwa");
addHorizontal(l2Center, 1, -64, 54, 0, "Center Court");
addHorizontal(l2Diamond, 1, 68, 295, 0, "Diamond Head");
addVertical(l2Target, 1, -96, -50, 95, "Mauka");
addHorizontal(lanai, 1, 160, 270, -87, "Diamond Head", "food");

addHorizontal(l3Ewa, 2, -295, -72, 0, "ʻEwa");
addHorizontal(l3Center, 2, -58, 58, 0, "Center Court");
addHorizontal(l3Diamond, 2, 72, 295, 0, "Diamond Head");
addVertical(l3Target, 2, -96, -50, 95, "Mauka");

addHorizontal(l4Dining, 3, 95, 285, 55, "Diamond Head", "food");

// Centerstage occupies the center of the Street Level south bay. These three
// smaller tenants sit on the adjacent Makai arcade instead of intersecting the
// performance platform and its audience seating.
[
  ["Happy Wahine", 72],
  ["K. Minamoto", 88],
  ["Swatch", 104],
].forEach(([name, x]) => {
  const store = storefronts.find((item) => item.level === 0 && item.name === name);
  if (store) Object.assign(store, { x, z: 80, rotation: 0, depth: 14, wing: "Makai" as Wing });
});
const cocoNene = storefronts.find((item) => item.level === 0 && item.name === "CocoNene");
if (cocoNene) Object.assign(cocoNene, { x: -26.7, width: 11.2 });
const johnnyWas = storefronts.find((item) => item.level === 1 && item.name === "Johnny Was");
if (johnnyWas) Object.assign(johnnyWas, { x: -74, z: 23, rotation: Math.PI, wing: "Center Court" as Wing });

// Centerstage's historic performance platform occupies the south Center Court
// threshold. These suites continue along the quieter Mauka arcade so neither
// their glass nor their enter actions clip through the stage structure.
[
  "Kailua Crystals", "Cat Cafe MOFF", "Global Currency",
  "Balsam Hill Studio", "E&K Jewelry", "H.I.S. Hawaii",
].forEach((name, index) => {
  const store = storefronts.find((item) => item.level === 0 && item.name === name);
  if (store) Object.assign(store, { x: -55 + index * 22, z: -52, rotation: 0, width: 12, depth: 18, wing: "Mauka" as Wing });
});

// Large anchors use their actual broad mall thresholds instead of being squeezed
// into the inline-store rhythm. Repeated names represent distinct public floors.
storefronts.push(
  { name: "Foodland Farms", level: 0, x: -307.5, z: 72, rotation: Math.PI / 2, width: 72, depth: 50, wing: "ʻEwa", category: "anchor", color: "#397347" },
  { name: "Nordstrom", level: 1, x: -304.5, z: 0, rotation: Math.PI / 2, width: 94, depth: 68, wing: "ʻEwa", category: "anchor", color: "#6f5947" },
  { name: "Nordstrom", level: 2, x: -304.5, z: 0, rotation: Math.PI / 2, width: 94, depth: 68, wing: "ʻEwa", category: "anchor", color: "#6f5947" },
  { name: "Bloomingdale's", level: 1, x: -180, z: 49, rotation: Math.PI, width: 104, depth: 66, wing: "Makai", category: "anchor", color: "#202224" },
  { name: "Bloomingdale's", level: 2, x: -180, z: 49, rotation: Math.PI, width: 104, depth: 66, wing: "Makai", category: "anchor", color: "#202224" },
  { name: "Target", level: 1, x: 96, z: -112, rotation: 0, width: 108, depth: 38, wing: "Mauka", category: "anchor", color: "#c72f3a" },
  { name: "Target", level: 2, x: 96, z: -112, rotation: 0, width: 108, depth: 38, wing: "Mauka", category: "anchor", color: "#c72f3a" },
  { name: "Macy's", level: 0, x: 302.6, z: 5, rotation: -Math.PI / 2, width: 106, depth: 72, wing: "Diamond Head", category: "anchor", color: "#a4222b" },
  { name: "Macy's", level: 1, x: 302.6, z: 5, rotation: -Math.PI / 2, width: 106, depth: 72, wing: "Diamond Head", category: "anchor", color: "#a4222b" },
  { name: "Macy's", level: 2, x: 302.6, z: 5, rotation: -Math.PI / 2, width: 106, depth: 72, wing: "Diamond Head", category: "anchor", color: "#a4222b" },
  { name: "Macy's", level: 3, x: 302.6, z: 5, rotation: -Math.PI / 2, width: 106, depth: 72, wing: "Diamond Head", category: "anchor", color: "#a4222b" },
);

const foodNames = new Set([
  "Starbucks", "Jejubing Dessert Cafe", "Mrs. Fields", "L1 Iniki Popcorn",
  "Jamba Juice", "BRUG", "IT'SUGAR", "Buffalo Wild Wings",
]);
const serviceNames = new Set([
  "Guest Services", "U.S. Post Office", "Global Currency", "Honolulu Satellite City Hall",
  "Lagree Oahu", "Tricked Out Phone Repair", "Vim N\" Vigor Health & Fitness",
  "H.I.S. Hawaii", "Body Balance", "POPOKI MASSAGE", "SkinCeuticals SkinLab™ Honolulu",
  "Banyan Tree Tattoo", "Mani Pedi Spa", "Alia At 888 Ala Moana", "The Agency",
  "Hawaii Modern Realty", "Hawaii Wellness Llc", "Honolulu Dental Care",
  "J Plastic Surgery/Hawaii Ear Nose Throat", "Jung Hoon Ji, Cpa", "Kenneth H Arakawa Dds",
  "Kim Kyo Young, Md", "Kurt I. Uyehara, Dds", "Samuel C.H. Lo, Md",
]);
storefronts.forEach((store) => {
  if (foodNames.has(store.name)) store.category = "food";
  else if (serviceNames.has(store.name)) store.category = "service";
});

export const nestedVenues: NestedVenue[] = [
  { name: "Barnes & Noble Café", parent: "Barnes & Noble Booksellers", parentLevel: 0, offsetU: 0, offsetV: -13, category: "food", detail: "Bookshop café nested inside Barnes & Noble" },
  { name: "ELEVEN", parent: "Foodland Farms", parentLevel: 0, offsetU: -23, offsetV: -11, category: "food", detail: "Wine, cocktail and dining counter inside Foodland Farms" },
  { name: "HI Steaks", parent: "Foodland Farms", parentLevel: 0, offsetU: -8, offsetV: -16, category: "food", detail: "Local steak counter inside Foodland Farms" },
  { name: "The Bar", parent: "Foodland Farms", parentLevel: 0, offsetU: 8, offsetV: -16, category: "food", detail: "Foodland Farms bar counter" },
  { name: "The Coffee Bean & Tea Leaf", parent: "Foodland Farms", parentLevel: 0, offsetU: 23, offsetV: -11, category: "food", detail: "Coffee counter inside Foodland Farms" },
  { name: "Liliha Bakery", parent: "Macy's", parentLevel: 0, offsetU: -22, offsetV: -18, category: "food", detail: "Bakery and diner venue inside Macy’s" },
  { name: "Starbucks", parent: "Macy's", parentLevel: 0, offsetU: 22, offsetV: -18, category: "food", detail: "Coffee counter inside Macy’s" },
  { name: "Starbucks", parent: "Target", parentLevel: 1, offsetU: 24, offsetV: -14, category: "food", detail: "Coffee counter inside Target" },
  { name: "Ebar", parent: "Nordstrom", parentLevel: 1, offsetU: -18, offsetV: -18, category: "food", detail: "Nordstrom espresso bar" },
  { name: "Habitant", parent: "Nordstrom", parentLevel: 1, offsetU: 18, offsetV: -18, category: "food", detail: "Nordstrom restaurant and bar" },
  { name: "Ruscello", parent: "Nordstrom", parentLevel: 2, offsetU: 0, offsetV: -22, category: "food", detail: "Nordstrom Mediterranean-inspired restaurant" },
];

export const uniqueTenantCount = new Set([
  ...storefronts.map((store) => store.name),
  ...nestedVenues.map((venue) => venue.name),
]).size;

export { storefronts };

export const destinations: Destination[] = [
  { id: "makai-arrival", name: "Ala Moana Boulevard", detail: "Makai arrival · palms, drop-off and the beach-facing entrance", level: 0, x: -15, z: 176, yaw: 0, category: "arrival" },
  { id: "centerstage", name: "Centerstage", detail: "The open-air heart of the center", level: 0, x: 0, z: -8, yaw: Math.PI, category: "landmark" },
  { id: "makai-market", name: "Makai Market", detail: "Street Level food court", level: 0, x: -18, z: 80, yaw: Math.PI, category: "dining" },
  { id: "ewa-garden", name: "ʻEwa Wing Garden", detail: "Palms, pools and the contemporary expansion", level: 1, x: -150, z: 1, yaw: Math.PI / 2, category: "wing" },
  { id: "nordstrom", name: "Nordstrom Court", detail: "Far ʻEwa end of the main promenade", level: 1, x: -288, z: 0, yaw: Math.PI / 2, category: "wing" },
  { id: "koi", name: "Koi Garden", detail: "Lava-rock channels and tropical planting", level: 1, x: 92, z: 14, yaw: -Math.PI / 2, category: "landmark" },
  { id: "target", name: "Target · Mauka Wing", detail: "The former Nordstrom building and north spur", level: 1, x: 96, z: -108, yaw: Math.PI, category: "wing" },
  { id: "lanai", name: "The Lanai", detail: "Mall Level dining hall in the Diamond Head Wing across from Macy's", level: 1, x: 215, z: -87, yaw: Math.PI / 2, category: "dining" },
  { id: "macys", name: "Macy's · Diamond Head", detail: "Original mid-century anchor court", level: 1, x: 286, z: 0, yaw: -Math.PI / 2, category: "wing" },
  { id: "former-neiman", name: "Former Neiman Marcus", detail: "The landmark makai building, vacant since May 2026", level: 1, x: 22, z: 50, yaw: Math.PI, category: "landmark" },
  { id: "aloha", name: "ALOHA Sign", detail: "Level 3 Center Court photo landmark", level: 2, x: 40, z: 4, yaw: Math.PI / 2, category: "landmark" },
  { id: "hookipa", name: "Hoʻokipa Terrace", detail: "Open-air dining above the Diamond Head Wing", level: 3, x: 190, z: 55, yaw: Math.PI / 2, category: "dining" },
  { id: "meps", name: "Mauka ʻEwa Parking", detail: "Nine levels · approximately 4,500 stalls", level: 0, x: -205, z: -67, yaw: Math.PI, category: "parking" },
  { id: "makai-parking", name: "Makai Parking Deck", detail: "Older three-level structure along Ala Moana Boulevard", level: 0, x: 155, z: 104, yaw: Math.PI, category: "parking" },
];

export const landmarks: Landmark[] = [
  { name: "Centerstage", detail: "Daily performances have made this stage a local landmark for generations.", x: 0, z: 25, level: 0, radius: 24 },
  { name: "Makai Market", detail: "A dense Street Level food court with local favorites and national staples.", x: -18, z: 80, level: 0, radius: 25 },
  { name: "Waiola · Living Waters", detail: "A simplified tribute to the 15-foot bronze cascading fountain in the Diamond Head Wing.", x: 175, z: 11, level: 0, radius: 18 },
  { name: "Kiaʻi · The Guardian", detail: "A simplified bronze-water landmark near Nordstrom.", x: -235, z: 8, level: 1, radius: 18 },
  { name: "Pumpkin (M), 2014", detail: "A respectful low-detail placement marker for Yayoi Kusama's bronze pumpkin near Bloomingdale's.", x: -170, z: 10, level: 1, radius: 18 },
  { name: "Koi Garden", detail: "Ala Moana's winding koi channels blend lava rock, tropical shade and luxury storefronts.", x: 92, z: 2, level: 1, radius: 32 },
  { name: "Former Neiman Marcus", detail: "The iconic makai-facing anchor closed in May 2026; its cream, terracotta-roofed shell remains.", x: 22, z: 58, level: 1, radius: 28 },
  { name: "ALOHA", detail: "The 28-foot photo sign on Level 3 Center Court.", x: 40, z: 4, level: 2, radius: 20 },
  { name: "Hoʻokipa Terrace", detail: "Upper-level restaurants, umbrellas and warm evening light.", x: 190, z: 55, level: 3, radius: 45 },
];

export const researchSources = [
  { label: "Official map & directory", url: "https://www.alamoanacenter.com/en/map/" },
  { label: "Official stores & restaurants", url: "https://www.alamoanacenter.com/en/directory/" },
  { label: "Official visitor information", url: "https://www.alamoanacenter.com/en/visit/" },
  { label: "Official Art Walk", url: "https://www.alamoanacenter.com/en/visit/the-art-walk/" },
  { label: "2025 level maps · Aloha Street", url: "https://www.aloha-street.com/article/2023/02/381465/" },
  { label: "Ewa expansion architecture · PBR Hawaiʻi", url: "https://pbrhawaii.com/projects/ala-moana-center-expansion/" },
  { label: "Ewa expansion structure · MKA", url: "https://www.mka.com/projects/ala-moana-center-ewa-retail-and-mauka-parking-expansion/" },
  { label: "Parking guide · Hawaiʻi Magazine", url: "https://www.hawaiimagazine.com/hawaii-survival-guide-where-to-find-the-best-parking-at-ala-moana-center/" },
  { label: "Centerstage history · Docomomo", url: "https://docomomo-us.org/news/ala-moana-center-re-rearranged" },
  { label: "Foodland Farms interior · Foodland", url: "https://foodland.com/about-foodland-farms-ala-moana/" },
  { label: "Bloomingdale's interior · Swinerton", url: "https://swinerton.com/project/bloomingdales-ala-moana-center/" },
  { label: "Target interior · Honolulu Magazine", url: "https://www.honolulumagazine.com/heres-a-sneak-peek-inside-the-brand-new-target-now-open-at-ala-moana-center/" },
  { label: "Louis Vuitton design · InForm", url: "https://inform.design/portfolio/louis-vuitton-architecture/" },
  { label: "Chanel design · Halekulani Living", url: "https://livingarchives.halekulani.com/city-guides/chanel-ala-moana-center/" },
  { label: "Apple Ala Moana · Apple", url: "https://www.apple.com/retail/alamoana/" },
  { label: "Public visitor photography · Yelp", url: "https://www.yelp.com/biz_photos/ala-moana-center-honolulu" },
  { label: "Public place photography · Google Maps", url: "https://www.google.com/maps/search/?api=1&query=Ala%20Moana%20Center" },
  { label: "Visitor photo tour · Hawaii.com", url: "https://hawaii.com/blog/a-visitors-guide-to-ala-moana-shopping-center" },
  { label: "Neiman Marcus closure · Aloha State Daily", url: "https://alohastatedaily.com/2026/03/09/neiman-marcus-to-close-at-ala-moana-center/" },
];
