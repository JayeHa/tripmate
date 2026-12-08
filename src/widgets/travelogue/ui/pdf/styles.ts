import { StyleSheet } from "@react-pdf/renderer";

import { PDF_FAMILY } from "./fonts";

/** PDF 색 — 앱 토큰과 같은 값(react-pdf 는 CSS 변수를 읽지 못한다) */
export const PDF_COLOR = {
  ink: "#111111",
  body: "#333333",
  meta: "#6B7280",
  sub: "#8A9099",
  faint: "#9AA0A6",
  line: "#B0B6BE",
  brand: "#3A8BFF",
  star: "#B7791F",
  muted: "#F2F3F5",
};

/** PDF 공통 모양 — A4(595 × 842pt) */
export const pdfStyles = StyleSheet.create({
  page: {
    fontFamily: PDF_FAMILY,
    fontSize: 11,
    color: PDF_COLOR.ink,
    paddingTop: 40,
    paddingHorizontal: 40,
    paddingBottom: 44,
  },
  pageNumber: {
    position: "absolute",
    right: 40,
    bottom: 20,
    fontSize: 9,
    color: PDF_COLOR.line,
  },
});
