import { useEffect, useState } from "react";
import { listSystemFonts } from "./system-fonts";

const NONE: string[] = [];

/**
 * Families installed on the machine rendering the app, or an empty list where
 * they can't be enumerated (native, or a browser that refuses both routes). An
 * empty list is the signal to keep a free-text field rather than a picker.
 *
 * Detection is per-process rather than per-mount: the answer only changes when
 * fonts are installed or removed, which doesn't happen while settings are open.
 */
let cached: string[] | null = null;
let inFlight: Promise<string[]> | null = null;

function loadSystemFonts(): Promise<string[]> {
  if (cached) return Promise.resolve(cached);
  inFlight ??= listSystemFonts().then((families) => {
    cached = families;
    inFlight = null;
    return families;
  });
  return inFlight;
}

export function useSystemFonts(): string[] {
  const [families, setFamilies] = useState<string[]>(cached ?? NONE);

  useEffect(() => {
    if (cached) return;
    let active = true;
    const apply = async () => {
      const loaded = await loadSystemFonts();
      if (active) setFamilies(loaded);
    };
    void apply();
    return () => {
      active = false;
    };
  }, []);

  return families;
}
