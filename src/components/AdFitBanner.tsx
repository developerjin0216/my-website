"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { isAdPage } from "@/lib/indexPolicy";

// 카카오 애드핏 배너 — 8282114.xyz 매체(2026-12-05 등록, 매체 고유값 NMk)의
// 광고단위 "8282114 본문 상단 배너"(배너 320x100)를 그립니다.
//
// 애드핏은 매체에 스크립트가 실제로 설치돼 광고 요청이 들어와야 매체 심사를
// 시작합니다(광고관리 > 매체 관리: "매체의 광고단위에서 광고 요청이 발생하면
// 심사가 진행"). 그래서 이 컴포넌트가 곧 심사 요청입니다.
//
// 노출 범위는 애드센스와 같은 기준(lib/indexPolicy.ts)을 씁니다. 2026-12-04
// 애드센스 "주의 필요"(색인 제외 화면에 광고 게재) 지적 이후 광고는 색인 대상
// 화면에서만 걸고 있으므로, 애드핏도 같은 범위로 맞춥니다.
//
// 애드핏 운영정책 5.2: 한 페이지에 애드핏 광고 4개 초과 금지, 타 광고 네트워크
// 스크립트를 "동시에 여러 개" 게재 금지. 그래서 페이지당 한 개(본문 상단)만 두고,
// 애드센스 광고 단위는 슬롯 ID(NEXT_PUBLIC_ADSENSE_SLOT)가 아직 없어 렌더되지 않습니다.
const ADFIT_SCRIPT = "https://t1.kakaocdn.net/kas/static/ba.min.js";

/** 광고단위 코드는 애드핏 광고관리 > 광고단위에서 확인합니다. */
export const ADFIT_UNIT = {
  code: "DAN-Nwu4gAzNcbhdRo0u",
  width: 320,
  height: 100,
} as const;

export default function AdFitBanner({
  code = ADFIT_UNIT.code,
  width = ADFIT_UNIT.width,
  height = ADFIT_UNIT.height,
  className = "",
}: {
  code?: string;
  width?: number;
  height?: number;
  className?: string;
}) {
  const pathname = usePathname();

  // 광고를 걸 수 있는 화면(색인 대상 + 실제 내용)에만 겁니다 — 애드센스와 같은 기준
  // (lib/indexPolicy.ts 의 isAdPage). 색인 제외·법적 고지·404 화면에는 걸지 않습니다.
  if (!isAdPage(pathname || "/")) return null;

  return (
    <div className={`flex justify-center overflow-hidden ${className}`}>
      {/* 공식 스크립트 형태 그대로 — 광고단위 정보(data-ad-*)는 바꾸면 요청이 실패합니다.
          광고가 없거나 심사 전이면 display:none 그대로라 빈 공간도 남기지 않습니다. */}
      <ins
        className="kakao_ad_area"
        style={{ display: "none", width: "100%" }}
        data-ad-unit={code}
        data-ad-width={String(width)}
        data-ad-height={String(height)}
      />
      <Script async src={ADFIT_SCRIPT} strategy="afterInteractive" />
    </div>
  );
}
