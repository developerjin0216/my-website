import Link from "next/link";
import HelpShell from "@/components/help/HelpShell";
import Drill from "@/components/help/Drill";
import EditorialImage from "@/components/EditorialImage";
import { Sec, GuideTable } from "@/components/guides/GuideShell";
import { buildHelpMetadata } from "@/data/help";

export const metadata = buildHelpMetadata("locked-out");

export default function LockedOutPage() {
  return (
    <HelpShell id="locked-out">
      <EditorialImage path="/help/locked-out" />
      <Drill topic="locked-out" />
      <Sec title="1분 요약 — 부수기 전에 확인하세요">
        <p>1. <strong className="text-[#e8e8f0]">방문(실내문)이면 공구 없이 열립니다</strong> — 손잡이 바깥쪽의 작은 구멍에 실핀·클립을 수직으로 밀어넣거나, 일자(-) 홈을 동전으로 돌리면 대부분 풀립니다.</p>
        <p>2. <strong className="text-[#e8e8f0]">도어락 건전지 방전이면 9V 건전지</strong> — 편의점·다이소에서 9V 알카라인 건전지를 사서 도어락 바깥쪽 비상전원 단자에 댄 채 비밀번호를 누르면 열립니다.</p>
        <p>3. <strong className="text-[#e8e8f0]">세입자·아파트는 집주인·관리사무소 먼저</strong> — 여분 키가 있는 경우가 많고, 임의로 파손 개문하면 비용 분쟁이 생깁니다.</p>
        <p>4. 열쇠업체는 <strong className="text-[#e8e8f0]">전화로 총액(출장비+개문비+할증)을 먼저 확정</strong>하고 부르세요.</p>
      </Sec>

      <Sec title="⏱ 부르기 전 3분 — 돈이 들지 않는 확인부터">
        <p>
          1. <strong className="text-[#e8e8f0]">다른 출입구</strong> — 베란다·창문·공동현관이
          열려 있는지 봅니다. 문 하나만 보고 업체를 부르면 그 비용이 그대로
          나갑니다.
        </p>
        <p>
          2. <strong className="text-[#e8e8f0]">여분 키</strong> — 가족·이웃에게 맡긴 키,
          관리사무소·경비실 보관 키를 확인합니다. 아파트·오피스텔은 관리사무소가
          업체를 연결해 주는 경우도 있습니다.
        </p>
        <p>
          3. <strong className="text-[#e8e8f0]">도어락이면 비상전원</strong> — 9V 건전지나
          USB-C 보조배터리로 바깥쪽 단자에 전원을 넣습니다(아래 ②). 문이 열리면
          실내부 건전지를 전부 새것으로 교체합니다.
        </p>
        <p>
          4. <strong className="text-[#e8e8f0]">방문 손잡이면 비상해제</strong> — 작은 구멍에
          실핀·클립을 밀어넣거나, 일자 홈을 동전으로 돌립니다(아래 ①). 구멍도 홈도
          없으면 카드로 문틈을 미는 단계까지만 합니다.
        </p>
        <p>
          5. <strong className="text-[#e8e8f0]">위급하면 119</strong> — 안에 아이·환자가 있거나
          가스레인지가 켜져 있으면 위 1~4를 건너뛰고 바로 119입니다.
        </p>
        <p className="text-xs text-[#606070]">
          세입자라면 집주인에게 먼저 연락하세요 — 여분 키가 있거나, 노후 고장이면
          수리비 부담이 갈립니다. 기준은{" "}
          <Link href="/help/rental-repair" className="text-accent underline">
            전월세 집수리 부담
          </Link>
          에 정리해 두었습니다.
        </p>
      </Sec>

      <Sec title="스스로 열 수 있는 두 가지 경우">
        <p>
          <strong className="text-[#e8e8f0]">① 버튼식 방문 손잡이</strong> — 바깥
          손잡이의 작은 구멍이 비상해제 장치입니다. 실핀·클립을 수직으로 깊숙이
          밀어넣으면 &ldquo;딸깍&rdquo; 하며 풀립니다. 일자(-) 홈이 있는
          손잡이는 동전이나 일자드라이버로 돌리면 열립니다. 구멍도 홈도 없으면
          안 쓰는 카드를 문틈의 빗면(래치) 쪽에 밀어넣는 방법이 있지만, 여기까지
          해도 안 되면 무리하지 마세요 — 그다음은 여는 게 아니라 망가뜨리는
          단계라 수리비가 개문비보다 커집니다.
        </p>
        <p>
          <strong className="text-[#e8e8f0]">② 도어락 건전지 방전</strong> — 도어락
          바깥쪽에 비상전원 단자(금속 접점 2개, 보통 하단)가 있습니다. 9V
          알카라인 건전지를 단자에 접촉한 채 비밀번호를 입력하고, 모터가 완전히
          돌 때까지 건전지를 떼지 마세요. 문이 열리면 <strong className="text-[#e8e8f0]">실내부
          건전지를 전부 새것으로 교체</strong>해야 합니다(헌것과 섞으면 다시
          방전됩니다). 일부 신형은 9V 단자 대신 USB-C에 보조배터리를 연결하는
          방식입니다. 방법을 모르면 도어락 브랜드 고객센터(예: 게이트맨
          1544-3232)가 전화로 안내해 줍니다.
        </p>
      </Sec>

      <Sec title="119는 언제 와주나">
        <p>
          <strong className="text-[#e8e8f0]">단순 잠김은 119 출동을 거절할 수
          있습니다</strong>(119구조·구급에 관한 법률 시행령 — 단순 문 개방
          요청은 거절 가능). 반면 <strong className="text-[#e8e8f0]">안에 아이·거동
          못 하는 환자가 있거나 가스레인지가 켜져 있는 위급 상황</strong>이라면
          즉시 출동 대상이니 지체 없이 119에 상황을 그대로 알리세요. 출동을
          받아내려고 거짓말을 하면 과태료 대상입니다(허위신고로 100만원 부과
          사례 보도).
        </p>
      </Sec>

      <Sec title="열쇠업체 부르기 — 바가지 안 쓰는 법">
        <GuideTable
          headers={["체크", "내용"]}
          rows={[
            ["전화 견적", "출장비+개문비+야간·휴일 할증 포함 '총액'으로 확정"],
            ["무손상 여부", "안 부수고 열 수 있는지, 실패 시 교체비는 얼마인지"],
            ["기록", "확정한 금액을 문자로 남기면 분쟁 시 증거"],
            ["신분 확인", "신분증 대조를 요구받을 수 있음 — 오히려 확인 안 하는 업체가 위험 신호"],
            ["분쟁 시", "소비자상담센터 1372 (평일 09~18시)"],
          ]}
        />
        <p>
          비용은 잠금장치 종류(일반 열쇠/보조키/디지털 도어락), 무손상 개문
          가능 여부, 야간·휴일에 따라 크게 달라집니다. 참고로 시세 플랫폼
          숨고의 &ldquo;열쇠/도어락 설치·수리&rdquo; 카테고리 평균은 약
          13만원(4.5만~32만원)인데, 이는 <strong className="text-[#e8e8f0]">교체·설치까지
          포함한 평균</strong>이라 단순 개문은 이보다 낮은 게 보통입니다 —
          그래서 전화 총액 견적이 필수입니다. &ldquo;열어보니 더
          어렵다&rdquo;며 현장에서 올려 부르면 작업 중단을 요청해도 됩니다.
        </p>
        <p className="text-xs text-[#606070]">
          자가 해제 방법은 본인이 거주하거나 관리 권한이 있는 문에만
          사용하세요. 타인의 문에 쓰면 법적 문제가 됩니다.
        </p>
      </Sec>

      <Sec title="🧾 업체가 도착한 뒤">
        <p>
          전화에서 확정한 총액을 현장에서 다시 확인하고, 추가 금액이 생기는 조건(보조키·잠금장치
          교체 등)을 작업 전에 듣습니다. 현장에서 금액을 올리면 작업을 멈추게 하고 확정한
          금액만 지급하세요. 영수증과 문자로 받은 견적을 남겨 두면 나중에 다툴 때 근거가
          됩니다.
        </p>
        <p>
          문을 연 뒤 바로 사진을 찍어 두면 좋습니다. 문틀·잠금장치에 흔적이 남았다는 주장이
          나오거나, 반대로 업체가 손상 없이 열었다는 것을 확인할 때 기준이 됩니다.
        </p>
      </Sec>

      <Sec title="다음에 또 안 당하려면">
        <p>
          여분 키를 믿을 만한 가족·이웃에게 맡기거나, 도어락이면{" "}
          <strong className="text-[#e8e8f0]">건전지 부족 경고음이 들릴 때 바로
          교체</strong>하는 습관이 최선입니다. 스마트폰 앱 연동 도어락은 원격
          개문이 가능한 모델도 있으니 교체 시기에 고려해볼 만합니다.
        </p>
        <p className="text-xs text-[#606070]">
          이사 온 집이라면 비밀번호 변경과 함께 등록된 카드키·지문을 전부
          초기화해야 합니다. 이사 전 확인 순서는{" "}
          <Link href="/help/moving-checklist" className="text-accent underline">
            이사 체크리스트
          </Link>
          에 정리해 두었습니다.
        </p>
      </Sec>
    </HelpShell>
  );
}
