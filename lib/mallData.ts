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
  "Foodland Farms", "Nijiya Market", "Marshalls", "Dave & Buster's",
  "U.S. Post Office", "BRUG", "Aliʻi Coffee Co.", "Spectrum",
  "Hawaiʻi's Finest", "Jeans Warehouse", "Massage Palace", "LaserAway",
  "Territorial Savings Bank", "The Vitamin Shoppe", "Nagasaki Champon",
  "L&L Hawaiian Barbecue", "Nara", "Molly Tea", "Tandoori Express",
  "Koawood Ranch", "Kpop Friends", "Studs", "Noho Home", "Evo Gadgets",
];

const l1Center = [
  "Guest Services", "ABC Stores", "AT&T", "Big Island Candies",
  "Island Vintage Coffee", "The Cookie Corner", "Moomin Shop Hawaiʻi",
  "CocoNene", "Manaola", "Happy Wahine", "LUPICIA", "K. Minamoto",
  "Teapresso Bar", "Swatch", "San Lorenzo Bikinis", "Kailua Crystals",
  "Jungle Fun Island", "Cat Cafe MOFF", "Baskin-Robbins", "Global Currency",
];

const l1Diamond = [
  "Barnes & Noble", "Assaggio", "Goma Tei Ramen", "Satellite City Hall",
  "Old Navy", "Ross Dress for Less", "Famous Footwear", "Hilo Hattie",
  "Eyeland Hawaiʻi", "GNC", "Locker Room by Lids", "Eco Town",
  "Aloha Dry Cleaners", "Volcano", "Meet Fresh", "GangnamCha",
  "Roger Dunn Golf Hawaiʻi", "Planet Fitness", "Eggs ʻn Things", "Cho Dang",
];

const makaiMarket = [
  "Jollibee", "Raising Cane's", "Chick-fil-A", "Panda Express",
  "Yummy Korean BBQ", "Lahaina Chicken", "Steak & Fish Company",
  "Fumi's Kahuku Shrimp", "Ala Moana Poi Bowl", "Aja Sushi & Bento",
  "Bodega Smash Burgers", "Poke & Box", "Naniwa-Ya Ramen", "Manna Myon",
  "Moana Sushi", "Little Café Siam", "Jack in the Box", "Sbarro",
  "Charleys Philly Steaks", "Señor Pepé", "CINNABON", "Auntie Anne's",
  "Jamba", "Happy Lemon", "Sunrise Shack", "Häagen-Dazs",
  "Coffee Bean & Tea Leaf", "Honolulu Cookie Company", "Zagu", "Yoajung",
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
];

const l2Center = [
  "Chanel", "Cartier", "Tiffany & Co.", "Bottega Veneta", "Giorgio Armani",
  "Harry Winston", "Canada Goose", "Maison Margiela", "Prada", "Max Mara",
  "Rothy's", "SoHa Living", "Morton's The Steakhouse", "Supreme Dumplings",
  "SXY Szechuan", "Bulgari", "OMEGA", "Breitling", "Loewe", "Michael Kors",
];

const l2Diamond = [
  "Apple", "Louis Vuitton", "Rolex", "Montblanc", "Panerai", "Grand Seiko",
  "Ben Bridge", "LeSportsac", "Ray-Ban", "Swarovski", "Martin & MacArthur",
  "Maui Divers Jewelry", "Reyn Spooner", "Kahala", "Tori Richard",
  "Levi's", "Bath & Body Works", "Alo Yoga", "GANNI", "TravisMathew",
  "Zwilling J. A. Henckels", "Patisserie La Palme D'Or", "Premier Barbershop",
];

const l2Target = [
  "Target", "The Escape Game", "Great Big Game Show", "PANDORA",
  "The Face Shop", "Lexbreezy Hawaiʻi", "Coconut Ave", "Around The Pearl",
  "Ocean Queen", "Pink Box", "Potobox", "Kawaii Kingdom", "Health Korea",
  "Green Planet CBD", "Hae Hawaiʻi", "Pearl Plus",
];

