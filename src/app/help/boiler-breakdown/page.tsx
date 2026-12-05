import Link from "next/link";
import HelpShell from "@/components/help/HelpShell";
import Playbook from "@/components/help/Playbook";
import DecisionFlow from "@/components/help/DecisionFlow";
import { Sec, GuideTable } from "@/components/guides/GuideShell";
import { buildHelpMetadata } from "@/data/help";

// 보일러 고장·온수 안 나올 때 — 10~3월 계절 글.
//
// 숫자를 거의 쓰지 않습니다. 제조사 콜센터 번호는 회사마다 다르고 바뀌어서 적지 않고
// "기기 전면 스티커"로 안내합니다(utility-outage 와 같은 방식). 수압 정상 범위(0.5~2)는
// utility-outage 표에 이미 있는 값을 그대로 씁니다. 가스 냄새 대응은 utility-outage 의
// 가스안전공사 안내와 일치시켰습니다. 수리비 부담 기준은 rental-repair 가 담당하므로
// 여기서는 링크만 합니다 — 같은 기준을 두 곳에 쓰면 한쪽만 고쳐지는 날이 옵니다.

export const metadata = buildHelpMetadata("boiler-breakdown");

export default function BoilerBreakdownPage() {
  return (
    <HelpShell id="boiler-breakdown">
      <DecisionFlow
        question="지금 어떤 상태인가요?"
        branches={[
          {
            label: "온수만 안 나옴",
            steps: [
              "리모컨이 <b>온수 모드</b>인지, 온수 온도가 너무 낮게 잡혀 있지 않은지 먼저 봅니다",
              "다른 수도꼭지에서도 온수가 안 나오면 보일러 쪽, <b>한 곳만</b> 안 나오면 그 수도꼭지·배관 쪽 문제입니다",
              "겨울이면 온수 배관이 얼었을 가능성 — 수도꼭지를 온수 쪽으로 살짝 열어 두고 아래 '동파' 항목을 보세요",
              "그래도 안 되면 에러 코드를 사진 찍고 기기 전면 스티커의 제조사 콜센터로",
            ],
          },
          {
            label: "난방도 온수도 안 됨",
            steps: [
              "<b>가스 밸브</b>가 열려 있는지 — 청소하거나 이사하며 잠긴 채 두는 일이 흔합니다",
              "<b>수압 게이지</b>가 바닥에 가 있으면 보충수(급수) 밸브를 열어 정상 범위까지 채웁니다",
              "리모컨이 <b>외출·예약 모드</b>에 걸려 있지 않은지 확인합니다",
              "셋 다 멀쩡한데 안 되면 전원을 껐다가 켜서 한 번 재시동 — 반복되면 AS",
            ],
          },
          {
            label: "전원이 아예 안 켜짐",
            steps: [
              "보일러 <b>전원 플러그</b>가 빠지지 않았는지, 콘센트에 다른 기기를 꽂으면 들어오는지 봅니다",
              "<b>두꺼비집(분전반)</b>에서 보일러 쪽 차단기가 내려가 있으면 올립니다",
              "동네 전체가 정전이면 보일러 문제가 아닙니다 — <b>정전 안내</b>를 보세요",
              "전원은 오는데 기기가 먹통이면 AS. 임의로 뜯지 마세요",
            ],
          },
          {
            label: "가스 냄새·타는 냄새",
            steps: [
              "<b>보일러를 만지지 말고</b> 가스 밸브부터 잠급니다",
              "창문을 열고, <b>전기 스위치·콘센트·라이터를 건드리지 않습니다</b> — 불꽃이 위험합니다",
              "밖으로 나가서 도시가스사 또는 가스안전공사(1544-4500)에 연락, 위급하면 119",
              "냄새가 가실 때까지 보일러를 켜지 않습니다",
            ],
          },
        ]}
      />

      <Sec title="AS 부르기 전 5분 — 셋 중 하나는 집에서 끝납니다">
        <p>
          겨울에 AS 기사는 며칠씩 밀립니다. 그런데 출동해서 보면{" "}
          <strong className="text-[#e8e8f0]">밸브가 잠겨 있거나, 수압이 빠져 있거나, 리모컨이
          외출 모드</strong>인 경우가 적지 않습니다. 전화하기 전에 아래를 한 번만 훑으세요.
        </p>
        <GuideTable
          headers={["볼 곳", "확인할 것"]}
          rows={[
            ["가스 밸브", "보일러로 들어가는 밸브가 배관과 나란히(열림) 있는지. 직각이면 잠긴 것"],
            ["수압 게이지", "0.5~2 사이가 정상 — 바닥이면 보충수 밸브를 열어 채우고, 너무 높으면 조금 빼기"],
            ["전원", "플러그·콘센트·분전반 차단기. 보일러 쪽 차단기만 내려가 있는 경우가 있음"],
            ["리모컨", "외출·예약·온수 전용 모드에 걸려 있지 않은지, 설정 온도가 실내 온도보다 높은지"],
            ["온수 수도꼭지", "한 곳만 안 나오면 보일러가 아니라 그 배관 문제"],
          ]}
        />
        <p className="text-xs text-[#8a90a0]">
          수압 정상 범위는 보일러마다 조금씩 다릅니다. 리모컨이나 기기 앞면에 적힌 값이
          있으면 그쪽이 우선입니다.
        </p>
      </Sec>

      <Playbook topic="boiler-breakdown" />

      <Sec title="에러 코드가 떴을 때">
        <p>
          에러 코드는 <strong className="text-[#e8e8f0]">제조사마다, 같은 회사라도 모델마다
          다릅니다</strong>. 인터넷에서 다른 회사 코드표를 보고 판단하면 엉뚱한 조치를 하게
          됩니다. 순서는 이렇습니다.
        </p>
        <p>
          1. <strong className="text-[#e8e8f0]">코드가 뜬 화면을 사진으로</strong> 찍어 둡니다.
          AS 접수 때 그대로 불러주면 상담이 빨라집니다.
        </p>
        <p>
          2. 전원을 완전히 끄고 잠시 뒤 다시 켜 봅니다. 일시적인 감지 오류는 이걸로 풀리는
          경우가 있습니다. <strong className="text-[#e8e8f0]">두 번 이상 반복되면 재시동으로
          넘기지 마세요</strong> — 원인이 남아 있는 것입니다.
        </p>
        <p>
          3. 제조사 콜센터는 <strong className="text-[#e8e8f0]">기기 전면 스티커</strong>에
          있습니다. 설명서가 없어도 됩니다. 모델명과 코드를 말하면 방문 전에 원인을 좁혀
          줍니다.
        </p>
        <p className="text-xs text-[#8a90a0]">
          스티커가 지워졌으면 리모컨 뒷면이나 보일러 옆면에도 같은 정보가 있습니다. 제조사
          앱이 있는 모델은 앱에서 코드 검색이 됩니다.
        </p>
      </Sec>

      <Sec title="가스 냄새가 나면 — 보일러보다 먼저">
        <p>
          보일러 고장을 살피다 가스 냄새를 맡았다면 고장은 뒷일입니다.{" "}
          <strong className="text-[#e8e8f0]">밸브를 잠그고, 창문을 열고, 전기 스위치·콘센트를
          건드리지 말고</strong> 밖으로 나가세요. 스위치를 켜고 끌 때 생기는 작은 불꽃도
          위험합니다. 연락은 밖에서 합니다.
        </p>
        <p>
          신고처와 번호는{" "}
          <Link href="/help/utility-outage" className="text-accent underline">
            정전·단수·가스 고장 안내
          </Link>
          에 정리돼 있습니다. 가스가 끊긴 것 같을 때(공급 중단)도 같은 페이지입니다.
        </p>
      </Sec>

      <Sec title="일산화탄소 — 겨울 보일러의 진짜 위험">
        <p>
          보일러는 연료를 태우고 배기통으로 가스를 내보냅니다. 배기통이 빠지거나 막히면
          그 가스가 집 안으로 들어옵니다. 일산화탄소는{" "}
          <strong className="text-[#e8e8f0]">냄새가 없어서</strong> 가스 냄새로는 알 수 없습니다.
        </p>
        <p>
          보일러를 켠 뒤 <strong className="text-[#e8e8f0]">두통·메스꺼움·어지럼</strong>이
          여러 사람에게 동시에 오면 즉시 창문을 열고 밖으로 나간 뒤 119에 연락하세요.
          &ldquo;감기인가&rdquo; 하고 누우면 안 됩니다.
        </p>
        <p>
          예방은 둘입니다. 배기통이 벽에 제대로 꽂혀 있고 끝이 막히지 않았는지 겨울 들어 한
          번 보는 것, 그리고 보일러실 근처에 <strong className="text-[#e8e8f0]">일산화탄소
          경보기</strong>를 두는 것. 특히 보일러가 실내(베란다 안쪽·다용도실)에 있는 집은
          꼭 확인하세요.
        </p>
      </Sec>

      <Sec title="수리비는 누가 내나">
        <p>
          세 들어 사는 집이면 고장 원인에 따라 부담이 갈립니다. 노후로 인한 고장·교체는
          집주인, 세입자가 관리를 잘못해 생긴 고장은 세입자 쪽입니다. 기준과 예외는{" "}
          <Link href="/help/rental-repair" className="text-accent underline">
            전세·월세 수리비 부담
          </Link>
          에 정리돼 있습니다 — AS 부르기 전에 집주인에게 먼저 알리는 것이 분쟁을 줄입니다.
        </p>
        <p className="text-xs text-[#8a90a0]">
          집주인에게 알린 날짜와 내용(문자·카톡)을 남겨 두세요. 급해서 세입자가 먼저 고쳤을
          때 비용을 돌려받는 근거가 됩니다.
        </p>
      </Sec>

      <Sec title="동파·장기 외출 — 꺼 두면 더 비쌉니다">
        <p>
          한파에 보일러를 완전히 끄고 집을 비우면 배관이 얼어 터질 수 있고, 그 수리비는 꺼
          둔 쪽이 집니다. 며칠 비울 때는 <strong className="text-[#e8e8f0]">외출 모드</strong>로
          두거나 실내 온도를 낮게라도 유지하세요.
        </p>
        <p>
          이미 온수 배관이 언 것 같으면 뜨거운 물을 직접 붓지 말고 서서히 녹입니다. 계량기와
          수도관 쪽은{" "}
          <Link href="/help/frozen-pipes" className="text-accent underline">
            수도 동파 안내
          </Link>
          를 보세요 — 보일러가 아니라 수도가 언 경우가 더 많습니다.
        </p>
      </Sec>

      <Sec title="절대 하지 마세요">
        <p>❌ <strong className="text-[#e8e8f0]">에러가 뜰 때마다 전원을 껐다 켜기</strong> — 한 번은 괜찮지만, 반복하면 원인을 키운 채 쓰는 셈입니다.</p>
        <p>❌ <strong className="text-[#e8e8f0]">보일러 커버를 열고 직접 손대기</strong> — 가스·전기·물이 한 기기 안에 있습니다. 밸브·수압·리모컨까지가 집에서 할 수 있는 전부입니다.</p>
        <p>❌ <strong className="text-[#e8e8f0]">가스 냄새가 나는데 환기하면서 계속 켜 보기</strong> — 냄새가 나면 끄고 잠그고 나가는 것이 순서입니다.</p>
        <p>❌ <strong className="text-[#e8e8f0]">배기통 근처에 물건 쌓기</strong> — 막히면 배기가 집 안으로 돕니다.</p>
      </Sec>
    </HelpShell>
  );
}
