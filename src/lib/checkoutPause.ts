import { PRE_UPI_MODE } from "@/config/storeMode";
import { isRoomFreshener } from "@/lib/roomFresheners";
import type { ShopifyProduct } from "@/lib/shopify";

type Line = { product: ShopifyProduct };

export function isCarFreshenerProduct(node: ShopifyProduct["node"] | undefined) {
  return node?.tags?.some((tag) => tag.toLowerCase() === "car-freshener") === true;
}

/** A car freshener or room freshener: products whose checkout is paused. */
export function isPausedLine(line: Line) {
  const node = line.product?.node;
  return !!node && (isCarFreshenerProduct(node) || isRoomFreshener(node));
}

export function pausedLines<T extends Line>(items: T[], paused = PRE_UPI_MODE): T[] {
  return paused ? items.filter(isPausedLine) : [];
}

/** True when checkout must stay closed for this cart. */
export function isCheckoutPaused(items: Line[], paused = PRE_UPI_MODE) {
  return pausedLines(items, paused).length > 0;
}
