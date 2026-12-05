import { Sec } from "@/components/guides/GuideShell";
import { drillFor } from "@/data/helpDrills";

// 급할 때 안내의 "실전 순서" (서버 컴포넌트).
//
// 시간표(Playbook)를 붙인 네 편을 뺀 나머지 글에 씁니다. 시간 축이 잘 맞지 않는
// 주제(전화번호 모음, 준비물 목록)까지 억지로 시간표로 만들면 읽는 사람이
// 어색해지므로, 여기서는 '한 장면 → 순서 → 자주 놓치는 것'으로 풀어 놓습니다.
// 장면은 지어낸 체험담이 아니라 이 글의 절차를 한 사람의 하루에 얹은 것입니다.
export default function Drill({ topic }: { topic: string }) {
  const drill = drillFor(topic);
  if (!drill) return null;

  return (
    <Sec title={drill.title}>
      <p className="break-keep">{drill.scene}</p>

      <ol className="space-y-2.5 mt-1">
        {drill.steps.map((step, i) => (
          <li key={step} className="flex gap-3">
            <span
              aria-hidden="true"
              className="shrink-0 mt-0.5 w-6 h-6 rounded-lg bg-accent/15 text-accent text-xs font-bold flex items-center justify-center tabular-nums"
            >
              {i + 1}
            </span>
            <p className="text-sm text-[#a0a0b0] leading-relaxed break-keep">
              {step}
            </p>
          </li>
        ))}
      </ol>

      <div className="rounded-xl bg-[#12121f]/60 p-3.5">
        <p className="text-xs font-bold text-[#ff8f8f] mb-2">여기서 자주 틀립니다</p>
        <ul className="space-y-1.5">
          {drill.mistakes.map((m) => (
            <li
              key={m}
              className="text-xs text-[#a0a0b0] leading-relaxed break-keep"
            >
              <span aria-hidden="true" className="text-[#ff8f8f]">
                ✕
              </span>{" "}
              {m}
            </li>
          ))}
        </ul>
      </div>
    </Sec>
  );
}
