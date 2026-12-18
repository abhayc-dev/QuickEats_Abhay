export const FREE_DELIVERY_THRESHOLD = 100;
export const DELIVERY_CHARGE = 30;

export function deliveryChargeFor(itemsTotal: number) {
  return itemsTotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
}

export function amountLeftForFreeDelivery(itemsTotal: number) {
  return Math.max(0, FREE_DELIVERY_THRESHOLD - itemsTotal);
}
