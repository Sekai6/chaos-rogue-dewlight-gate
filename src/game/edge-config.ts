export const EDGE_AUTHORITY_ORIGIN =
  "https://edge.metemeling.xyz";

export function resolveEdgeEndpointBase(): string {
  const override =
    typeof globalThis !== "undefined" &&
    typeof (globalThis as Record<string, unknown>).__DEWLIGHT_EDGE_ORIGIN__ ===
      "string"
      ? String(
          (globalThis as Record<string, unknown>).__DEWLIGHT_EDGE_ORIGIN__,
        ).trim()
      : "";
  const raw = override || EDGE_AUTHORITY_ORIGIN;
  return raw.replace(/\/+$/, "");
}
