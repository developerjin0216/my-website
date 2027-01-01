import Link from "next/link";
import AdBanner from "@/components/AdBanner";
import CoupangGoldbox from "@/components/CoupangGoldbox";
import SiteNav from "@/components/SiteNav";
import EditorialImage from "@/components/EditorialImage";
import { calculators, calcGroups, CALC_COUNT } from "@/data/calculators";
import { guides } from "@/data/guides";
import { RATE_BASED } from "@/lib/trust";
import { CALC_URL, SPLIT, CALC_SITE_NAME, BRAND } from "@/lib/site";

// 서버 컴포넌트 — 계산기 허브. 크롤러가 읽을 수 있는 정적 콘텐츠 포함
// 도메인 분리 시 계산기 도메인의 홈 역할을 겸합니다 (proxy가 / 를 여기로 rewrite)

// 2026-12-21 — 허브 본문 보강. 카드 목록과 짧은 소개만으로는 본문이 2,500자 안팎이라
// 애드센스 심사의 "가치가 별로 없는 콘텐츠" 기준에 걸릴 여지가 있었습니다. 계산기 허브에서
// 자주 나오는 질문을 고유한 문장으로 적고 FAQPage 구조화 데이터로 함께 냅니다.
const CALC_FAQ: { q: string; a: string }[] = [
  {
    q: "계산 결과는 실제 금액과 얼마나 다른가요?",
    a: "계산기는 법령·고시 요율과 공공기관 공개 자료를 기준으로 합니다. 다만 개인의 가입 조건·회사 규정·지자체 조례에 따라 달라질 수 있어, 결과 카드 아래에 계산 근거와 기준일을 함께 적었습니다. 실제 납부나 신청 전에는 공식 기관 안내를 한 번 더 확인하세요.",
  },
  {
    q: "입력한 정보는 어디에 저장되나요?",
    a: "저장하지 않습니다. 계산은 지금 쓰는 브라우저 안에서만 처리되고, 입력한 값이 서버로 전송되지 않습니다. 페이지를 닫으면 입력값도 그대로 남지 않습니다.",
  },
  {
    q: "요율이 바뀌면 계산기는 언제 바뀌나요?",
    a: "금액이 법령·고시로 정해지는 계산기는 '고시 요율을 쓰는 계산기' 목록에 마지막 대조일을 적어 두었습니다. 요율이 개정되면 계산식과 설명글을 같은 자료를 보고 함께 고치기 때문에, 기준일이 오래된 계산기는 결과를 참고용으로만 보세요.",
  },
  {
    q: "어떤 계산기부터 쓰면 좋나요?",
    a: "급여명세서가 궁금하면 연봉 실수령액, 퇴사를 앞두면 퇴직금과 연차, 전월세 계약 전이면 전세보증금·복비·전월세 전환율 계산기부터 보세요. 각 계산기가 다루는 제도는 짝이 되는 생활 가이드에서 더 자세히 설명합니다.",
  },
];

