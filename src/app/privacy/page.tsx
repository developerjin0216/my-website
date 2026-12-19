import type { Metadata } from "next";
import Link from "next/link";
import { BRAND, CONTACT_EMAIL, INFO_SITE_NAME } from "@/lib/site";

// 개인정보처리방침 — 애드센스 심사에서 실제로 읽는 페이지입니다.
// 2026-11-18: 퀴즈(점수·출석·배틀 닉네임)가 삭제됐는데도 방침에는 그 항목이 남아 있었습니다.
// 지금 운영하는 서비스와 실제로 다루는 정보만 남기고 다시 썼습니다.
// 여기에 없는 수집 항목을 새로 만들면(예: 뉴스레터, 로그인) 이 페이지도 같이 고쳐야 합니다.

const PRIVACY_TITLE = `개인정보처리방침 - ${BRAND}`;
const PRIVACY_DESCRIPTION =
  "8282114 생활안내의 개인정보처리방침입니다. 계산기 입력값과 도구에 올린 파일은 서버로 전송되지 않으며, 광고·통계 쿠키의 사용과 거부 방법을 안내합니다.";

export const metadata: Metadata = {
  title: { absolute: PRIVACY_TITLE },
  description: PRIVACY_DESCRIPTION,
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: PRIVACY_TITLE,
    description: PRIVACY_DESCRIPTION,
    url: "/privacy",
    siteName: INFO_SITE_NAME,
    locale: "ko_KR",
    type: "website",
  },
};

