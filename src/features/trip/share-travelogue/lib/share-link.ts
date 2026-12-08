/** 공유 링크 주소 — 그날만이면 그날 읽기(`?day=2`, 1부터) */
export function sharedTravelogueUrl(origin: string, token: string, day: number | null): string {
  return `${origin}/t/${token}${day === null ? "" : `?day=${day + 1}`}`;
}

/**
 * 글을 클립보드에 쓴다. 주소를 아직 만드는 중이면 그 약속을 그대로 넘긴다 — Safari 는 누른 뒤 기다렸다가 쓰는 복사를 막아서,
 * 누른 순간 ClipboardItem 에 약속을 걸어 둔다. ClipboardItem 이 없거나 약속을 못 받는 브라우저면 다 만든 뒤 writeText
 */
export async function copyText(text: Promise<string>): Promise<void> {
  if (typeof ClipboardItem === "function" && typeof navigator.clipboard.write === "function") {
    try {
      const blob = text.then((t) => new Blob([t], { type: "text/plain" }));
      await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
      return;
    } catch {
      // 아래 writeText 로 다시 한다(주소를 만들지 못한 실패는 거기서 다시 던진다)
    }
  }
  await navigator.clipboard.writeText(await text);
}

/** OS 공유창을 열 수 있는 브라우저인지 */
export function canShare(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.share === "function";
}

/** OS 공유창으로 보낸다. 닫거나 막혀도(누른 뒤 오래 기다린 경우) 오류로 보지 않는다 — 링크는 이미 복사됐다 */
export function shareLink(title: string, url: string): void {
  if (!canShare()) return;
  navigator.share({ title, url }).catch(() => undefined);
}
