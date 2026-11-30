import type { Barbershop } from "@/types/database";

/**
 * Determines whether a verified barbershop's trial/subscription has expired.
 * Returns true if `subscription_status === 'expired'` OR if both `trial_ends_at`
 * and `subscription_expires_at` are in the past (or the active expiry date has passed).
 */
export function isShopSubscriptionExpired(
  shop: Barbershop | null | undefined
): boolean {
  if (!shop) return false;
  if (shop.subscription_status === "expired") return true;

  const now = Date.now();
  const trialMs = shop.trial_ends_at
    ? new Date(shop.trial_ends_at).getTime()
    : null;
  const subMs = shop.subscription_expires_at
    ? new Date(shop.subscription_expires_at).getTime()
    : null;

  const hasTrial = trialMs !== null && Number.isFinite(trialMs);
  const hasSub = subMs !== null && Number.isFinite(subMs);

  if (hasTrial && hasSub) {
    return trialMs < now && subMs < now;
  }

  if (hasSub && !hasTrial) {
    return subMs < now;
  }

  if (hasTrial && !hasSub && shop.subscription_status === "trial") {
    return trialMs < now;
  }

  return false;
}
