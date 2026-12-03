import "dotenv/config";
import {
  PrismaClient,
  JerseyType,
  KitType,
  ProductCategory,
  Size,
} from "@prisma/client";

const prisma = new PrismaClient();

const SIZES: Size[] = ["XS", "S", "M", "L", "XL", "XXL"];

const DEFAULT_CATEGORY: ProductCategory = "CLUB";
const DEFAULT_JERSEY_TYPE: JerseyType = "FAN_VERSION";
const REGULAR_PRICE_IN_PAISE = 149900; // ₹1,499 MRP
const DISCOUNTED_PRICE_IN_PAISE = 79900; // ₹799 discounted price

type ClubDefinition = {
  name: string;
  slugPrefix: string;
  league: string;
};

const CLUBS: ClubDefinition[] = [
  // La Liga
  { name: "Real Madrid", slugPrefix: "real-madrid", league: "La Liga" },
  { name: "Barcelona", slugPrefix: "barcelona", league: "La Liga" },
  { name: "Atlético Madrid", slugPrefix: "atletico-madrid", league: "La Liga" },
  // Premier League
  {
    name: "Manchester United",
    slugPrefix: "manchester-united",
    league: "Premier League",
  },
  {
    name: "Manchester City",
    slugPrefix: "manchester-city",
    league: "Premier League",
  },
  { name: "Arsenal", slugPrefix: "arsenal", league: "Premier League" },
  { name: "Liverpool", slugPrefix: "liverpool", league: "Premier League" },
  { name: "Chelsea", slugPrefix: "chelsea", league: "Premier League" },
  {
    name: "Tottenham Hotspur",
    slugPrefix: "tottenham-hotspur",
    league: "Premier League",
  },
  // Bundesliga
  { name: "Bayern Munich", slugPrefix: "bayern-munich", league: "Bundesliga" },
  {
    name: "Borussia Dortmund",
    slugPrefix: "borussia-dortmund",
    league: "Bundesliga",
  },
  // Ligue 1
  { name: "Paris Saint-Germain", slugPrefix: "psg", league: "Ligue 1" },
  // Serie A
  { name: "AC Milan", slugPrefix: "ac-milan", league: "Serie A" },
  { name: "Inter Milan", slugPrefix: "inter-milan", league: "Serie A" },
  { name: "Juventus", slugPrefix: "juventus", league: "Serie A" },
  { name: "Napoli", slugPrefix: "napoli", league: "Serie A" },
  // Eredivisie & Primeira Liga
  { name: "Ajax", slugPrefix: "ajax", league: "Eredivisie" },
  { name: "Benfica", slugPrefix: "benfica", league: "Primeira Liga" },
];

type KitDefinition = {
  type: KitType;
  slug: string;
  label: string;
  blurb: string;
};

const KITS: KitDefinition[] = [
  {
    type: "HOME",
    slug: "home",
    label: "Home Kit",
    blurb: "Classic home colours in breathable match-day fabric.",
  },
  {
    type: "AWAY",
    slug: "away",
    label: "Away Kit",
    blurb: "Away colourway with sharp contrast detailing for road fixtures.",
  },
  {
    type: "THIRD",
    slug: "third",
    label: "Third Kit",
    blurb: "Alternate third strip crafted for collectors and everyday wear.",
  },
  {
    type: "SPECIAL",
    slug: "special",
    label: "Special Kit",
    blurb: "Limited-style special edition club jersey with heritage accents.",
  },
];

const EXISTING_KIT_IMAGES: Record<string, string> = {
  "real-madrid-home-2526": "/products/real-madrid-home.svg",
  "real-madrid-away-2526": "/products/real-madrid-away.svg",
  "barcelona-home-2526": "/products/barcelona-home.svg",
  "barcelona-away-2526": "/products/barcelona-away.svg",
  "manchester-united-home-2526": "/products/man-utd-home.svg",
  "liverpool-third-2526": "/products/liverpool-third.svg",
  "psg-special-2526": "/products/psg-special.svg",
  "arsenal-home-2526": "/products/arsenal-home.svg",
};

const PLACEHOLDER_IMAGE = "/products/placeholder.svg";

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL is not set. Set DATABASE_URL in your environment or .env before running db:seed:clubs.",
    );
  }

  let createdCount = 0;
  let updatedCount = 0;
  let variantCount = 0;

  for (const club of CLUBS) {
    for (const kit of KITS) {
      const slug = `${club.slugPrefix}-${kit.slug}-2526`;
      const name = `${club.name} ${kit.label} 25/26`;
      const description = `${club.name} (${club.league}) ${kit.label} for the 25/26 season. ${kit.blurb} Club crest placement only — sizes XS–XXL, no name or number customization.`;
      const defaultImageUrl = EXISTING_KIT_IMAGES[slug] ?? PLACEHOLDER_IMAGE;

      const existing = await prisma.product.findUnique({
        where: { slug },
        select: { id: true },
      });

      const product = await prisma.product.upsert({
        where: { slug },
        update: {
          name,
          club: club.name,
          category: DEFAULT_CATEGORY,
          kitType: kit.type,
          jerseyType: DEFAULT_JERSEY_TYPE,
          description,
          priceInPaise: REGULAR_PRICE_IN_PAISE,
          discountedPriceInPaise: DISCOUNTED_PRICE_IN_PAISE,
          trackInventory: false,
          active: true,
        },
        create: {
          slug,
          name,
          club: club.name,
          category: DEFAULT_CATEGORY,
          kitType: kit.type,
          jerseyType: DEFAULT_JERSEY_TYPE,
          description,
          priceInPaise: REGULAR_PRICE_IN_PAISE,
          discountedPriceInPaise: DISCOUNTED_PRICE_IN_PAISE,
          imageUrl: defaultImageUrl,
          trackInventory: false,
          active: true,
        },
      });

      if (existing) {
        updatedCount += 1;
      } else {
        createdCount += 1;
      }

      for (const size of SIZES) {
        const sku = `${slug}-${size}`.toUpperCase();
        await prisma.productVariant.upsert({
          where: {
            productId_size: {
              productId: product.id,
              size,
            },
          },
          update: {},
          create: {
            productId: product.id,
            size,
            stock: 0,
            sku,
          },
        });
        variantCount += 1;
      }
    }
  }

  console.log("European clubs kit seed complete.");
  console.log(
    `Clubs: ${CLUBS.length} | Kits processed: ${createdCount + updatedCount} (${createdCount} created, ${updatedCount} updated) | Size variants ensured: ${variantCount}`,
  );
  console.log(
    `Defaults: category=${DEFAULT_CATEGORY}, jerseyType=${DEFAULT_JERSEY_TYPE}, ₹${DISCOUNTED_PRICE_IN_PAISE / 100} discounted (MRP ₹${REGULAR_PRICE_IN_PAISE / 100}), trackInventory=false, active=true`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
