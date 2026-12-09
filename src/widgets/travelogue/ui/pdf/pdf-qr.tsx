import { Rect, Svg } from "@react-pdf/renderer";
import { encode } from "uqr";

type PdfQrProps = { url: string; size: number };

/** QR(벡터) — 칸 배열을 줄마다 이어진 검은 칸끼리 한 사각형으로 묶어 그린다(사각형 수를 줄인다) */
export function PdfQr({ url, size }: PdfQrProps) {
  const qr = encode(url);
  const runs = qr.data.flatMap((row, y) => runsOf(row).map((r) => ({ ...r, y })));
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${qr.size} ${qr.size}`}>
      <Rect x={0} y={0} width={qr.size} height={qr.size} fill="#FFFFFF" />
      {runs.map((r) => (
        <Rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w} height={1} fill="#111111" />
      ))}
    </Svg>
  );
}

/** 한 줄에서 이어진 검은 칸 묶음 — 시작 x · 길이 */
export function runsOf(row: readonly boolean[]): { x: number; w: number }[] {
  const out: { x: number; w: number }[] = [];
  row.forEach((on, x) => {
    if (!on) return;
    const last = out.at(-1);
    if (last && last.x + last.w === x) last.w += 1;
    else out.push({ x, w: 1 });
  });
  return out;
}
