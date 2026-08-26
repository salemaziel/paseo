// Marker for text that has to render in a font it names itself — the rows of the
// font picker, which show each family in that family.
//
// The app-wide interface-font rule (`appearance/apply-root-font.web.ts`) is
// deliberately specific enough to beat the generated classes a `fontFamily`
// style compiles to, so a preview row left unmarked renders in the current
// interface font and every option looks identical. Excluding the marked element
// hands the row back to its own style. On native it renders nothing.
//
// Shared stable reference so it doesn't trip the react-perf "new object as prop" rule.
export const FONT_PREVIEW_DATASET = { pfont: "" } as const;
