// Native has no arbitrary font enumeration, and the interface-font row is web
// only (`showInterfaceFontFamilyRow`). The code-font row does render on native,
// where it stays a free-text field — an empty list is what tells it to.
export function listSystemFonts(): Promise<string[]> {
  return Promise.resolve([]);
}
