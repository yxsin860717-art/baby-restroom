// =============================================================
//  공공데이터 전국공중화장실 표준 데이터 타입
// =============================================================

export interface Toilet {
  /** 고유 ID (API 응답 순서 기반) */
  id: string;
  /** 화장실명 */
  name: string;
  /** 소재지 도로명주소 */
  addressRoad: string;
  /** 소재지 지번주소 */
  addressJibun: string;
  /** 위도 */
  lat: number;
  /** 경도 */
  lng: number;
  /** 남자 대변기 수 */
  maleToiletCount: number;
  /** 여자 대변기 수 */
  femaleToiletCount: number;
  /** 장애인 화장실 유무 */
  disabledToilet: boolean;
  /** 기저귀교환대 유무 */
  hasDiaperTable: boolean;
  /** 기저귀교환대 위치 (남자화장실/여자화장실/공용공간 등) */
  diaperTableLocation: string;
  /** 개방시간 상세 */
  openTime: string;
  /** 관리기관명 */
  managedBy: string;
  /** 전화번호 */
  phone: string;
  /** 설치연월 */
  installedDate: string;
  /** GPS 기준 현재 위치에서의 거리 (km) — 클라이언트에서 계산 */
  distance?: number;
}

/** 필터 옵션 */
export type FilterType =
  | "diaper"       // 기저귀교환대
  | "disabled"     // 장애인 화장실
  | "open24h"      // 24시간 개방
  | "nearby500m";  // 500m 이내

export type ActiveFilters = Set<FilterType>;
