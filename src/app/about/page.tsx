import type { Metadata } from "next";
import Link from "next/link";
import EditorialImage from "@/components/EditorialImage";
import { editorialOgImage } from "@/data/editorial";
import { CONTACT_EMAIL, INFO_SITE_NAME, ROOT_URL } from "@/lib/site";
import { publisher, AUTHOR_SAMEAS, VERIFICATION_POLICY } from "@/lib/trust";
import { CALC_COUNT } from "@/data/calculators";
import { helpTopics } from "@/data/help";

// 섹션 규모는 데이터에서 셉니다. 손으로 적어 두면 "계산기 19종"(실제 20종),
// "대처 매뉴얼 18편"(실제 27편)처럼 소개글이 조용히 사실과 어긋납니다.

const ABOUT_TITLE = "사이트 소개 - 8282114";
const ABOUT_DESCRIPTION =
  "8282114 소개 — 급할 때 찾는 생활 안내와 계산기를 누가, 어떤 기준으로 만드는지, 정보 출처와 갱신 원칙을 안내합니다.";

export const metadata: Metadata = {
  title: { absolute: ABOUT_TITLE },
  description: ABOUT_DESCRIPTION,
  alternates: { canonical: "/about" },
  openGraph: {
    title: ABOUT_TITLE,
    description: ABOUT_DESCRIPTION,
    url: "/about",
    siteName: INFO_SITE_NAME,
    locale: "ko_KR",
    type: "website",
    images: editorialOgImage("/about") ? [editorialOgImage("/about")!] : undefined,
  },
};

// 사이트 소개는 E-E-A-T의 뿌리입니다. 누가 어떤 기준으로 만드는지가
// 구조화 데이터로도 드러나야 합니다 (기존에는 스키마가 전혀 없었습니다).
const OPERATOR = "뚱피바라";

