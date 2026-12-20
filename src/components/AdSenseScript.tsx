"use client";

import { useSyncExternalStore } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { isAdPage } from "@/lib/indexPolicy";

// 애드센스 스크립트 로더 — 광고를 걸 수 있는 화면에서만 불러옵니다(lib/indexPolicy.ts 의
// isAdPage). 색인 제외 화면(/omok, /moktak, /tools/*), 내용 없는 법적 고지 화면(/about,
// /contact, /privacy, /terms), 그리고 404 화면에는 싣지 않습니다.
//
// 2026-12-04 애드센스 "주의 필요": "복제된 콘텐츠가 있는 화면에 Google 게재 광고".
// 그때 색인 제외 화면에서 광고를 뺐지만, usePathname 만으로는 없는 주소로 들어온 404
// 화면이 색인 대상처럼 보여 adsbygoogle.js 가 404 HTML 에까지 실렸습니다(2026-12-21 감사).
// 문서에 그려진 robots 메타(서버가 이 화면의 실제 성격으로 내려준 값)까지 확인해
// noindex 면 싣지 않습니다. 서버 렌더·하이드레이션 중에는 싣지 않고(getServerSnapshot),
// 브라우저에서 메타를 확인한 뒤에만 렌더하므로 404·제외 화면 HTML 에 preload 도 남지 않습니다.

// robots 메타는 문서 단위 값이라 구독할 이벤트가 없습니다. 경로가 바뀌면 usePathname 이
// 다시 렌더를 일으키고, 그때 getSnapshot 이 현재 문서의 메타를 다시 읽습니다.
const subscribe = () => () => {};

function isNoindexDocument() {
  const content =
    document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "";
  return /noindex/i.test(content);
}

export default function AdSenseScript() {
  const pathname = usePathname();
  // 서버 렌더·하이드레이션 중에는 true(= 싣지 않음)로 보수적으로 보고, 브라우저에서
  // 하이드레이션이 끝나면 문서의 robots 메타를 읽습니다.
  const noindex = useSyncExternalStore(subscribe, isNoindexDocument, () => true);

  if (noindex || !isAdPage(pathname || "/")) return null;

  return (
    <Script
      async
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3640943750342373"
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}