export default function PrivacyPage() {
  return (
    <div className="flex flex-col min-h-screen page-shell">
      <header className="bg-header px-5 py-5 text-center">
        <Link href="/" className="text-sm text-[#a0a0b0] mb-1 block">
          ← 홈으로
        </Link>
        <h1 className="text-2xl font-bold text-accent">개인정보처리방침</h1>
        <p className="text-xs text-[#606070] mt-1">시행일 2026-05-07 · 개정 2026-11-18 · 2026-12-19</p>
      </header>

      <div className="flex-1 px-5 py-6">
        <div className="bg-card rounded-2xl p-5 text-sm text-[#c0c8d8] leading-relaxed space-y-5">
          <section>
            <h2 className="text-base font-bold text-white mb-2">0. 적용 범위</h2>
            <p>
              본 방침은 8282114 생활안내(8282114.xyz)와 그 안의 모든 페이지(이하
              &ldquo;서비스&rdquo;)에 적용됩니다. 서비스는 긴급 상황 대처 안내,
              생활 계산기, 생활·서류 도구, 실시간 도로 CCTV, 영문 가이드로
              구성되며, 운영자는 한 명입니다.
            </p>
            <p className="mt-2 text-[#a0a0b0]">
              예전에 쓰던 하위 주소와 Vercel 기본 주소는 2026년 9~11월에 모두
              8282114.xyz로 옮겼고, 지금은
              해당 주소로 접속하면 같은 페이지로 자동 연결됩니다.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-white mb-2">1. 개인정보의 수집 및 이용</h2>
            <p>
              서비스는 회원가입 없이 이용할 수 있으며, 이름·연락처 등 개인정보를
              직접 수집하지 않습니다. 이용 과정에서 다루어지는 정보는 다음과
              같습니다.
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-[#a0a0b0]">
              <li>계산기 입력값(연봉·금액·사용량 등): 서버로 전송·저장되지 않고 브라우저에서만 계산됩니다</li>
              <li>
                <strong className="text-white">도구에 올리는 파일(사진·PDF·문서·QR 내용 등): 서버로
                전송되지 않고 100% 이용자의 브라우저 안에서만 처리됩니다.</strong> 페이지를 닫으면
                사라지며, 운영자는 파일 내용에 접근할 수 없습니다
              </li>
              <li>
                실시간 도로 CCTV: 영상은 운영자 서버를 거치지 않고 이용자의 브라우저가
                국토교통부 국가교통정보센터(ITS)·국립공원공단에 직접 요청합니다. 이때
                접속 IP·브라우저 정보는 일반적인 웹 요청과 마찬가지로 해당 기관에
                전달되며, 운영자는 이를 받아 보관하지 않습니다
              </li>
              <li>
                문의 메일: 이용자가 먼저 보낸 경우에 한해 메일 주소와 내용을 확인하고,
                답변 후 필요 없으면 삭제합니다
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-bold text-white mb-2">2. 쿠키 및 광고</h2>
            <p>
              서비스는 Google AdSense 광고와 쿠팡 파트너스 제휴 배너를
              게재합니다. Google 및 제3자 광고 네트워크는 쿠키를 사용하여 이전
              방문 기록 기반의 맞춤 광고를 표시할 수 있습니다.
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-[#a0a0b0]">
              <li>
                Google 광고 쿠키:{" "}
                <a
                  href="https://policies.google.com/technologies/ads"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent underline"
                >
                  Google 광고 정책
                </a>{" "}
                참고,{" "}
                <a
                  href="https://www.google.com/settings/ads"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent underline"
                >
                  광고 설정
                </a>
                에서 맞춤 광고 비활성화 가능
              </li>
              <li>
                쿠키 거부·삭제: 브라우저 설정(개인정보·보안 → 쿠키 및 사이트
                데이터)에서 직접 삭제하거나 차단할 수 있습니다. 차단 시 이미 본
                안내는 그대로 이용할 수 있고, 일부 맞춤 광고만 표시되지 않습니다
              </li>
              <li>
                쿠팡 파트너스: 서비스는 쿠팡 파트너스 활동의 일환으로 일정액의
                수수료를 제공받으며, 해당 배너에는 그 사실을 함께 표시합니다. 배너를
                누르면 쿠팡으로 이동하고, 그 뒤의 정보 처리는 쿠팡의 방침을 따릅니다
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-bold text-white mb-2">3. 방문 통계 수집</h2>
            <p>
              서비스는 Google Analytics(GA4)로 방문 통계(페이지뷰, 유입 경로,
              기기·브라우저 정보)를 수집합니다. 이 정보는 개인을 식별하지 않으며
              서비스 개선 목적으로만 사용됩니다.{" "}
              <a
                href="https://tools.google.com/dlpage/gaoptout"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline"
              >
                GA 차단 부가기능
              </a>
              으로 수집을 거부할 수 있습니다.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-white mb-2">4. 보관 및 파기</h2>
            <p>
              서버에 저장되는 개인정보는 없습니다. 브라우저에 남는 값(예: 사이버
              목탁을 친 횟수)은 이용자가 브라우저 데이터를 삭제하면 함께
              제거됩니다. 문의 메일은 답변이 끝나고 보관할 이유가 없으면
              삭제합니다.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-white mb-2">5. 이용자의 권리와 문의</h2>
            <p>
              이용자는 언제든지 브라우저 저장 데이터를 삭제할 수 있습니다.
              개인정보 관련 문의:{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-accent underline">
                {CONTACT_EMAIL}
              </a>
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-white mb-2">6. 제3자 제공·처리 위탁 및 호스팅</h2>
            <p>
              서비스는 수집한 개인정보를 판매하거나 광고·제휴 목적으로 제3자에게
              제공하지 않습니다. 다만 페이지를 제공하고 보안을 유지하기 위해
              호스팅 사업자(Vercel)가 일반적인 서버 접속 기록(IP 주소, 브라우저·기기
              정보, 접속 시각, 요청 페이지)을 처리할 수 있습니다. 운영자는 이 기록을
              별도로 내려받아 보관하지 않으며, 장애·보안 대응이 필요할 때만 확인합니다.
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-[#a0a0b0]">
              <li>
                <strong className="text-white">Google</strong> — AdSense 광고·Google
                Analytics 통계 cookies는 Google의 개인정보처리방침 및 광고 정책을 따릅니다
              </li>
              <li>
                <strong className="text-white">쿠팡 파트너스</strong> — 배너를 누르고
                이동한 뒤의 정보 처리는 쿠팡의 방침을 따릅니다
              </li>
              <li>
                <strong className="text-white">국토교통부 국가교통정보센터·국립공원공단</strong>{" "}
                — CCTV 영상을 브라우저가 직접 요청하므로 해당 기관이 일반 웹 요청 수준의
                접속 정보를 받습니다. 운영자는 이를 보관하지 않습니다
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-bold text-white mb-2">7. 안전성 확보 조치</h2>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-[#a0a0b0]">
              <li>모든 페이지를 HTTPS로 암호화해 제공합니다</li>
              <li>
                계산기 입력값과 도구에 올린 파일은 서버로 보내지 않고 브라우저
                안에서만 처리해, 운영자가 열람하거나 유출할 통로를 두지 않습니다
              </li>
              <li>회원 계정·비밀번호를 받지 않아 계정 탈취로 인한 피해가 생길 정보가 없습니다</li>
              <li>문의 메일은 답변 목적에만 사용하고, 보관할 이유가 없으면 삭제합니다</li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-bold text-white mb-2">8. 아동의 개인정보</h2>
            <p>
              서비스는 아동을 주 대상으로 하지 않으며, 회원가입 절차가 없어 아동의
              개인정보를 별도로 수집하지 않습니다. 보호자가 아동과 관련된 문의를
              보내면 이메일로 답변합니다.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-white mb-2">9. 방침의 변경</h2>
            <p>
              본 방침은 2026년 5월 7일 시행되었고, 2026년 8월 25일 여러 서비스 공통
              방침으로, 2026년 11월 12일 서비스 주소를 8282114.xyz 하나로 합친 내용을
              반영해 개정되었습니다. 2026년 11월 18일에는 실제로 운영하는 서비스
              범위에 맞춰 수집 항목을 정리했고, 2026년 12월 19일에는 호스팅 접속 기록과
              제3자 처리 범위, 안전성 확보 조치를 명확히 했습니다. 변경 시 본 페이지를
              통해 공지합니다.
            </p>
          </section>
        </div>
      </div>

      <footer className="px-5 py-4 text-center border-t border-[#2a3a5a]">
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 mb-2">
          <Link href="/about" className="text-xs text-[#606070] hover:text-[#a0a0b0]">소개</Link>
          <span className="text-xs text-[#606070]">|</span>
          <Link href="/contact" className="text-xs text-[#606070] hover:text-[#a0a0b0]">문의</Link>
          <span className="text-xs text-[#606070]">|</span>
          <Link href="/terms" className="text-xs text-[#606070] hover:text-[#a0a0b0]">이용약관</Link>
        </div>
        <p className="text-xs text-[#606070]">© 2026 {BRAND}</p>
      </footer>
    </div>
  );
}
