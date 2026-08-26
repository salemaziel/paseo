import { SYSTEM_FONT_CANDIDATES } from "./system-font-candidates";

// Two ways to learn which fonts a machine has, in preference order.
//
// `queryLocalFonts()` enumerates everything, which is the answer we want, but it
// is gated behind the `local-fonts` permission. Electron never grants it: the
// string is absent from both `setPermissionRequestHandler` and
// `setPermissionCheckHandler`, so the desktop app falls through every time. It's
// still tried first because the browser build can get it.
//
// The fallback measures. A family that isn't installed contributes nothing to
// the shorthand, so text renders in the generic that follows it; a family that
// IS installed almost always differs in width from all three generics. Comparing
// against all three matters — probing a monospace font against only `sans-serif`
// would work, but probing `Courier New` against `monospace` alone can tie.

const PROBE_TEXT = "mmmmmmmmmmlliWWWW@#0Oo";
const PROBE_SIZE = 72;
const GENERICS = ["monospace", "serif", "sans-serif"] as const;

interface LocalFontData {
  family: string;
}

type QueryLocalFonts = () => Promise<LocalFontData[]>;

function getQueryLocalFonts(): QueryLocalFonts | null {
  const candidate = (globalThis as { queryLocalFonts?: unknown }).queryLocalFonts;
  return typeof candidate === "function" ? (candidate as QueryLocalFonts) : null;
}

function sortFamilies(families: Iterable<string>): string[] {
  return [...new Set(families)].sort((a, b) => a.localeCompare(b));
}

async function enumerateViaPermission(): Promise<string[] | null> {
  const queryLocalFonts = getQueryLocalFonts();
  if (!queryLocalFonts) return null;
  try {
    const fonts = await queryLocalFonts();
    const families = sortFamilies(fonts.map((font) => font.family).filter(Boolean));
    // A granted-but-empty result is not a usable answer; let the probe try.
    return families.length > 0 ? families : null;
  } catch {
    // Denied, dismissed, or called outside a user gesture.
    return null;
  }
}

/**
 * Widths for `PROBE_TEXT` in each generic family, which a candidate has to
 * differ from to count as installed.
 */
function measureBaselines(context: CanvasRenderingContext2D): Map<string, number> {
  const baselines = new Map<string, number>();
  for (const generic of GENERICS) {
    context.font = `${PROBE_SIZE}px ${generic}`;
    baselines.set(generic, context.measureText(PROBE_TEXT).width);
  }
  return baselines;
}

function isInstalled(
  context: CanvasRenderingContext2D,
  baselines: Map<string, number>,
  family: string,
): boolean {
  // JSON quoting keeps names with spaces or digits parseable in the shorthand.
  const quoted = JSON.stringify(family);
  for (const generic of GENERICS) {
    context.font = `${PROBE_SIZE}px ${quoted}, ${generic}`;
    // An unparseable shorthand leaves `font` at its previous value, which would
    // otherwise read as a width difference and report the family as installed.
    if (!context.font.includes(generic)) return false;
    if (context.measureText(PROBE_TEXT).width !== baselines.get(generic)) return true;
  }
  return false;
}

export function probeSystemFonts(candidates: readonly string[] = SYSTEM_FONT_CANDIDATES): string[] {
  if (typeof document === "undefined") return [];
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return [];

  const baselines = measureBaselines(context);
  return sortFamilies(candidates.filter((family) => isInstalled(context, baselines, family)));
}

export async function listSystemFonts(): Promise<string[]> {
  return (await enumerateViaPermission()) ?? probeSystemFonts();
}
