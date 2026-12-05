import { Sec } from "@/components/guides/GuideShell";
import { playbookFor } from "@/data/helpPlaybooks";

// 급할 때 안내의 "그날의 시간표" (서버 컴포넌트).
//
// 같은 순서를 표로 정리하면 읽지 않습니다. 급한 사람은 '지금 몇 시에 뭘 하나'로
// 기억하기 때문에, 한 사람의 하루에 절차를 얹어 시간 축으로 늘어놓습니다.
// Sec 안에 넣어 두면 셸이 목차(Sec 제목)에 자동으로 잡아 줍니다.
export default function Playbook({ topic }: { topic: string }) {
  const playbook = playbookFor(topic);
  if (!playbook) return null;

  return (
    <Sec title={playbook.title}>
      <p className="break-keep">{playbook.intro}</p>

      <ol className="relative ml-1.5 mt-1 border-l border-[#2a3a5a] pl-4 space-y-5">
        {playbook.scenes.map((scene) => (
          <li key={`${scene.time}-${scene.title}`} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-accent ring-4 ring-card"
            />
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-[11px] font-bold text-accent tabular-nums">
                {scene.time}
              </span>
              <h3 className="text-sm font-bold text-[#e8e8f0] break-keep">
                {scene.title}
              </h3>
            </div>
            <p className="text-sm text-[#a0a0b0] leading-relaxed mt-1 break-keep">
              {scene.body}
            </p>
          </li>
        ))}
      </ol>

      <div className="rounded-xl bg-[#12121f]/60 p-3.5 mt-1">
        <p className="text-xs font-bold text-[#ff8f8f] mb-2">
          이 순간에 가장 많이 하는 실수
        </p>
        <ul className="space-y-1.5">
          {playbook.traps.map((trap) => (
            <li
              key={trap}
              className="text-xs text-[#a0a0b0] leading-relaxed break-keep"
            >
              <span aria-hidden="true" className="text-[#ff8f8f]">
                ✕
              </span>{" "}
              {trap}
            </li>
          ))}
        </ul>
      </div>
    </Sec>
  );
}