// 2026-12-19 — 사이트 소개 보강. "누가·무엇을·어떻게"를 묻는 질문에 짧게 답합니다.
// 사실과 어긋나는 내용(운영 기간·인증·수상 등)은 넣지 않습니다.
const ABOUT_FAQ: { q: string; a: string }[] = [
  {
    q: "8282114는 무료인가요?",
    a: "무료입니다. 회원가입·로그인·결제가 없고 모든 안내·계산기·도구를 제한 없이 이용할 수 있습니다. 서비스는 광고와 쿠팡 파트너스 제휴 배너로 운영합니다.",
  },
  {
    q: "누가 만드나요?",
    a: "개인 운영자 뚱피바라(개발자, 필명)가 2026년부터 기획·집필·개발·검수를 혼자 맡고 있습니다. 회사나 기관이 아니라 개인 사이트입니다.",
  },
  {
    q: "수치는 어디서 확인하나요?",
    a: "법령·고시와 소관 기관(고용노동부·금융감독원·국세청·국민건강보험공단·한국전력 등)의 공식 안내를 먼저 확인합니다. 요율은 공용 파일 한 곳에 두어 계산기·예시·가이드가 같은 값을 쓰게 하고, 각 페이지 하단에 출처와 확인 날짜를 적습니다.",
  },
  {
    q: "계산기 결과가 실제와 다른데요?",
    a: "계산기는 공개된 요율에 입력값을 넣어 계산하는 참고 도구입니다. 실제 수급 자격·세액·보상은 개별 사정에 따라 달라지므로, 판정이 필요하면 1350(고용노동부)·1332(금융감독원)·110(국민콜) 같은 공식 창구에 문의하세요.",
  },
  {
    q: "글을 인용하거나 소개해도 되나요?",
    a: "출처(8282114.xyz)와 링크를 밝히고 일부를 인용하는 것은 환영합니다. 글 전체를 복제하거나 상업적으로 재배포하려면 사전에 문의해 주세요.",
  },
  {
    q: "개인정보를 수집하나요?",
    a: "회원가입 절차가 없고 이름·연락처를 직접 수집하지 않습니다. 계산기 입력값과 도구에 올린 파일은 브라우저 안에서만 처리되어 서버로 전송되지 않습니다. 자세한 내용은 개인정보처리방침에 있습니다.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": `${ROOT_URL}/about#page`,
      url: `${ROOT_URL}/about`,
      name: `${INFO_SITE_NAME} 사이트 소개`,
      inLanguage: "ko-KR",
      about: { "@id": `${ROOT_URL}/#organization` },
      // 어떤 원칙으로 검증했는지 — 이 페이지 안 검증 절차 안내(아래 "검증 절차")를 가리킵니다
      publishingPrinciples: `${ROOT_URL}/about`,
    },
    {
      ...publisher,
      "@id": `${ROOT_URL}/#organization`,
      founder: {
        "@type": "Person",
        name: OPERATOR,
        jobTitle: "개발자",
        email: CONTACT_EMAIL,
        sameAs: AUTHOR_SAMEAS,
      },
      foundingDate: "2026",
      knowsAbout: [
        "생활 긴급 대처",
        "4대보험·급여 계산",
        "전기요금",
        "한국 생활 정보",
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: ABOUT_FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen page-shell">
      <header className="bg-header px-5 py-5 text-center">
        <Link href="/" className="text-sm text-[#a0a0b0] mb-1 block">
          ← 홈으로
        </Link>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\u003c"),
          }}
        />
        <h1 className="text-2xl font-bold text-accent">사이트 소개</h1>
      </header>

      <div className="px-5 pt-5">
        <EditorialImage path="/about" />
      </div>

      <div className="flex-1 px-5 py-6">
        <div className="bg-card rounded-2xl p-5 text-sm text-[#c0c8d8] leading-relaxed space-y-5">
          <section>
            <h2 className="text-base font-bold text-white mb-2">무엇을 하는 사이트인가요?</h2>
            <p>
              8282114는 <strong className="text-white">&ldquo;급할 때(8282) 바로
              찾는 안내(114)&rdquo;</strong>라는 이름 그대로, 갑작스러운 상황에서
              헤매지 않도록 돕는 무료 생활 안내입니다. 회원가입 없이 누구나
              바로 이용할 수 있습니다.
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-[#a0a0b0]">
              <li>
                <Link href="/help" className="text-white font-bold hover:text-accent">
                  급할 때 생활안내
                </Link>{" "}
                — 보이스피싱·분실·교통사고·의료비 등 긴급상황 실전 대처 안내{" "}
                {helpTopics.length}편
              </li>
              <li>
                <Link
                  href="/calculators"
                  className="text-white font-bold hover:text-accent"
                >
                  생활 계산기
                </Link>{" "}
                — 연봉 실수령액·퇴직금·자동차세·실업급여 등 {CALC_COUNT}종과{" "}
                <Link href="/guides" className="hover:text-accent">
                  제도 가이드
                </Link>
              </li>
              <li>
                <Link href="/tools/cctv" className="text-white font-bold hover:text-accent">
                  전국 도로 CCTV
                </Link>{" "}
                — 폭설·폭우 때 고속도로·국도 상황을 실시간 영상으로 확인
              </li>
              <li>
                <Link
                  href="/tools"
                  className="text-white font-bold hover:text-accent"
                >
                  생활·서류 도구
                </Link>{" "}
                — 사진 위치정보 확인·제거, 이미지 압축, PDF 합치기·나누기,
                여권사진 규격, QR 생성 등. 파일은 서버로 가지 않고 브라우저
                안에서만 처리합니다
              </li>
              <li>
                <Link href="/en" className="text-white font-bold hover:text-accent">
                  English guides
                </Link>{" "}
                — 한국에 사는 외국인을 위한 생활 안내 영문판
              </li>
            </ul>
            <p className="mt-3 text-xs text-[#8a90a0]">
              2026년 9월까지는 계산기·도구·퀴즈를 각각 다른 서브도메인에서
              운영했습니다. 지금은 모두 8282114.xyz 한 곳으로 합쳤고, 옛 주소는
              해당 페이지로 자동 연결됩니다.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-white mb-2">콘텐츠 작성 기준</h2>
            <p>
              모든 안내·계산은 공신력 있는 기관의 법령·고시·공식 안내를 근거로
              작성하고, 그 출처를 각 페이지 하단 &lsquo;공식 출처·참고&rsquo;
              섹션에 링크로 명시합니다.
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-[#a0a0b0]">
              <li>생활안내 — 국가법령정보센터·정부24·금융감독원·경찰청·소방청 등 공식 자료를 확인한 사실만 게재하고, 확인되지 않는 수치는 싣지 않습니다</li>
              <li>계산기 — 4대보험 요율, 소득세법, 근로기준법, 한전 요금표, 국토부 고시 등 해당 연도 고시 기준 (페이지에 기준 연도 표기)</li>
              <li>각 안내 페이지 상단에 최종 확인·업데이트 날짜를 표시하고, 제도가 바뀌면 갱신합니다</li>
            </ul>
            <p className="mt-2">
              다만 모든 내용은 일반 정보 제공이며 법률·의료·세무 자문이
              아닙니다. 법적 효력이 필요한 판단은 해당 기관·전문가를 통해
              확인하시기 바랍니다.
            </p>
          </section>

          {/* 검증 절차 — 애드센스 E-E-A-T 에서 실제로 확인하는 항목입니다.
              구체적인 절차와 상담 번호를 적어야 “출처를 밝힌다”는 말이 근거를 가집니다. */}
          <section id="검증-절차">
            <h2 className="text-base font-bold text-white mb-2">검증 절차</h2>
            <p>{VERIFICATION_POLICY}</p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-[#a0a0b0]">
              <li>법령·고시는 국가법령정보센터와 각 부처 고시 원문을 먼저 봅니다</li>
              <li>돈·노동 문제는 고용노동부 상담(1350)·고용24·국세청 안내와 대조합니다</li>
              <li>금융·사기 문제는 금융감독원(1332)·경찰청 안내와 대조합니다</li>
              <li>
                요율·금액은 글마다 따로 적지 않고 공용 파일 한 곳에 두어, 계산기·
                예시 표·가이드 본문이 같은 값을 보게 합니다
              </li>
            </ul>
            <p className="mt-2">
              의료·법적 판단은 다루지 않습니다. 필요한 경우에는 119·1350·1332 같은
              공식 창구를 안내하는 데 그칩니다. 이 사이트의 어떤 글도 법률·
              의료·세무 자문이 아닙니다.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-white mb-2">운영 원칙</h2>
            <ul className="list-disc pl-5 space-y-1 text-[#a0a0b0]">
              <li>계산기 입력값과 도구에 올린 파일은 서버로 전송하지 않습니다 — 브라우저 안에서만 처리됩니다</li>
              <li>광고와 제휴 수수료로 운영합니다. 광고는 Google AdSense와 쿠팡 파트너스 제휴 배너로 게재하며, 제휴 링크에는 수수료를 받는다는 사실을 함께 표시합니다</li>
              <li>광고·제휴는 콘텐츠 열람을 방해하지 않는 위치에만 배치합니다. 본문 중간을 끊거나 화면을 덮는 형태는 쓰지 않습니다</li>
              <li>오류·개선 제보를 환영하며, 확인 후 빠르게 반영합니다</li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-bold text-white mb-2">하지 않는 것</h2>
            <p>
              무엇을 하는지만큼 무엇을 하지 않는지도 밝혀두는 편이 낫다고
              생각합니다.
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-[#a0a0b0]">
              <li>
                <strong className="text-white">돈을 받고 본문을 쓰지 않습니다</strong>{" "}
                — 특정 업체나 상품을 추천해 달라는 대가성 의뢰는 받지 않습니다.
                제휴는 배너 영역에만 있고, 어떤 제도를 어떻게 설명할지는 제휴와
                무관하게 정합니다
              </li>
              <li>
                <strong className="text-white">수급 자격을 판정하지 않습니다</strong>{" "}
                — 계산기는 공개된 요율에 숫자를 넣어 계산할 뿐입니다. 실제 판정에는
                소득인정액·재산환산·부양의무자처럼 이 코드가 알 수 없는 요소가
                들어가고, 틀린 &lsquo;대상 아님&rsquo;은 받을 수 있는 사람이 신청을
                포기하게 만듭니다
              </li>
              <li>
                <strong className="text-white">확인되지 않은 수치를 올리지 않습니다</strong>{" "}
                — 인상률만 발표되고 구간별 표가 아직 안 나온 경우, 곱해서 추정치를
                적어두는 대신 아직 고시 전이라고 밝힙니다
              </li>
              <li>
                <strong className="text-white">로그인을 요구하지 않습니다</strong>{" "}
                — 가입 절차가 없고, 계정이나 비밀번호를 받지 않습니다. 점수·기록은
                사용하시는 브라우저 안에만 남습니다
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-bold text-white mb-2">
              틀린 내용을 발견하면
            </h2>
            <p>
              제도와 요율은 자주 바뀌고, 혼자 운영하다 보면 개정을 늦게 반영하는
              일이 생깁니다. 숫자가 이상하다고 느끼시면{" "}
              <Link href="/contact" className="text-accent underline">
                문의
              </Link>
              로 알려주세요. 페이지 주소와 함께 보내주시면 원 자료를 다시 확인하고,
              틀렸다면 계산기와 설명글을 같은 자료를 보고 함께 고친 뒤 하단의 최종
              확인 날짜를 갱신합니다.
            </p>
            <p className="mt-2">
              각 페이지 아래에는 마지막으로 확인한 날짜와 근거 기관을 적어둡니다.
              오래된 날짜가 보이면 그만큼 의심하고 보셔도 됩니다.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-white mb-2">자주 묻는 질문</h2>
            <div className="space-y-4">
              {ABOUT_FAQ.map((f) => (
                <div key={f.q}>
                  <h3 className="text-sm font-semibold text-[#e8e8f0] mb-1 break-keep">
                    Q. {f.q}
                  </h3>
                  <p className="text-[#a0a0b0] leading-relaxed break-keep">{f.a}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-base font-bold text-white mb-2">운영자</h2>
            <p>
              <strong className="text-white">뚱피바라</strong>(개발자, 필명)가
              2026년부터 혼자 만들고 운영합니다. 기획·집필·개발·검수를 모두 직접
              합니다. 급한 상황에서 검색하다 광고성 글에 시간을 뺏겨본 경험이
              이 사이트의 출발점입니다 — 그래서 &ldquo;공식 출처, 행동 순서,
              군더더기 없이&rdquo;를 원칙으로 삼습니다. 콘텐츠 오류 제보, 제휴
              문의는{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="text-accent underline"
              >
                {CONTACT_EMAIL}
              </a>{" "}
              또는 <Link href="/contact" className="text-accent underline">문의 페이지</Link>를
              이용해 주세요.
            </p>
            <ul className="list-disc pl-5 mt-3 space-y-1 text-[#a0a0b0]">
              <li>
                개발 기록:{" "}
                <a
                  href="https://github.com/developerjin0216"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent underline"
                >
                  GitHub @developerjin0216
                </a>
              </li>
              <li>
                직접 써본 제품·장소 리뷰:{" "}
                <a
                  href="https://blog.naver.com/ddungpbara"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent underline"
                >
                  네이버 블로그 뚱피바라
                </a>
              </li>
              <li>
                개발 블로그:{" "}
                <a
                  href="https://developerjin.tistory.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent underline"
                >
                  티스토리
                </a>
              </li>
            </ul>
          </section>

          {/* 2026-11: 홈 푸터에 있던 '쉬어가기' 줄을 여기로 옮겼습니다.
              홈이 긴급안내 사이트인 동시에 퀴즈·MBTI·밈 사이트라고 선언하고 있어서,
              주제를 좁힌 2026-10 결정과 어긋났습니다. 페이지는 그대로 열리므로
              쓰던 사람이 찾아갈 길은 여기 남깁니다(원래 의도 유지). */}
          <section className="bg-card rounded-2xl p-5">
            <h2 className="text-base font-bold text-accent mb-2">
              예전에 만든 것들
            </h2>
            <p className="text-sm text-[#a0a0b0] leading-relaxed break-keep mb-2">
              사이트 주제를 &lsquo;급할 때 생활 안내&rsquo;로 좁히면서 퀴즈·MBTI·밈·AI
              프롬프트·영어 슬랭은 2026년 11월에 내렸습니다. 아래 둘은 검색 결과에서만
              빼고 그대로 열립니다. SNS·대화 분석 도구 4종(숨은 기록·카톡 대화·DM·
              맞팔 확인)도 주소를 직접 넣으면 그대로 열리지만, 사이트 소개와
              목록에서는 내렸습니다.
            </p>
            <p className="text-sm text-[#a0a0b0] leading-relaxed">
              {[
                ["/omok", "1:1 온라인 오목"],
                ["/moktak", "사이버 목탁"],
              ].map(([href, label], i) => (
                <span key={href}>
                  {i > 0 && " · "}
                  <Link href={href} className="text-accent hover:underline">
                    {label}
                  </Link>
                </span>
              ))}
            </p>
          </section>
        </div>
      </div>

      <footer className="px-5 py-4 text-center border-t border-[#2a3a5a]">
        <div className="flex justify-center gap-3 mb-2">
          <Link href="/contact" className="text-xs text-[#606070] hover:text-[#a0a0b0]">
            문의
          </Link>
          <span className="text-xs text-[#606070]">|</span>
          <Link href="/privacy" className="text-xs text-[#606070] hover:text-[#a0a0b0]">
            개인정보처리방침
          </Link>
          <span className="text-xs text-[#606070]">|</span>
          <Link href="/terms" className="text-xs text-[#606070] hover:text-[#a0a0b0]">
            이용약관
          </Link>
        </div>
        <p className="text-xs text-[#606070]">© 2026 8282114 — 급할 때 생활 안내</p>
      </footer>
    </div>
  );
}
