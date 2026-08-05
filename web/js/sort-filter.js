const CONDITION_RANK = {
  new: 0,
  like_new: 1,
  good: 2,
  fair: 3,
  for_parts: 4,
};

function haversineKm(aLat, aLon, bLat, bLon) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(bLat - aLat);
  const dLon = toRad(bLon - aLon);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

function hasVerifiedProof(listing) {
  return (listing.seller?.socialProofs || []).some((p) => p.proofType !== "stub" && p.verifiedAt);
}

export function applySortFilter(listings, query) {
  const filters = query.filters || {};
  const sort = query.sort || "newest";
  let out = [...listings];

  if (filters.q) {
    const q = filters.q.toLowerCase();
    out = out.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        (l.description || "").toLowerCase().includes(q) ||
        (l.tags || []).some((t) => t.toLowerCase().includes(q))
    );
  }
  if (filters.category) out = out.filter((l) => l.category === filters.category);
  if (filters.condition?.length) out = out.filter((l) => filters.condition.includes(l.condition));
  if (filters.priceMinCents != null) out = out.filter((l) => l.priceCents >= filters.priceMinCents);
  if (filters.priceMaxCents != null) out = out.filter((l) => l.priceCents <= filters.priceMaxCents);
  if (filters.freeLocalPickup) out = out.filter((l) => l.freeLocalPickup === true);
  if (filters.sellerVerified) out = out.filter(hasVerifiedProof);
  if (filters.tags?.length) {
    out = out.filter((l) => filters.tags.every((t) => (l.tags || []).includes(t)));
  }
  if (
    filters.radiusKm != null &&
    filters.originLat != null &&
    filters.originLon != null
  ) {
    out = out.filter((l) => {
      if (l.location?.lat == null || l.location?.lon == null) return false;
      return (
        haversineKm(filters.originLat, filters.originLon, l.location.lat, l.location.lon) <=
        filters.radiusKm
      );
    });
  }

  const originLat = filters.originLat;
  const originLon = filters.originLon;

  out.sort((a, b) => {
    switch (sort) {
      case "oldest":
        return a.createdAt.localeCompare(b.createdAt);
      case "price_asc":
        return a.priceCents - b.priceCents;
      case "price_desc":
        return b.priceCents - a.priceCents;
      case "condition_best":
        return CONDITION_RANK[a.condition] - CONDITION_RANK[b.condition];
      case "ending_soon":
        return (a.expiresAt || "9999").localeCompare(b.expiresAt || "9999");
      case "distance_asc": {
        if (originLat == null || originLon == null) return 0;
        const da =
          a.location?.lat == null
            ? Infinity
            : haversineKm(originLat, originLon, a.location.lat, a.location.lon);
        const db =
          b.location?.lat == null
            ? Infinity
            : haversineKm(originLat, originLon, b.location.lat, b.location.lon);
        return da - db;
      }
      case "newest":
      default:
        return b.createdAt.localeCompare(a.createdAt);
    }
  });

  return out;
}
