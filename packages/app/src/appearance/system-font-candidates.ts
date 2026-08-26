// Families the probe checks for when the browser won't enumerate fonts itself.
//
// `queryLocalFonts()` returns everything installed, but it needs the
// `local-fonts` permission, which Electron has no way to grant — it isn't in
// either permission handler's union — so the desktop app always lands on the
// probe. A probe can only find what it thinks to ask about, so this list decides
// what a desktop user can pick. Add families here rather than widening the
// detection method.
//
// Keep entries as the exact family name the platform registers, since that
// string is what ends up in the CSS declaration.

const CROSS_PLATFORM = [
  "Arial",
  "Arial Black",
  "Comic Sans MS",
  "Courier New",
  "Georgia",
  "Impact",
  "Palatino Linotype",
  "Tahoma",
  "Times New Roman",
  "Trebuchet MS",
  "Verdana",
];

const MACOS = [
  "Andale Mono",
  "Avenir",
  "Avenir Next",
  "Baskerville",
  "Charter",
  "Futura",
  "Geneva",
  "Gill Sans",
  "Helvetica",
  "Helvetica Neue",
  "Hoefler Text",
  "Lucida Grande",
  "Menlo",
  "Monaco",
  "Optima",
  "Palatino",
  "SF Mono",
  "San Francisco",
];

const WINDOWS = [
  "Calibri",
  "Cambria",
  "Candara",
  "Cascadia Code",
  "Cascadia Mono",
  "Consolas",
  "Constantia",
  "Corbel",
  "Franklin Gothic Medium",
  "Lucida Console",
  "Lucida Sans Unicode",
  "MS Gothic",
  "Malgun Gothic",
  "Microsoft YaHei",
  "Segoe UI",
  "Segoe UI Variable",
  "Sitka",
  "Yu Gothic",
];

// Ships with most desktop Linux installs: the DejaVu/Liberation metric clones,
// the distro UI faces, and the URW base-35 set that fontconfig substitutes for
// the PostScript standard families.
const LINUX = [
  "C059",
  "Cantarell",
  "D050000L",
  "DejaVu Sans",
  "DejaVu Sans Mono",
  "DejaVu Serif",
  "FreeMono",
  "FreeSans",
  "FreeSerif",
  "Liberation Mono",
  "Liberation Sans",
  "Liberation Serif",
  "Nimbus Mono PS",
  "Nimbus Roman",
  "Nimbus Sans",
  "P052",
  "Standard Symbols PS",
  "Ubuntu",
  "Ubuntu Condensed",
  "Ubuntu Mono",
  "URW Bookman",
  "URW Gothic",
  "Z003",
];

// Common developer/webfont installs. Present often enough to be worth a probe
// and the ones people actually want an editor set to.
const POPULAR = [
  "Cascadia Next",
  "Fira Code",
  "Fira Sans",
  "Geist",
  "Geist Mono",
  "Hack",
  "IBM Plex Mono",
  "IBM Plex Sans",
  "IBM Plex Serif",
  "Inconsolata",
  "Inter",
  "JetBrains Mono",
  "Lato",
  "Merriweather",
  "Montserrat",
  "Noto Sans",
  "Noto Sans Mono",
  "Noto Serif",
  "Nunito",
  "Open Sans",
  "Oswald",
  "PT Mono",
  "PT Sans",
  "PT Serif",
  "Poppins",
  "Raleway",
  "Roboto",
  "Roboto Mono",
  "Roboto Slab",
  "Source Code Pro",
  "Source Sans 3",
  "Source Serif 4",
  "Space Grotesk",
  "Space Mono",
  "Ubuntu Sans",
  "Victor Mono",
  "Work Sans",
];

export const SYSTEM_FONT_CANDIDATES: readonly string[] = [
  ...new Set([...CROSS_PLATFORM, ...MACOS, ...WINDOWS, ...LINUX, ...POPULAR]),
].sort((a, b) => a.localeCompare(b));
