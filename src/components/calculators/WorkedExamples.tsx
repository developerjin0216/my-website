import { workedExamples } from "@/data/workedExamples";
import { calculators } from "@/data/calculators";

// 계산기 페이지의 "실전 계산 예시" 블록 (서버 컴포넌트).
//
// 계산 결과를 한 번 보여주고 끝내는 대신, 조건이 다른 세 사람을 세워 두고
// 숫자를 따라가게 합니다. 상황 → 입력값 → 계산 단계 → 결론 순서라, 결과를
// 어떻게 읽어야 하는지가 남습니다.
function ExampleCard({
  index,
  tag,
  situation,
  given,
  steps,
  answer,
  point,
}: {
  index: number;
  tag: string;
  situation: string;
  given: { label: string; value: string }[];
  steps: { label: string; value: string }[];
  answer: string;
  point?: string;
}) {
  return (
    <article className="rounded-2xl border border-[#2a3a5a] bg-[#16213e]/60 p-4">
      <div className="flex items-start gap-2.5">
        <span
          aria-hidden="true"
          className="shrink-0 mt-0.5 w-6 h-6 rounded-full bg-accent/15 text-accent text-xs font-bold flex items-center justify-center"
        >
          {index}
        </span>
        <h3 className="text-sm font-bold text-[#e8e8f0] leading-snug break-keep">
          {tag}
        </h3>
      </div>

      <p className="text-sm text-[#a0a0b0] leading-relaxed mt-2.5 break-keep">
        {situation}
      </p>

      <div className="flex flex-wrap gap-1.5 mt-3">
        {given.map((g) => (
          <span
            key={g.label}
            className="inline-flex items-baseline gap-1 rounded-lg bg-[#1e2a45] px-2 py-1 text-[11px] text-[#a0a0b0]"
          >
            <span className="text-[#707080]">{g.label}</span>
            <span className="text-[#e8e8f0] font-semibold">{g.value}</span>
          </span>
        ))}
      </div>

      <dl className="mt-3 rounded-xl bg-[#12121f]/60 px-3 py-2">
        {steps.map((s, i) => (
          <div
            key={s.label}
            className={`flex items-baseline justify-between gap-3 py-1.5 text-[13px] ${
              i > 0 ? "border-t border-[#2a3a5a]/40" : ""
            }`}
          >
            <dt className="text-[#8a90a0] break-keep">{s.label}</dt>
            <dd className="shrink-0 text-right font-semibold text-[#e8e8f0] tabular-nums">
              {s.value}
            </dd>
          </div>
        ))}
      </dl>

      <p className="text-sm font-semibold text-accent leading-relaxed mt-3 break-keep">
        → {answer}
      </p>

      {point && (
        <p className="text-xs text-[#8a90a0] leading-relaxed mt-2 break-keep">
          <span aria-hidden="true">💡</span> {point}
        </p>
      )}
    </article>
  );
}

export default function WorkedExamples({
  id,
  heading,
  lead,
  inline = false,
}: {
  id: string;
  heading?: string;
  lead?: string;
  /** 가이드 본문처럼 이미 좌우 여백이 있는 곳에 넣을 때 — 바깥 px·pb 를 빼고 카드만 그립니다 */
  inline?: boolean;
}) {
  const examples = workedExamples[id];
  if (!examples || examples.length === 0) return null;

  // 제목은 계산기마다 다릅니다(2026-12-15). 예전에는 모든 계산기 페이지가 "같은 계산기,
  // 조건만 바꾼 세 가지"와 두 줄짜리 안내문을 글자까지 같이 쓰고 있었고, 그 두 문장이
  // 색인된 19개 계산기에서 공유 문장 1·2위였습니다(scripts/content-audit.mjs).
  // 안내문은 카드가 이미 말하고 있어(상황 → 입력값 → 계산) 문장을 붙이지 않습니다.
  // 가이드도 이 컴포넌트를 씁니다(id가 "guide:..."). 계산기가 없으면 getCalc 가 아니라
  // find 로 보고 기본 제목을 씁니다 — 가이드는 제목을 직접 넘기기 때문입니다.
  const calc = calculators.find((c) => c.id === id);
  const title = heading ?? (calc ? `${calc.name} — 조건만 바꾼 세 가지` : "조건만 바꾼 세 가지");

  const body = (
    <div className="bg-card rounded-2xl p-5">
      <h2 className={`text-base font-bold text-accent ${lead ? "mb-1" : "mb-4"}`}>
        {title}
      </h2>
      {lead && (
        <p className="text-xs text-[#606070] leading-relaxed mb-4 break-keep">
          {lead}
        </p>
      )}
      <div className="space-y-3">
        {examples.map((ex, i) => (
          <ExampleCard key={ex.tag} index={i + 1} {...ex} />
        ))}
      </div>
    </div>
  );

  if (inline) return body;

  return <section className="px-5 pb-4">{body}</section>;
}
