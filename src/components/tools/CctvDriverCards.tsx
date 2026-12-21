import Link from "next/link";

// 실시간 교통상황(CCTV)을 본 직후 운전자에게 바로 이어지는 상황별 액션 카드 (2026-12-22).
//
// 연결하는 경로는 모두 실제로 열리는 8282114 정상 페이지입니다(빌드 시 확인):
//   /help/car-accident · /help/emergency-numbers · /help/car-wont-start
//   /calculators/car-tax  (+ 한 줄 링크 /help/natural-disaster)
// 없는 경로를 새로 만들지 않습니다.
//
// 노선 이름을 문장에 넣어 노선 페이지 20개가 글자까지 같은 문장을 복제하지 않게 합니다.
// (data/help.ts·data/calculators.ts 를 import 하지 않는 이유: CCTV 허브는 클라이언트
//  컴포넌트라 이 카드가 허브에서도 쓰이면 100KB 넘는 데이터가 브라우저 번들에 들어갑니다.)

interface DriverCard {
  href: string;
  icon: string;
  label: string;
  title: string;
  note: string;
}

function cardsFor(roadName?: string): DriverCard[] {
  const where = roadName ? `${roadName}에서 ` : "";
  const back = roadName ? `${roadName}를 다녀온 ` : "";
  return [
    {
      href: "/help/car-accident",
      icon: "🚨",
      label: `${where}사고가 났다면`,
      title: "교통사고 났을 때 대처법",
      note: `${where}갓길로 옮기고 사진을 남기는 순서부터 대인접수·사설 렉카 거절 요령까지 1분 체크리스트로 정리했습니다.`,
    },
    {
      href: "/help/emergency-numbers",
      icon: "📞",
      label: `${where}갓길에서 차가 멈췄다면`,
      title: "무료 견인 1588-2504 · 긴급 전화번호",
      note: `${where}차를 움직일 수 없으면 한국도로공사 1588-2504로 안전지대까지 무료 견인을 요청하고, 112·119 등 상황별 번호를 한 페이지에서 확인하세요.`,
    },
    {
      href: "/help/car-wont-start",
      icon: "🔋",
      label: `${where}한파에 시동이 안 걸리거나 눈길에 갇혔다면`,
      title: "겨울 차 시동 안 걸릴 때 해결법",
      note: `${where}배터리 방전인지 소리로 구분하는 법, 보험사 긴급출동 부르는 법, 옆 차로 점프할 때 순서를 정리했습니다.`,
    },
    {
      href: "/calculators/car-tax",
      icon: "🚙",
      label: "돌아온 뒤 자동차세 낼 때가 되면",
      title: "자동차세 계산기",
      note: `${back}차의 배기량·차령만 넣으면 지방교육세 포함 연간 세액과 1·3·6·9월 연납 할인액이 바로 나옵니다.`,
    },
  ];
}

export default function CctvDriverCards({ roadName }: { roadName?: string }) {
  const items = cardsFor(roadName);
  return (
    <section className="bg-card rounded-2xl p-5">
      <h2 className="text-base font-bold text-accent mb-1 break-keep">
        {roadName
          ? `${roadName} 교통상황을 봤다면 — 이런 상황은 이렇게`
          : "교통상황을 봤다면 — 이런 상황은 이렇게"}
      </h2>
      <p className="text-xs text-[#a0a0b0] leading-relaxed mb-3 break-keep">
        {roadName ? `${roadName} 영상을 보고` : "영상을 보고"} 나서 실제로 부딪히는
        일들입니다. 상황을 누르면 순서와 번호가 나옵니다.
      </p>
      <div className="space-y-2">
        {items.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            className="flex items-start justify-between gap-3 rounded-xl px-4 py-3 bg-[#16213e] border border-[#2a3a5a] hover:border-accent transition-colors"
          >
            <span className="min-w-0">
              <span className="block text-[11px] text-[#8a90a0] break-keep">
                {it.label}
              </span>
              <span className="block text-sm font-semibold text-[#e8e8f0] mt-0.5 break-keep">
                <span aria-hidden="true">{it.icon}</span> {it.title}
              </span>
              <span className="block text-xs text-[#a0a0b0] mt-1 leading-relaxed break-keep">
                {it.note}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="shrink-0 text-accent text-sm mt-1"
            >
              →
            </span>
          </Link>
        ))}
      </div>
      <p className="text-xs text-[#8a90a0] leading-relaxed mt-3 break-keep">
        ·{" "}
        {roadName
          ? `${roadName} 구간에서 폭설·호우로 길이 통제되면 `
          : "폭설·호우로 길이 통제되면 "}
        <Link
          href="/help/natural-disaster"
          className="text-accent underline"
        >
          대설·호우 행동요령
        </Link>
        에서 우회로와 대피 순서를 먼저 봅니다.
      </p>
    </section>
  );
}
