import { describe, expect, it } from "vitest";

import { skipPrecache } from "./skip-precache";

const FILES: Record<string, string> = {
  ".next/static/chunks/a.js": "react-dom stuff",
  ".next/static/chunks/pdf.js": 'x="@react-pdf/stylesheet"',
  ".next/static/chunks/b.css": "@react-pdf/ in css is ignored",
};

/** 목록 url → 가짜 파일 내용 */
const read = (url: string) => FILES[url] ?? "";

describe("skipPrecache", () => {
  it("react-pdf 묶음만 빼고 나머지는 그대로 둔다(경고 없음)", () => {
    const entries = Object.keys(FILES).map((url) => ({ url, revision: null }));
    const { manifest, warnings } = skipPrecache(entries, read);
    expect(manifest.map((e) => e.url)).toEqual([
      ".next/static/chunks/a.js",
      ".next/static/chunks/b.css",
    ]);
    expect(warnings).toEqual([]);
  });

  it("JS 가 아닌 파일은 읽지 않는다", () => {
    const seen: string[] = [];
    skipPrecache([{ url: "public/icons/a.png" }, { url: ".next/static/chunks/a.js" }], (url) => {
      seen.push(url);
      return read(url);
    });
    expect(seen).toEqual([".next/static/chunks/a.js"]);
  });

  it("묶음을 찾지 못하면 목록은 그대로 두고 경고를 남긴다", () => {
    const { manifest, warnings } = skipPrecache([{ url: ".next/static/chunks/a.js" }], read);
    expect(manifest).toHaveLength(1);
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain("react-pdf");
  });
});
