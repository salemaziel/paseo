// Apply the interface (UI) font app-wide on web.
//
// react-native-web stamps a hardcoded default font onto every text element, so a
// plain `body { font-family }` never cascades in — the element already has its own
// font. Instead we inject ONE rule that points all text at a CSS variable and set
// that variable live. The selector is high-specificity (1,2,0) so it deterministically
// beats both RN-web's base font and Unistyles' generated classes (0,1,0) — no reliance
// on stylesheet order. Code/diff/terminal surfaces carry `data-pmono` (and have their
// subtree excluded via `:not([data-pmono] *)`) so they keep their monospace font.
//
// The rule ends in the platform default stack rather than the variable alone. A
// family name that doesn't resolve is still *valid* CSS, so the declaration wins
// the cascade and then renders in the browser's default serif — across every
// element the selector covers, which is all of them. One typo in the settings
// field was enough to restyle the whole app. Keeping the default stack after the
// variable makes an unresolvable custom font fall back to the system font instead
// of taking the interface with it.
import { DEFAULT_UI_FONT_STACK } from "@/styles/theme";

const STYLE_ID = "paseo-ui-font";
// `[data-pfont]` opts a single element out so it can render in a font it names
// itself; the font picker's rows use it (see `appearance/font-preview.ts`).
const RULE =
  ":is(#root, #overlay-root) *:not([data-pmono]):not([data-pmono] *):not([data-pfont])" +
  `{font-family:var(--paseo-ui-font),${DEFAULT_UI_FONT_STACK};}`;

export function applyRootUiFont(uiFontStack: string): void {
  if (typeof document === "undefined") return;
  // Strip anything that could break out of the CSS value; commas/quotes/spaces in a
  // font stack are fine.
  const value = uiFontStack
    .replace(/[<>{}();]/g, "")
    .replace(/[\r\n]/g, " ")
    .trim();
  if (value.length === 0) return;

  document.documentElement.style.setProperty("--paseo-ui-font", value);

  // The rule itself is static (references the variable); inject it once.
  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = RULE;
    document.head.appendChild(style);
  }
}
