import { Font } from "@react-pdf/renderer";

/** PDF 글꼴 이름 */
export const PDF_FAMILY = "PretendardJP";

/**
 * PDF 글꼴 — Pretendard JP(한글 + 일본어 한자 · 가나, OFL). 앱의 Pretendard 에는 한자가 없어 일본 가게 이름이 깨진다.
 * 정적 굵기 둘만(본문 400 · 제목 800). PDF 에는 쓴 글자만 담긴다
 * @see https://github.com/orioncactus/pretendard
 */
const FONT_BASE =
  "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard-jp/dist/web/static/woff";
const WEIGHTS = [
  { fontWeight: 400, src: `${FONT_BASE}/PretendardJP-Regular.woff` },
  { fontWeight: 800, src: `${FONT_BASE}/PretendardJP-ExtraBold.woff` },
] as const;

/**
 * 이모지 그림(Noto Emoji, Apache 2.0) — 장소 이모지 · 「🚶 도보 1분」. 글꼴에 이모지가 없어 그림으로 넣는다.
 * react-pdf 가 주는 코드(「1f468-200d-1f469」)를 Noto 파일 이름(「emoji_u1f468_200d_1f469.png」)으로 바꾼다
 * @see https://github.com/googlefonts/noto-emoji
 */
export function emojiUrl(code: string): string {
  return `https://cdn.jsdelivr.net/gh/googlefonts/noto-emoji@v2.047/png/72/emoji_u${code.replaceAll("-", "_")}.png`;
}

let registered = false;

/**
 * 글꼴 · 이모지를 등록하고(한 번만) 두 굵기를 미리 받는다 — 받은 글꼴은 react-pdf 가 기억해 다음 PDF 는 바로 만든다.
 * onStep 은 굵기 하나 받을 때마다(진행률)
 */
export async function preparePdfFonts(onStep: () => void): Promise<void> {
  if (!registered) {
    Font.register({ family: PDF_FAMILY, fonts: [...WEIGHTS] });
    Font.registerEmojiSource({ builder: emojiUrl });
    // 줄은 띄어쓰기에서만 바꾼다 — 기본값은 영어 하이픈 규칙이라 한글 낱말 가운데에 「-」 를 넣는다
    Font.registerHyphenationCallback((word) => [word]);
    registered = true;
  }
  await Promise.all(
    WEIGHTS.map(async ({ fontWeight }) => {
      await Font.load({ fontFamily: PDF_FAMILY, fontWeight });
      onStep();
    }),
  );
}

/** 글꼴로 세는 진행 단계 수 */
export const FONT_STEPS = WEIGHTS.length;
