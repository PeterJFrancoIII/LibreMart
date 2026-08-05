const DEFAULT_REGISTRY = localStorage.getItem("libremart.registryUrl") || "http://127.0.0.1:8787";

const FORBIDDEN_KEYS = new Set(["images", "imageData", "photos", "media", "base64"]);

export function getRegistryUrl() {
  return DEFAULT_REGISTRY;
}

export function assertNoMediaBytes(listing) {
  for (const key of Object.keys(listing)) {
    if (FORBIDDEN_KEYS.has(key)) {
      throw new Error(`Registry rejects media field: ${key}`);
    }
  }
  const blob = JSON.stringify(listing);
  if (/data:image\//i.test(blob)) {
    throw new Error("Registry rejects data:image payloads");
  }
}

export async function fetchListings() {
  try {
    const res = await fetch(`${getRegistryUrl()}/listings`);
    if (!res.ok) throw new Error(`registry ${res.status}`);
    const data = await res.json();
    return data.listings || [];
  } catch {
    return loadLocalFallback();
  }
}

export async function publishListing(listing) {
  assertNoMediaBytes(listing);
  try {
    const res = await fetch(`${getRegistryUrl()}/listings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(listing),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `registry ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    // Offline / no registry: keep a local mirror for demo self-sufficiency
    const all = loadLocalFallback();
    const next = [listing, ...all.filter((l) => l.id !== listing.id)];
    localStorage.setItem("libremart.localListings", JSON.stringify(next));
    return { listing, stored: "local-fallback", warning: String(err.message || err) };
  }
}

function loadLocalFallback() {
  try {
    const raw = localStorage.getItem("libremart.localListings");
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  return window.__LIBREMART_SAMPLE__ || [];
}
