import { useEffect, useState } from "react";

/** 날을 바꾼 안내가 보이는 시간 */
const SHOW_MS = 1600;

/**
 * 잠깐 보였다 사라지는 안내 한 줄 — [지금 글, 띄우기]. 새로 띄우면 이전 것을 대체하고 시간을 다시 잰다
 */
export function useFlashNotice() {
  const [notice, setNotice] = useState<{ text: string; id: number } | null>(null);
  useEffect(() => {
    if (!notice) return;
    const hide = setTimeout(() => setNotice(null), SHOW_MS);
    return () => clearTimeout(hide);
  }, [notice]);
  const flash = (text: string) => setNotice({ text, id: Date.now() });
  return [notice?.text ?? null, flash] as const;
}
