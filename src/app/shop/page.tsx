import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/storefront/product-card";
import {
  ALL_CATEGORIES,
  ALL_JERSEY_TYPES,
  categoryLabel,
  jerseyTypeLabel,
} from "@/lib/kit";
import { hasActiveDiscount } from "@/lib/money";
import type {
  JerseyType,
  KitType,
  Prisma,
  ProductCategory,
} from "@prisma/client";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Shop" };

const KIT_FILTERS: { label: string; value: KitType | "ALL" }[] = [
  { label: "All kits", value: "ALL" },
  { label: "Home", value: "HOME" },
  { label: "Away", value: "AWAY" },
  { label: "Third", value: "THIRD" },
  { label: "Special", value: "SPECIAL" },
];

const VALID_KITS = new Set<string>(["HOME", "AWAY", "THIRD", "SPECIAL"]);
const VALID_CATEGORIES = new Set<string>(ALL_CATEGORIES);
const VALID_JERSEY_TYPES = new Set<string>(ALL_JERSEY_TYPES);

function buildShopHref(filters: {
  category?: ProductCategory;
  jerseyType?: JerseyType;
  kit?: KitType;
  club?: string;
}): string {
  const sp = new URLSearchParams();
  if (filters.category) sp.set("category", filters.category);
  if (filters.jerseyType) sp.set("jerseyType", filters.jerseyType);
  if (filters.kit) sp.set("kit", filters.kit);
  if (filters.club) sp.set("club", filters.club);
  const qs = sp.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    jerseyType?: string;
    kit?: string;
    club?: string;
  }>;
}) {
  const params = await searchParams;

  const rawCategory = params.category?.toUpperCase();
  const category: ProductCategory | undefined =
    rawCategory && VALID_CATEGORIES.has(rawCategory)
      ? (rawCategory as ProductCategory)
      : undefined;

  const rawJerseyType = params.jerseyType?.toUpperCase();
  const jerseyType: JerseyType | undefined =
    rawJerseyType && VALID_JERSEY_TYPES.has(rawJerseyType)
      ? (rawJerseyType as JerseyType)
      : undefined;

  const rawKit = params.kit?.toUpperCase();
  const kit: KitType | undefined =
    rawKit && VALID_KITS.has(rawKit) ? (rawKit as KitType) : undefined;

  const club = params.club?.trim() || undefined;

  const where: Prisma.ProductWhereInput = {
    active: true,
    ...(category === "SALE"
      ? {
          OR: [{ category: "SALE" }, { discountedPriceInPaise: { not: null } }],
        }
      : category
        ? { category }
        : {}),
    ...(jerseyType ? { jerseyType } : {}),
    ...(kit ? { kitType: kit } : {}),
    ...(club ? { club: { equals: club, mode: "insensitive" } } : {}),
  };

  const [rawProducts, clubs] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: [{ club: "asc" }, { kitType: "asc" }],
    }),
    prisma.product.findMany({
      where: { active: true },
      select: { club: true },
      distinct: ["club"],
      orderBy: { club: "asc" },
    }),
  ]);

  const products =
    category === "SALE"
      ? rawProducts.filter(
          (p) =>
            p.category === "SALE" ||
            hasActiveDiscount(p.priceInPaise, p.discountedPriceInPaise),
        )
      : rawProducts;

  const hasFilters = Boolean(category || jerseyType || kit || club);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl tracking-wide text-ink">
            {category ? categoryLabel(category) : "Shop"}
          </h1>
          <p className="mt-2 text-muted">
            Football kits &amp; apparel — every size, no customization.
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted">
          <span>
            {products.length} {products.length === 1 ? "item" : "items"}
          </span>
          {hasFilters ? (
            <Link href="/shop" className="text-pitch hover:underline">
              Reset filters
            </Link>
          ) : null}
        </div>
      </div>

      {/* Category filter */}
      <div className="mt-8 flex flex-wrap gap-2">
        <Link
          href={buildShopHref({ jerseyType, kit, club })}
          className={`px-3.5 py-1.5 text-sm font-medium transition ${
            !category ? "bg-pitch text-fog" : "bg-mist text-ink hover:bg-line"
          }`}
        >
          All
        </Link>
        {ALL_CATEGORIES.map((c) => {
          const active = category === c;
          return (
            <Link
              key={c}
              href={buildShopHref({ category: c, jerseyType, kit, club })}
              className={`px-3.5 py-1.5 text-sm font-medium transition ${
                active ? "bg-pitch text-fog" : "bg-mist text-ink hover:bg-line"
              }`}
            >
              {categoryLabel(c)}
            </Link>
          );
        })}
      </div>

      {/* Jersey version filter */}
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          href={buildShopHref({ category, kit, club })}
          className={`px-3 py-1.5 text-xs transition ${
            !jerseyType
              ? "bg-ink text-fog"
              : "border border-line text-muted hover:text-ink"
          }`}
        >
          All versions
        </Link>
        {ALL_JERSEY_TYPES.map((jt) => {
          const active = jerseyType === jt;
          return (
            <Link
              key={jt}
              href={buildShopHref({ category, jerseyType: jt, kit, club })}
              className={`px-3 py-1.5 text-xs transition ${
                active
                  ? "bg-ink text-fog"
                  : "border border-line text-muted hover:text-ink"
              }`}
            >
              {jerseyTypeLabel(jt)}
            </Link>
          );
        })}
      </div>

      {/* Kit type filter */}
      <div className="mt-3 flex flex-wrap gap-2">
        {KIT_FILTERS.map((f) => {
          const active = (f.value === "ALL" && !kit) || kit === f.value;
          const nextKit = f.value === "ALL" ? undefined : f.value;
          return (
            <Link
              key={f.value}
              href={buildShopHref({ category, jerseyType, kit: nextKit, club })}
              className={`px-3 py-1.5 text-xs transition ${
                active
                  ? "bg-pitch text-fog"
                  : "bg-mist text-ink hover:bg-line"
              }`}
            >
              {f.label}
            </Link>
          );
        })}
      </div>

      {/* Club / team filter */}
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          href={buildShopHref({ category, jerseyType, kit })}
          className={`px-3 py-1.5 text-xs ${
            !club ? "bg-ink text-fog" : "text-muted hover:text-ink"
          }`}
        >
          All clubs
        </Link>
        {clubs.map((c) => (
          <Link
            key={c.club}
            href={buildShopHref({ category, jerseyType, kit, club: c.club })}
            className={`px-3 py-1.5 text-xs ${
              club?.toLowerCase() === c.club.toLowerCase()
                ? "bg-ink text-fog"
                : "text-muted hover:text-ink"
            }`}
          >
            {c.club}
          </Link>
        ))}
      </div>

      <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <ProductCard
            key={p.id}
            slug={p.slug}
            name={p.name}
            club={p.club}
            category={p.category}
            kitType={p.kitType}
            jerseyType={p.jerseyType}
            priceInPaise={p.priceInPaise}
            discountedPriceInPaise={p.discountedPriceInPaise}
            imageUrl={p.imageUrl}
          />
        ))}
      </div>

      {products.length === 0 ? (
        <p className="mt-16 text-center text-muted">
          No items match this filter.
        </p>
      ) : null}
    </div>
  );
}
