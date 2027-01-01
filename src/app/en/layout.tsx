// 영문 섹션의 언어 표시.
//
// 루트 레이아웃이 <html lang="ko">를 내보내는데, App Router에서 <html>을 그리는
// 레이아웃은 루트 하나뿐입니다. 거기서 경로를 보고 언어를 바꾸려면 headers()를
// 읽어야 하고, 그 순간 정적 페이지가 전부 요청 시 렌더링으로 바뀝니다.
//
// 그래서 세 겹으로 처리합니다(2026-12-19):
// 1) 서버 HTML: 이 레이아웃의 <div lang="en"> — JS를 실행하지 않는 크롤러·열람기에 그대로
// 2) 접속 직후 스크립트: document.documentElement.lang = "en" — HTML을 파싱하는 즉시
//    <html lang>을 바꿔, JS를 실행해 DOM을 읽는 구글봇·렌더링 크롤러가 lang="en"을 봅니다
//    (하이드레이션 전에 실행되고 React가 <html>의 lang을 다시 쓰지 않아 충돌이 없습니다)
// 3) next.config.ts headers(): /en* 응답에 Content-Language: en 헤더
//
// 루트 레이아웃을 둘로 나눠(라우트 그룹별 root layout) <html lang> 자체를 바꾸는 방법도
// 있지만, 앱 전체 경로를 그룹으로 옮기는 큰 변경이라 지금은 위 세 겹으로 둡니다.
//
// 2027-01-02: /en·/en/* 를 색인에서 내리면서 hreflang(ko↔en) 짝도 걷어냈습니다(각 페이지 metadata).
import type { Metadata } from "next";
import { robotsFor } from "@/lib/indexPolicy";

// 2027-01-02 대개편 — 영문 가이드(/en·/en/*)는 한국 생활안내 사이트의 정체성을 흐려
// 색인에서 내립니다(lib/indexPolicy.ts 의 NOINDEX_SECTIONS). 페이지는 그대로 200으로 열리고
// 기존 링크도 따라가지만(follow) 검색에는 내보내지 않습니다. 각 페이지는 metadata 를
// export 해도 robots 를 정의하지 않으므로 이 레이아웃의 값이 내려갑니다.
export const metadata: Metadata = { robots: robotsFor("/en") };

const EN_LANG_SCRIPT = 'document.documentElement.lang="en";';

export default function EnLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div lang="en" className="contents">
      <script dangerouslySetInnerHTML={{ __html: EN_LANG_SCRIPT }} />
      {children}
    </div>
  );
}
