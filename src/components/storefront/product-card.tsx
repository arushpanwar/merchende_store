import Link from "next/link";
import { effectivePricePaise, formatINR, hasActiveDiscount } from "@/lib/money";
import { categoryLabel, jerseyTypeLabel, kitLabel } from "@/lib/kit";
import type { JerseyType, KitType, ProductCategory } from "@prisma/client";

type Props = {
  slug: string;
  name: string;
  club: string;
  category: ProductCategory;
  kitType: KitType;
  jerseyType?: JerseyType | null;
  priceInPaise: number;
  discountedPriceInPaise?: number | null;
  imageUrl: string;
};

export function ProductCard({
  slug,
  name,
  club,
  category,
  kitType,
  jerseyType,
  priceInPaise,
  discountedPriceInPaise,
  imageUrl,
}: Props) {
  const discounted = hasActiveDiscount(priceInPaise, discountedPriceInPaise);
  const displayPrice = effectivePricePaise(priceInPaise, discountedPriceInPaise);

  return (
    <Link
      href={`/product/${slug}`}
      className="group block transition-transform duration-300 hover:-translate-y-1"
    >
      <div className="aspect-[4/5] overflow-hidden bg-mist">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
      </div>
      <div className="mt-3 space-y-1">
        <p className="text-xs uppercase tracking-wider text-muted">
          {club} · {kitLabel(kitType)}
        </p>
        <h3 className="font-medium text-ink group-hover:text-pitch">{name}</h3>
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="border border-line px-1.5 py-0.5 text-[11px] text-muted">
            {categoryLabel(category)}
          </span>
          {jerseyType ? (
            <span className="border border-line px-1.5 py-0.5 text-[11px] text-muted">
              {jerseyTypeLabel(jerseyType)}
            </span>
          ) : null}
        </div>
        <div className="flex items-baseline gap-2 pt-0.5 text-sm">
          <span className="font-medium text-ink">{formatINR(displayPrice)}</span>
          {discounted ? (
            <span className="text-xs text-muted line-through">
              {formatINR(priceInPaise)}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
