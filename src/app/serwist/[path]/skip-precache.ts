/** 미리 저장 목록의 한 줄(Serwist ManifestEntry 중 쓰는 칸) */
type Entry = { url: string };

/**
 * 미리 저장하지 않을 묶음 — 그 묶음 파일에만 있는 글자로 고른다(이름은 빌드마다 바뀌는 해시라 글롭으로 못 고른다).
 * react-pdf(약 1.3MB · gzip 450KB)는 「PDF로 내보내기」 를 누를 때만 불러오고, 글꼴 · 사진을 온라인에서 받아 오프라인에서는 쓸 일이 없다.
 * 미리 저장에서 빼도 처음 누를 때 받은 것은 기본 런타임 캐시에 남는다
 */
export const SKIP_PRECACHE = [{ name: "react-pdf", marker: "@react-pdf/" }] as const;

/**
 * 미리 저장 목록에서 SKIP_PRECACHE 묶음을 뺀다. JS 파일만 읽어 본다(`read` 는 목록의 url = 빌드 폴더 기준 경로를 받는다).
 * 고를 묶음을 하나도 찾지 못하면 경고를 남긴다 — 라이브러리가 바뀌어 표시 글자가 사라지면 조용히 다시 미리 저장되지 않게
 */
export function skipPrecache<T extends Entry>(
  entries: T[],
  read: (url: string) => string,
): { manifest: T[]; warnings: string[] } {
  const found = new Set<string>();
  const manifest = entries.filter((e) => {
    if (!e.url.endsWith(".js")) return true;
    const text = read(e.url);
    const hit = SKIP_PRECACHE.find((s) => text.includes(s.marker));
    if (hit) found.add(hit.name);
    return !hit;
  });
  const warnings = SKIP_PRECACHE.filter((s) => !found.has(s.name)).map(
    (s) => `${s.name} 묶음을 찾지 못해 미리 저장에서 빼지 못했어요(표시 「${s.marker}」)`,
  );
  return { manifest, warnings };
}
