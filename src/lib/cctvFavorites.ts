// 실시간 교통상황(CCTV) '내 즐겨찾기 노선' 저장소 (2026-12-22).
//
// 노선 slug 목록만 브라우저 localStorage 에 둡니다 — 서버로 아무것도 보내지 않습니다.
// SSR 과 첫 클라이언트 렌더는 항상 '즐겨찾기 없음'으로 같고, useEffect 뒤에만 읽습니다
// (hydration mismatch 방지). 같은 탭의 다른 컴포넌트와는 CustomEvent, 다른 탭과는
// storage 이벤트로 동기화합니다.

export const CCTV_FAVORITES_KEY = "8282114-cctv-favorites";
export const CCTV_FAVORITES_EVENT = "8282114:cctv-favorites-change";

const MAX = 30;

export function readFavorites(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CCTV_FAVORITES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [
      ...new Set(
        parsed.filter((v): v is string => typeof v === "string" && v.length > 0)
      ),
    ].slice(0, MAX);
  } catch {
    return [];
  }
}

function save(list: string[]) {
  try {
    window.localStorage.setItem(CCTV_FAVORITES_KEY, JSON.stringify(list));
  } catch {
    /* 저장이 막힌 브라우저(시크릿 모드 등)에서는 이번 화면에서만 동작합니다 */
  }
  window.dispatchEvent(new Event(CCTV_FAVORITES_EVENT));
}

/** slug 를 추가하거나(맨 앞) 제거하고, 바뀐 목록 전체를 돌려줍니다 */
export function toggleFavorite(slug: string): string[] {
  const cur = readFavorites();
  const next = cur.includes(slug)
    ? cur.filter((s) => s !== slug)
    : [slug, ...cur].slice(0, MAX);
  save(next);
  return next;
}
