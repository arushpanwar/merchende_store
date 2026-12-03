export function formatINR(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}

export function hasActiveDiscount(
  priceInPaise: number,
  discountedPriceInPaise: number | null | undefined,
): boolean {
  return (
    typeof discountedPriceInPaise === "number" &&
    Number.isFinite(discountedPriceInPaise) &&
    discountedPriceInPaise > 0 &&
    discountedPriceInPaise < priceInPaise
  );
}

export function effectivePricePaise(
  priceInPaise: number,
  discountedPriceInPaise: number | null | undefined,
): number {
  return hasActiveDiscount(priceInPaise, discountedPriceInPaise)
    ? discountedPriceInPaise!
    : priceInPaise;
}

export const COD_SHIPPING_PAISE = 7000;
export const PREPAID_SHIPPING_PAISE = 0;

export function shippingFor(method: "PREPAID" | "COD"): number {
  return method === "COD" ? COD_SHIPPING_PAISE : PREPAID_SHIPPING_PAISE;
}
