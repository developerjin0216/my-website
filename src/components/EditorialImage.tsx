import Image from "next/image";
import { editorialFor, EDITORIAL_HEIGHT, EDITORIAL_WIDTH } from "@/data/editorial";

// 페이지별 에디토리얼 일러스트 — 16:9 WebP를 반응형으로 그립니다.
// 파일·alt·캡션은 data/editorial.ts 한 곳에서 관리합니다. 경로가 목록에 없으면
// 아무것도 그리지 않습니다(오타로 깨진 이미지가 나가지 않게).
export default function EditorialImage({
  path,
  priority = false,
  caption,
  className = "",
  sizes = "(max-width: 768px) 100vw, 768px",
}: {
  /** data/editorial.ts 의 페이지 경로 열쇠 (예: "/help/medical-cost") */
  path: string;
  /** 첫 화면(LCP) 이미지에만 true — 홈 히어로 */
  priority?: boolean;
  /** 캡션을 직접 바꾸거나 빈 문자열로 숨길 때 */
  caption?: string;
  className?: string;
  sizes?: string;
}) {
  const item = editorialFor(path);
  if (!item) return null;
  const cap = caption ?? item.caption;

  return (
    <figure
      className={`overflow-hidden rounded-2xl border border-[#2a3a5a] bg-[#16213e] ${className}`}
    >
      <Image
        src={item.file}
        alt={item.alt}
        width={EDITORIAL_WIDTH}
        height={EDITORIAL_HEIGHT}
        sizes={sizes}
        priority={priority}
        className="block w-full h-auto"
        style={{ aspectRatio: `${EDITORIAL_WIDTH} / ${EDITORIAL_HEIGHT}` }}
      />
      {cap && (
        <figcaption className="px-4 py-2.5 text-[11px] leading-relaxed text-[#8a90a0] break-keep border-t border-[#2a3a5a]">
          {cap}
        </figcaption>
      )}
    </figure>
  );
}
