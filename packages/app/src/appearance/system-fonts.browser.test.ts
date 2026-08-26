import { describe, expect, it } from "vitest";
import { probeSystemFonts } from "./system-fonts.web";
import { SYSTEM_FONT_CANDIDATES } from "./system-font-candidates";

const ABSENT = "Definitely Not An Installed Family";

describe("probeSystemFonts", () => {
  it("finds fonts on the machine running the test", () => {
    // A real browser always has some of the candidate set. Zero means the
    // measurement stopped discriminating, not that the machine is bare.
    expect(probeSystemFonts().length).toBeGreaterThan(0);
  });

  it("rejects a family that is not installed", () => {
    expect(probeSystemFonts([ABSENT])).toEqual([]);
  });

  it("keeps a real family alongside an absent one", () => {
    const installed = probeSystemFonts();
    const [firstInstalled] = installed;
    if (!firstInstalled) throw new Error("Expected at least one installed candidate");

    expect(probeSystemFonts([ABSENT, firstInstalled])).toEqual([firstInstalled]);
  });

  it("returns only candidates, sorted and deduplicated", () => {
    const families = probeSystemFonts();
    const candidates = new Set(SYSTEM_FONT_CANDIDATES);

    expect(families.every((family) => candidates.has(family))).toBe(true);
    expect(families).toEqual([...new Set(families)]);
    expect(families).toEqual([...families].sort((a, b) => a.localeCompare(b)));
  });

  it("does not report a family whose name breaks the canvas shorthand", () => {
    // `context.font` rejects the assignment and keeps its previous value, which
    // would otherwise measure as a difference and count as installed.
    expect(probeSystemFonts(["Unclosed (Paren"])).toEqual([]);
  });
});
