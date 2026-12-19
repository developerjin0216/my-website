import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // OG 카드 라우트(Node 런타임)가 런타임에 읽는 폰트를 서버리스 번들에 포함
  // (미지정 시 Vercel 함수에 파일이 누락되어 readFile이 ENOENT → 500)
  outputFileTracingIncludes: {
    "/api/og/result": ["./src/assets/fonts/*"],
    "/api/og/meme": ["./src/assets/fonts/*"],
    "/api/og/omok": ["./src/assets/fonts/*"],
  },
  // 영문 섹션(/en*) 응답에 Content-Language: en — <html lang>은 루트 레이아웃이 ko로
  // 고정되어 있어(en/layout.tsx 참고), 응답 헤더와 스크립트로 언어 신호를 보탭니다.
  async headers() {
    return [
      {
        source: "/en",
        headers: [{ key: "Content-Language", value: "en" }],
      },
      {
        source: "/en/:path*",
        headers: [{ key: "Content-Language", value: "en" }],
      },
    ];
  },
};

export default nextConfig;