const lanai = [
  "Teppanyaki Farmer", "Musubi Cafe Iyasume", "Mahaloha Burger",
  "Yung Yee Kee Dim Sum", "Kamukura", "Seoul Mix", "Sharetea",
  "Ahi & Vegetable", "Agave & Vine", "Mana Sandwiches", "HiTea Cafe",
];

const l3Ewa = [
  "The LEGO Store", "The North Face", "American Eagle", "Gap", "GapKids",
  "BoxLunch", "Hot Topic", "Foot Locker", "Skechers", "Oakley", "Rip Curl",
  "Local Motion", "T&C Surf Designs", "Columbia Sportswear", "Aloha Collection",
  "Brandy Melville", "Windsor", "Garage", "Zumiez", "Claire's", "QUAY",
  "LensCrafters", "Fossil", "Kay Jewelers", "T-Mobile", "mālie",
  "Laine Honolulu", "Kahulaleʻa", "KaiAloha Supply", "Tanoa",
  "Island Brew Coffeehouse", "Mango Mango Dessert", "Rakuten Card Lounge",
];

const l3Center = [
  "Anthropologie", "Abercrombie & Fitch", "Tommy Bahama", "YETI",
  "Lacoste", "Crazy Shirts", "HOKA", "Miniso", "Honolulu Coffee Co.",
  "Hawaiian Island Creations", "Mahina", "Makena", "Sweet As Ice Cream",
  "Hoʻāla Salon & Spa", "Aloha Photo Sign",
];

const l3Diamond = [
  "Hollister Co.", "Vans", "PacSun", "Journeys", "Shoe Palace",
  "85°C Bakery Cafe", "Dodgers Clubhouse", "Sunglass Hut", "IT'SUGAR",
  "Buffalo Wild Wings", "Space 62", "Brighton Collectibles", "Fanfancy+",
  "Kids City", "Kpop Friends", "Pop Mart",
];