export default function CalculatorsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      // 분리 시 계산기 도메인의 사이트 이름 신호
      ...(SPLIT
        ? [
            {
              "@type": "WebSite",
              name: CALC_SITE_NAME,
              url: CALC_URL,
              inLanguage: "ko",
            },
          ]
        : []),
      {
        "@type": "CollectionPage",
        name: "생활 계산기 모음",
        description: `연봉 실수령액, 퇴직금, 연차, 대출 이자, 전기요금, 환율, BMI 등 무료 생활 계산기 ${CALC_COUNT}종`,
        url: `${CALC_URL}/calculators`,
        inLanguage: "ko",
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: calculators.length,
          itemListElement: calculators.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.name,
            url: `${CALC_URL}/calculators/${c.id}`,
          })),
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: CALC_FAQ.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="flex flex-col min-h-screen page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <SiteNav />

      <header className="bg-header px-5 py-6">
        {/* 분리 시절에는 이 자리에 "퀴즈 →" 링크가 있었습니다. 퀴즈는 2026-11-17 삭제(410)되어
            갈 곳이 없으므로, 어느 모드에서든 홈으로 돌아갑니다. */}
        <nav aria-label="현재 위치" className="text-xs text-[#707080]">
          <Link href="/" className="hover:text-accent">
            {BRAND} 홈
          </Link>
          <span aria-hidden="true" className="mx-1.5">
            ›
          </span>
          <span className="text-[#a0a0b0]">생활 계산기</span>
        </nav>
        <h1 className="text-3xl font-bold text-accent mt-2">생활 계산기 모음</h1>
        <p className="text-sm text-[#a0a0b0] mt-1">
          2027년 수당·세금부터 월급·퇴직금·대출·전기요금까지 {CALC_COUNT}종 — 회원가입 없이 바로 계산합니다
        </p>
        <EditorialImage path="/calculators" className="mt-4 text-left" />
      </header>

      <div className="px-5 pt-4 pb-2">
        <AdBanner format="horizontal" />
        <CoupangGoldbox className="mt-3" placement="calculators" />
      </div>

      {/* 상황에서 계산기로 들어가는 길잡이 — 2026-12-28 보강. 목록은 '무엇이
          있나'를 보는 사람에게, 이 표는 '내 상황에 무엇을 써야 하나'를 묻는
          사람에게 답합니다. 계산기별 카드 설명과 다른 문장으로 씁니다. */}
      <section className="px-5 pb-4">
        <div className="bg-card rounded-2xl p-5">
          <h2 className="text-base font-bold text-accent mb-3">
            지금 내 상황에는 이 계산기부터
          </h2>
          <ul className="space-y-2.5 text-sm text-[#a0a0b0] leading-relaxed break-keep">
            <li>• <strong className="text-[#e8e8f0]">야간·교대 근무 수당이 궁금하다</strong> →{" "}
              <Link href="/calculators/night-shift-pay" className="text-accent underline underline-offset-2">2027 야간·연장·휴일수당 계산기</Link>에 시급과 근무시간을 넣으면 1.5배·2.0배 가산과 주휴수당, 4대보험 공제 후 예상 실수령액까지 나옵니다.
            </li>
            <li>• <strong className="text-[#e8e8f0]">이직·연봉협상 앞두고 있다</strong> →{" "}
              <Link href="/calculators/salary" className="text-accent underline underline-offset-2">연봉 실수령액</Link>으로 세후 월급을 먼저 확인한 뒤 <Link href="/calculators/severance" className="text-accent underline underline-offset-2">퇴직금</Link>까지 비교하세요.
            </li>
            <li>• <strong className="text-[#e8e8f0]">전월세 계약을 앞두고 있다</strong> →{" "}
              <Link href="/calculators/jeonse-fee" className="text-accent underline underline-offset-2">전세·월세 복비</Link>와 <Link href="/calculators/rent-conversion" className="text-accent underline underline-offset-2">전월세 전환율</Link>을 나란히 놓고 보면 월세로 돌릴 때 적정한지 가늠할 수 있습니다.
            </li>
            <li>• <strong className="text-[#e8e8f0]">카드값과 연말정산이 궁금하다</strong> →{" "}
              <Link href="/calculators/card-deduction" className="text-accent underline underline-offset-2">카드 소득공제</Link>로 총급여 25% 문턱을 넘겼는지부터 확인하세요.
            </li>
            <li>• <strong className="text-[#e8e8f0]">여름·겨울 전기요금 고지서를 받았다</strong> →{" "}
              <Link href="/calculators/electricity" className="text-accent underline underline-offset-2">전기요금</Link>에 사용량을 넣으면 누진 구간이 어디서 뛰는지 보입니다.
            </li>
            <li>• <strong className="text-[#e8e8f0]">받을 수 있는 돈이 있는지 궁금하다</strong> →{" "}
              <Link href="/calculators/benefit-finder" className="text-accent underline underline-offset-2">10초 정부지원금·절세 파인더</Link>에서 5번 클릭으로 내 해당 항목만 추리세요.
            </li>
          </ul>
        </div>
      </section>

      {/* 계산기 그리드 — 서버 렌더링. 묶음마다 개수를 붙여 목록이 얼마나
          남았는지 보이게 정리했습니다(링크만 늘어놓으면 끝이 안 보입니다). */}
      <div className="px-5 pb-4 flex-1">
        {calcGroups.map((group) => {
          const items = calculators.filter((c) => c.group === group);
          return (
            <section key={group} className="mb-7">
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="text-lg font-bold">{group}</h2>
                <span className="text-[11px] text-[#606070]">{items.length}종</span>
              </div>
              <div className="card-grid">
                {items.map((calc) => (
                  <Link
                    key={calc.id}
                    href={`/calculators/${calc.id}`}
                    className="flex gap-3 bg-card rounded-2xl p-4 transition-transform active:scale-[0.97] hover:brightness-110"
                  >
                    <div
                      className="w-11 h-11 shrink-0 rounded-xl flex items-center justify-center text-xl"
                      style={{ backgroundColor: calc.color + "20" }}
                    >
                      {calc.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm">{calc.name}</p>
                      <p className="text-xs text-[#a0a0b0] mt-1 leading-relaxed">
                        {calc.card}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}

        {/* 요율 기준일 — 이 허브에서 "내 숫자가 최신인가"에 답하는 표.
            계산기 페이지마다 따로 보여주던 기준일을 한자리에 모았습니다.
            금액이 법령·고시로 정해지는 계산기만 올라옵니다(환율·BMI 등 제외). */}
        <section className="mb-6">
          <h2 className="text-lg font-bold mb-3">고시 요율을 쓰는 계산기</h2>
          <p className="text-xs text-[#a0a0b0] leading-relaxed mb-3 break-keep">
            아래 계산기는 결과가 공식 요율·금액에 따라 달라지므로, 페이지마다
            마지막으로 공식 자료와 대조한 날짜를 적어 둡니다. 요율이 개정되면
            계산식과 설명글을 같은 자료를 보고 함께 고칩니다.
          </p>
          <ul className="bg-card rounded-2xl divide-y divide-[#2a3a5a]">
            {Object.entries(RATE_BASED).map(([id, asOf]) => {
              const c = calculators.find((x) => x.id === id);
              if (!c) return null;
              return (
                <li key={id}>
                  <Link
                    href={`/calculators/${id}`}
                    className="flex items-baseline justify-between gap-3 px-4 py-2.5 hover:bg-[#16213e] transition-colors"
                  >
                    <span className="text-sm text-[#c0c8d8]">
                      <span aria-hidden="true">{c.icon}</span> {c.name}
                    </span>
                    <time dateTime={asOf} className="text-[11px] text-[#707080] shrink-0">
                      {asOf}
                    </time>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* 생활 가이드 — 정보성 콘텐츠 */}
        <section className="mb-6">
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-lg font-bold">생활 가이드</h2>
            <Link href="/guides" className="text-xs text-[#a0a0b0] hover:text-accent">
              가이드 전체 →
            </Link>
          </div>
          <div className="card-grid">
            {guides.map((g) => (
              <Link
                key={g.id}
                href={`/guides/${g.id}`}
                className="block bg-card rounded-2xl p-4 transition-transform active:scale-[0.98] hover:brightness-110"
              >
                <p className="font-semibold text-sm">
                  <span aria-hidden="true">{g.icon}</span> {g.title}
                </p>
                <p className="text-xs text-[#a0a0b0] mt-1 leading-relaxed">
                  {g.description}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* SEO 콘텐츠 — 크롤러용 정적 텍스트 */}
      <section className="px-5 pb-6">
        <div className="bg-card rounded-2xl p-5">
          <h2 className="text-base font-bold mb-3 text-accent">
            생활 계산기 모음이란?
          </h2>
          <p className="text-sm text-[#a0a0b0] leading-relaxed mb-4">
            연봉 실수령액, 퇴직금, 연차, 대출 이자, 청년 버팀목 전세대출, 부동산
            복비, 전기요금, 에어컨 전기료, 환율, BMI, 칼로리까지 — 일상에서 자주
            찾는 계산기 {CALC_COUNT}종을 한 곳에 모았습니다. 회원가입 없이 무료로 이용할 수
            있으며, 모든 계산은 브라우저에서 즉시 처리되어 입력한 정보가 서버로
            전송되지 않습니다.
          </p>
          <h3 className="text-sm font-bold mb-2">이런 분들께 유용해요</h3>
          <ul className="text-xs text-[#a0a0b0] leading-relaxed space-y-1.5">
            <li>• 이직·연봉협상 전 세후 월급이 궁금한 직장인</li>
            <li>• 퇴사를 앞두고 퇴직금과 남은 연차를 확인하고 싶은 분</li>
            <li>• 전세 계약 전 대출 이자와 복비를 미리 계산하려는 분</li>
            <li>• 여름철 에어컨 전기료가 걱정되는 분</li>
            <li>• 다이어트 목표 칼로리를 세우고 싶은 분</li>
          </ul>
        </div>
      </section>

      <section className="px-5 pb-6" aria-labelledby="calc-faq">
        <div className="bg-card rounded-2xl p-5">
          <h2 id="calc-faq" className="text-base font-bold mb-3 text-accent">
            계산기 사용 전에 자주 묻는 질문
          </h2>
          <div className="space-y-4">
            {CALC_FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="text-sm font-semibold text-[#e8e8f0] mb-1 break-keep">
                  Q. {f.q}
                </h3>
                <p className="text-xs text-[#a0a0b0] leading-relaxed break-keep">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="px-5 pb-6">
        <AdBanner format="horizontal" />
      </div>

      <footer className="px-5 py-4 text-center border-t border-[#2a3a5a]">
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 mb-2">
          <Link
            href="/help"
            className="text-xs text-[#606070] hover:text-[#a0a0b0]"
          >
            급할 때 대처법
          </Link>
          <span className="text-xs text-[#606070]">|</span>
          <Link
            href="/about"
            className="text-xs text-[#606070] hover:text-[#a0a0b0]"
          >
            소개
          </Link>
          <span className="text-xs text-[#606070]">|</span>
          <Link
            href="/contact"
            className="text-xs text-[#606070] hover:text-[#a0a0b0]"
          >
            문의
          </Link>
          <span className="text-xs text-[#606070]">|</span>
          <Link
            href="/privacy"
            className="text-xs text-[#606070] hover:text-[#a0a0b0]"
          >
            개인정보처리방침
          </Link>
          <span className="text-xs text-[#606070]">|</span>
          <Link
            href="/terms"
            className="text-xs text-[#606070] hover:text-[#a0a0b0]"
          >
            이용약관
          </Link>
        </div>
        <p className="text-xs text-[#606070]">
          계산 결과는 참고용이며 실제 금액과 다를 수 있습니다.
        </p>
      </footer>
    </div>
  );
}
