import { fetchVisitPhotoUrls } from "@/entities/schedule-item";

/** PDF 사진의 긴 변(px) — A4 반 폭(약 250pt)을 2배 넘게 덮는다. 원본(1600)을 그대로 넣으면 파일이 커진다 */
const PHOTO_EDGE = 1000;
/** 한 번에 받는 사진 수 */
const PARALLEL = 4;

/** 받은 사진 — 키 → 기기 안 주소(blob:). 다 쓰면 release 로 놓는다 */
export type PdfPhotos = { urls: Readonly<Record<string, string>>; release: () => void };

/**
 * PDF 에 넣을 사진들을 받아 긴 변 1000 JPEG 으로 줄인다. onStep 은 한 장 받을 때마다.
 * 한 장을 못 받으면 그 칸만 비우고 계속한다
 */
export async function loadPdfPhotos(
  tripId: string,
  photoKeys: readonly string[],
  onStep: () => void,
): Promise<PdfPhotos> {
  const signed = await fetchVisitPhotoUrls(tripId, [...photoKeys]);
  const urls: Record<string, string> = {};
  await eachLimited(photoKeys, PARALLEL, async (key) => {
    const blob = signed[key] ? await shrunkPhoto(signed[key]) : null;
    if (blob) urls[key] = URL.createObjectURL(blob);
    onStep();
  });
  return { urls, release: () => Object.values(urls).forEach((u) => URL.revokeObjectURL(u)) };
}

/** 사진 하나를 받아 긴 변 PHOTO_EDGE 의 JPEG 으로. 못 받거나 못 읽으면 null */
async function shrunkPhoto(url: string): Promise<Blob | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const bitmap = await createImageBitmap(await res.blob());
    const scale = Math.min(1, PHOTO_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
  } catch {
    return null;
  }
}

/** 목록을 limit 개씩 동시에 돌린다 */
async function eachLimited<T>(list: readonly T[], limit: number, run: (v: T) => Promise<void>) {
  let next = 0;
  /** 하나씩 집어 끝날 때까지 */
  async function worker() {
    while (next < list.length) {
      const v = list[next];
      next += 1;
      await run(v);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, list.length) }, worker));
}