const l4Dining = [
  "Mai Tai's", "Olive Garden", "GEN Korean BBQ House", "Texas de Brazil",
  "California Pizza Kitchen", "Tanaka of Tokyo", "Jade Dynasty Seafood",
  "Mama Pho", "Buffalo Wild Wings", "Liliha Bakery",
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
      depth: 20,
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

addHorizontal(l1Ewa, 0, -300, -75, 0, "ʻEwa");
addHorizontal(l1Center, 0, -70, 60, 0, "Center Court", "service");
addHorizontal(l1Diamond, 0, 65, 295, 0, "Diamond Head");
addHorizontal(makaiMarket, 0, -75, 55, 72, "Makai", "food");

addHorizontal(l2Ewa, 1, -295, -70, 0, "ʻEwa");
addHorizontal(l2Center, 1, -68, 62, 0, "Center Court");
addHorizontal(l2Diamond, 1, 68, 295, 0, "Diamond Head");
addVertical(l2Target, 1, -112, -35, 95, "Mauka");
addHorizontal(lanai, 1, 95, 225, -58, "Mauka", "food");

addHorizontal(l3Ewa, 2, -295, -65, 0, "ʻEwa");
addHorizontal(l3Center, 2, -60, 65, 0, "Center Court");
addHorizontal(l3Diamond, 2, 70, 295, 0, "Diamond Head");
addVertical(["Target", "The Gallery", "Children's Play Area", "Fanfancy+", "Space 62", "IT'SUGAR"], 2, -108, -40, 95, "Mauka");

addHorizontal(l4Dining, 3, 95, 285, 55, "Diamond Head", "food");

export { storefronts };

export const destinations: Destination[] = [
  { id: "makai-arrival", name: "Ala Moana Boulevard", detail: "Makai arrival · palms, drop-off and the beach-facing entrance", level: 0, x: -18, z: 176, yaw: 0, category: "arrival" },
  { id: "centerstage", name: "Centerstage", detail: "The open-air heart of the center", level: 0, x: 0, z: -8, yaw: Math.PI, category: "landmark" },
  { id: "makai-market", name: "Makai Market", detail: "Street Level food court", level: 0, x: -18, z: 76, yaw: Math.PI, category: "dining" },
  { id: "ewa-garden", name: "ʻEwa Wing Garden", detail: "Palms, pools and the contemporary expansion", level: 1, x: -150, z: 1, yaw: Math.PI / 2, category: "wing" },
  { id: "nordstrom", name: "Nordstrom Court", detail: "Far ʻEwa end of the main promenade", level: 1, x: -288, z: 0, yaw: Math.PI / 2, category: "wing" },
  { id: "koi", name: "Koi Garden", detail: "Lava-rock channels and tropical planting", level: 1, x: 92, z: 0, yaw: -Math.PI / 2, category: "landmark" },
  { id: "target", name: "Target · Mauka Wing", detail: "The former Nordstrom building and north spur", level: 1, x: 96, z: -95, yaw: Math.PI, category: "wing" },
  { id: "lanai", name: "The Lanai", detail: "Mall Level dining hall near the Mauka spur", level: 1, x: 155, z: -56, yaw: Math.PI / 2, category: "dining" },
  { id: "macys", name: "Macy's · Diamond Head", detail: "Original mid-century anchor court", level: 1, x: 286, z: 0, yaw: -Math.PI / 2, category: "wing" },
  { id: "former-neiman", name: "Former Neiman Marcus", detail: "The landmark makai building, vacant since May 2026", level: 1, x: 22, z: 50, yaw: Math.PI, category: "landmark" },
  { id: "aloha", name: "ALOHA Sign", detail: "Level 3 Center Court photo landmark", level: 2, x: 25, z: 2, yaw: Math.PI / 2, category: "landmark" },
  { id: "hookipa", name: "Hoʻokipa Terrace", detail: "Open-air dining above the Diamond Head Wing", level: 3, x: 190, z: 55, yaw: Math.PI / 2, category: "dining" },
  { id: "meps", name: "Mauka ʻEwa Parking", detail: "Nine levels · approximately 4,500 stalls", level: 0, x: -205, z: -67, yaw: Math.PI, category: "parking" },
  { id: "makai-parking", name: "Makai Parking Deck", detail: "Older three-level structure along Ala Moana Boulevard", level: 0, x: 155, z: 104, yaw: Math.PI, category: "parking" },
];

export const landmarks: Landmark[] = [
  { name: "Centerstage", detail: "Daily performances have made this stage a local landmark for generations.", x: 0, z: 25, level: 0, radius: 24 },
  { name: "Makai Market", detail: "A dense Street Level food court with local favorites and national staples.", x: -18, z: 76, level: 0, radius: 25 },
  { name: "Waiola · Living Waters", detail: "A simplified tribute to the 15-foot bronze cascading fountain in the Diamond Head Wing.", x: 175, z: 11, level: 0, radius: 18 },
  { name: "Kiaʻi · The Guardian", detail: "A simplified bronze-water landmark near Nordstrom.", x: -235, z: 8, level: 1, radius: 18 },
  { name: "Pumpkin (M), 2014", detail: "A respectful low-detail placement marker for Yayoi Kusama's bronze pumpkin near Bloomingdale's.", x: -170, z: 10, level: 1, radius: 18 },
  { name: "Koi Garden", detail: "Ala Moana's winding koi channels blend lava rock, tropical shade and luxury storefronts.", x: 92, z: 2, level: 1, radius: 32 },
  { name: "Former Neiman Marcus", detail: "The iconic makai-facing anchor closed in May 2026; its cream, terracotta-roofed shell remains.", x: 22, z: 58, level: 1, radius: 28 },
  { name: "ALOHA", detail: "The 28-foot photo sign on Level 3 Center Court.", x: 25, z: 2, level: 2, radius: 20 },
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
  { label: "Neiman Marcus closure · Aloha State Daily", url: "https://alohastatedaily.com/2026/03/09/neiman-marcus-to-close-at-ala-moana-center/" },
];
