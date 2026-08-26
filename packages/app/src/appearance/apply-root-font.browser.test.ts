import { afterEach, describe, expect, it } from "vitest";
import { applyRootUiFont } from "./apply-root-font.web";
import { DEFAULT_UI_FONT_STACK } from "@/styles/theme";

const STYLE_ID = "paseo-ui-font";
const UNRESOLVABLE = "Definitely Not An Installed Family";

function mountRoot(): HTMLElement {
  const root = document.createElement("div");
  root.id = "root";
  const child = document.createElement("span");
  child.textContent = "Paseo";
  root.append(child);
  document.body.append(root);
  return child;
}

afterEach(() => {
  document.getElementById("root")?.remove();
  document.getElementById(STYLE_ID)?.remove();
  document.documentElement.style.removeProperty("--paseo-ui-font");
});

describe("applyRootUiFont", () => {
  it("keeps the default stack behind an unresolvable custom family", () => {
    const child = mountRoot();

    applyRootUiFont(UNRESOLVABLE);

    // A nonexistent family is still valid CSS, so the declaration applies and
    // there is nothing after it to fall back to unless the rule supplies it.
    const resolved = getComputedStyle(child).fontFamily;
    expect(resolved).toContain(UNRESOLVABLE);
    expect(resolved).toContain("sans-serif");
  });

  it("applies a resolvable custom family ahead of the default stack", () => {
    const child = mountRoot();

    applyRootUiFont("monospace");

    const resolved = getComputedStyle(child).fontFamily;
    expect(resolved.indexOf("monospace")).toBeLessThan(resolved.indexOf("sans-serif"));
  });

  it("falls back to the default stack for every element the selector covers", () => {
    const child = mountRoot();

    applyRootUiFont(DEFAULT_UI_FONT_STACK);

    expect(getComputedStyle(child).fontFamily).toContain("sans-serif");
  });

  it("injects its style element exactly once across repeated applications", () => {
    mountRoot();

    applyRootUiFont("monospace");
    applyRootUiFont("cursive");

    expect(document.querySelectorAll(`#${STYLE_ID}`)).toHaveLength(1);
    expect(document.documentElement.style.getPropertyValue("--paseo-ui-font")).toBe("cursive");
  });
});
