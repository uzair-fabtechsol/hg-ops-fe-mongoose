import { StyleSheet } from "@react-pdf/renderer";

// CONSTANTS
// The brand of the roofing screens in the design pack
export const REPORT_BRAND_NAME = "Houston Group Roofing";

export const REPORT_LOGO_URL = "/logo-hg.png";

// NOTE: two families, as a font file holds only one character set. The second covers accented letters the first does not have
export const REPORT_FONT_FAMILIES = ["Plus Jakarta Sans", "Plus Jakarta Ext"];

// NOTE: a block is moved to the next page whole, not cut. These are the sizes above which a block can be taller than a page, so it has to be split
export const REPORT_KEEP_TOGETHER_ROWS = 20;
export const REPORT_CARD_MAX_EVENTS = 25;
export const REPORT_NOTE_MAX_LENGTH = 3000;
export const REPORT_PHOTOS_PER_ROW = 3;

// Photos are made smaller before they go into the PDF
export const REPORT_PHOTO_MAX_PIXELS = 1200;
export const REPORT_PHOTO_QUALITY = 0.8;
export const REPORT_PHOTO_BATCH = 4;
export const REPORT_PHOTO_TIMEOUT_MS = 60_000;

// The light theme colours of the design pack
export const REPORT_COLORS = {
  primary: "#c0252f",
  dark: "#1c1c1e",
  ink: "#232325",
  muted: "#6d6d73",
  line: "#eae8e8",
  soft: "#f6f6f6",
  white: "#ffffff",
  green: "#1b8a5a",
  greenSoft: "#e1f2ea",
};

// NOTE: no lineHeight on any style. One on the page hides the footer and makes larger text overlap the next line
export const REPORT_STYLES = StyleSheet.create({
  page: {
    fontFamily: REPORT_FONT_FAMILIES,
    fontSize: 9,
    color: REPORT_COLORS.ink,
    paddingTop: 32,
    paddingBottom: 48,
    paddingHorizontal: 32,
  },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 10,
    backgroundColor: REPORT_COLORS.dark,
    borderBottomWidth: 3,
    borderBottomColor: REPORT_COLORS.primary,
    color: REPORT_COLORS.white,
  },
  logoBox: {
    padding: 5,
    borderRadius: 8,
    backgroundColor: REPORT_COLORS.white,
  },
  logo: { width: 46, height: 36, objectFit: "contain" },
  brand: { fontSize: 15, fontWeight: 800 },
  bannerText: { fontSize: 9, color: "#cdc8c8" },
  bannerEnd: { marginLeft: "auto", alignItems: "flex-end" },
  title: { fontSize: 18, fontWeight: 800, marginTop: 16 },
  pill: {
    alignSelf: "flex-start",
    marginTop: 6,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 99,
    fontWeight: 700,
    color: REPORT_COLORS.green,
    backgroundColor: REPORT_COLORS.greenSoft,
  },
  section: { marginTop: 16 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 700,
    color: REPORT_COLORS.primary,
    paddingBottom: 4,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: REPORT_COLORS.line,
  },
  fields: { flexDirection: "row", flexWrap: "wrap", rowGap: 8 },
  field: { width: "33.33%", paddingRight: 10 },
  label: {
    fontSize: 7,
    fontWeight: 600,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: REPORT_COLORS.muted,
  },
  value: { fontWeight: 600 },
  row: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: REPORT_COLORS.line,
  },
  headRow: { backgroundColor: REPORT_COLORS.soft },
  cell: { paddingVertical: 4, paddingHorizontal: 5 },
  muted: { color: REPORT_COLORS.muted },
  strong: { fontWeight: 700 },
  card: {
    marginBottom: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: REPORT_COLORS.line,
    borderRadius: 8,
  },
  photos: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6 },
  photo: {
    width: 170,
    height: 128,
    objectFit: "contain",
    borderRadius: 6,
    backgroundColor: REPORT_COLORS.soft,
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 32,
    right: 32,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 7,
    color: REPORT_COLORS.muted,
  },
});
