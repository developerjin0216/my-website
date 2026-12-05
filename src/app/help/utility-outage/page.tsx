import Link from "next/link";
import HelpShell from "@/components/help/HelpShell";
import Drill from "@/components/help/Drill";
import { Sec, GuideTable } from "@/components/guides/GuideShell";
import { buildHelpMetadata } from "@/data/help";
import { CALC_URL } from "@/lib/site";

export const metadata = buildHelpMetadata("utility-outage");

export default function UtilityOutagePage() {
  return (
    <HelpShell id="utility-outage">
      <Drill topic="utility-outage" />
      <Sec title="⚡ 정전됐을 때">
        <p>1. <strong className="text-[#e8e8f0]">우리 집만인지 확인</strong> — 현관 밖·옆집 불이 켜져 있으면 우리 집 차단기(두꺼비집) 문제입니다. 내려간 차단기를 올려보고, 계속 떨어지면 특정 가전의 누전이니 하나씩 뽑아 확인하세요.</p>
        <p>2. <strong className="text-[#e8e8f0]">동네 전체 정전이면 한전 123</strong> — 복구 예정 시간을 안내받을 수 있습니다. 아파트는 관리사무소부터 (단지 내 설비 문제인 경우가 많습니다).</p>
        <p>3. 정전이 길어질 때 가장 중요한 것은 냉장고·냉동실 문을 여닫지 않는 것입니다. 음식이 버티는 시간은 아래 자주 묻는 질문에 정리했습니다.</p>
        <p className="text-xs text-[#606070]">
          전기요금이 궁금하다면{" "}
          <a
            href={`${CALC_URL}/calculators/electricity`}
            className="text-accent underline"
          >
            전기요금 계산기
          </a>
          에서 확인할 수 있습니다.
        </p>
      </Sec>

      <Sec title="❄️ 겨울 정전 — 난방과 수도관">
        <p>
          보일러는 전기로 돌아가기 때문에{" "}
          <strong className="text-[#e8e8f0]">정전이 길어지면 난방과 온수가 함께
          끊깁니다.</strong> 복구를 기다리는 동안 실내 온도가 떨어지고, 집을 비운
          사이에 난방이 멈춘 채로 추위가 이어지면 수도관이 얼 수 있습니다. 동파
          예방(계량기함 보온·수도꼭지 조금 틀기)과 이미 얼었을 때의 해동은{" "}
          <Link href="/help/frozen-pipes" className="text-accent underline">
            수도 동파 대처법
          </Link>
          에 정리해 두었습니다.
        </p>
        <p>
          전기가 돌아온 뒤에는 보일러가 다시 켜지는지, 온수가 나오는지 확인합니다.
          난방은 되는데 온수만 안 나오면 보일러 설정과 수압을 먼저 보고(보일러
          항목), 그래도 안 되면 배관 동파를 의심해 제조사 AS에 문의하세요.
        </p>
        <p>
          정전 중에 연소식 난방기구나 가스레인지를 난방 대신 쓰는 일은 피하고,
          부득이하게 쓸 때는 창문을 조금 열어 환기합니다. 아파트·오피스텔은
          관리사무소에도 함께 문의하세요 — 단지 설비 문제인지, 복구가 언제인지
          알려줍니다.
        </p>
      </Sec>

      <Sec title="💧 물이 안 나올 때 (단수)">
        <p>1. <strong className="text-[#e8e8f0]">계획 단수인지 확인</strong> — 지자체 상수도사업소가 문자·공지로 안내합니다. 아파트는 관리사무소 방송·공지 확인.</p>
        <p>2. <strong className="text-[#e8e8f0]">신고는 지역 상수도사업소</strong> — 지역번호+120(지자체 민원콜) 또는 시·군 상수도사업소로 연결됩니다. 서울은 다산콜 02-120.</p>
        <p>3. 녹물이 나오면 마시지 말고 사진을 찍어 상수도사업소에 신고하세요 — 수질 검사를 요청할 수 있습니다.</p>
      </Sec>

      <Sec title="🔥 가스 냄새가 날 때 — 순서 중요!">
        <p><strong className="text-[#ff6b6b]">하지 말 것부터: 전등 스위치·환풍기·라이터 켜지 마세요.</strong> 스파크 하나로 폭발할 수 있습니다.</p>
        <p>1. 가스레인지 밸브와 중간밸브를 잠급니다</p>
        <p>2. 창문을 활짝 열어 환기합니다 (LPG는 바닥에 깔리므로 빗자루로 쓸어내듯 환기)</p>
        <p>3. 집 밖으로 나가서 <strong className="text-[#e8e8f0]">지역 도시가스회사</strong>(고지서·계량기에 번호 표기) 또는 <strong className="text-[#e8e8f0]">한국가스안전공사 1544-4500</strong>에 신고합니다. 급박하면 119.</p>
      </Sec>

      <Sec title="📱 공지를 받는 곳">
        <p>
          복구가 늦어질 때 담당 기관이 상황을 알리는 통로가 따로 있습니다. 신고만
          하고 기다리기보다 이 채널들을 같이 보면 언제 끝나는지 알기 쉽습니다.
        </p>
        <GuideTable
          headers={["상황", "확인할 곳"]}
          rows={[
            ["동네 전체 정전", "한전 123(복구 예정 안내) · 한전:ON 앱의 정전 정보"],
            ["계획 단수·단수 해제", "관할 상수도사업소 문자·홈페이지 공지, 아파트는 관리사무소 방송"],
            ["재난 상황 전반 (호우·대설·한파)", "재난문자, 국민재난안전포털(www.safekorea.go.kr)"],
            ["가스 공급 중단·복구", "도시가스회사 고객센터, 한국가스안전공사 1544-4500"],
          ]}
        />
        <p className="text-xs text-[#606070]">
          문자·공지를 받으려면 휴대폰 배터리가 필요합니다. 정전이 시작되면 휴대폰을
          절전 모드로 바꾸고 보조배터리를 함께 챙겨두세요.
        </p>
      </Sec>

      <Sec title="🚿 보일러·온수 문제">
        <GuideTable
          headers={["증상", "확인할 것"]}
          rows={[
            ["온수만 안 나옴", "보일러 온수 설정, 수압(0.5~2 사이 정상)"],
            ["에러 코드 표시", "제조사 앱·설명서에서 코드 검색 후 AS 접수"],
            ["동파(겨울)", "수도꼭지 온수 쪽 살짝 열고 미지근한 물로 배관 해동 — 뜨거운 물 직접 붓기 금지"],
          ]}
        />
        <p className="text-xs text-[#606070]">
          보일러 AS는 제조사 콜센터로 — 기기 전면 스티커에 번호가 있습니다.
        </p>
      </Sec>
    </HelpShell>
  );
}
