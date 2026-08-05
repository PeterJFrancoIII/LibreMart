/** Social existence verification — stubs only (ADR-0004). */

export const providers = [
  { id: "facebook", label: "Facebook" },
  { id: "instagram", label: "Instagram" },
  { id: "tiktok", label: "TikTok" },
  { id: "x", label: "X" },
];

/** Create a non-cryptographic stub proof for UI wiring. */
export function createStubProof(provider, handle) {
  return {
    provider,
    handle: handle || "anonymous",
    proofType: "stub",
    proofRef: `stub:${provider}:${Date.now()}`,
    verifiedAt: null,
  };
}
