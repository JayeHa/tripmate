import { Document, pdf } from "@react-pdf/renderer";

import type { PdfPlan } from "../../lib/pdf-plan";
import { PdfCover, PdfDayPage } from "./pdf-pages";

export { FONT_STEPS, preparePdfFonts } from "./fonts";

/**
 * 여행기 PDF 파일을 만든다(글꼴은 preparePdfFonts 로 미리 받는다). 화면에서 「PDF로 내보내기」 를 누를 때만 불러오는 모듈이다 —
 * react-pdf 가 첫 화면 번들에 들어가지 않게. 만드는 동안 화면이 잠깐 멈출 수 있다
 */
export async function renderTraveloguePdf(
  plan: PdfPlan,
  photos: Readonly<Record<string, string>>,
  /** 그날 링크 만들기 — 켜진 공유 링크가 없으면 null(영상 QR 없음) */
  dayLinkOf: ((day: number) => string) | null,
): Promise<Blob> {
  const cover = plan.cover.photo ? photos[plan.cover.photo.photo_key] : undefined;
  const doc = (
    <Document title={plan.fileName.replace(/\.pdf$/, "")} creator="TripMate" producer="TripMate">
      <PdfCover cover={plan.cover} photoSrc={cover} />
      {plan.days.map((d) => (
        <PdfDayPage key={d.day} day={d} photos={photos} dayLink={dayLinkOf?.(d.day) ?? null} />
      ))}
    </Document>
  );
  return pdf(doc).toBlob();
}
