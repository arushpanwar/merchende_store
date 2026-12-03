import type {
  JerseyType,
  KitType,
  ProductCategory,
  Size,
} from "@prisma/client";

export const KIT_LABELS: Record<KitType, string> = {
  HOME: "Home",
  AWAY: "Away",
  THIRD: "Third",
  SPECIAL: "Special",
};

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  CLUB: "Club",
  COUNTRY: "Country",
  SALE: "Sale",
  JACKETS: "Jackets",
};

export const ALL_CATEGORIES: ProductCategory[] = [
  "CLUB",
  "COUNTRY",
  "SALE",
  "JACKETS",
];

export const JERSEY_TYPE_LABELS: Record<JerseyType, string> = {
  PLAYER_VERSION: "Player Version",
  MASTER_VERSION: "Master Version",
  FAN_VERSION: "Fan Version",
};

export const ALL_JERSEY_TYPES: JerseyType[] = [
  "PLAYER_VERSION",
  "MASTER_VERSION",
  "FAN_VERSION",
];

export const ALL_SIZES: Size[] = ["XS", "S", "M", "L", "XL", "XXL"];

export function kitLabel(kit: KitType): string {
  return KIT_LABELS[kit];
}

export function categoryLabel(category: ProductCategory): string {
  return CATEGORY_LABELS[category];
}

export function jerseyTypeLabel(jerseyType: JerseyType): string {
  return JERSEY_TYPE_LABELS[jerseyType];
}
