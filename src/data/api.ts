import type { Toilet } from "../types";
import { SAMPLE_TOILETS } from "./sample-toilets";

// =============================================================
//  공공데이터 전국공중화장실 API + 샘플 데이터 추상화
// =============================================================
//
//  API 정보:
//    - 서비스명: 행정안전부_공중화장실정보 조회서비스
//    - End Point: https://apis.data.go.kr/1741000/public_restroom_info/info
//    - 전국 총 약 53,000건
//    - localCode: 자치단체 코드 (없으면 전체)
// =============================================================

const API_KEY = import.meta.env.VITE_PUBLIC_TOILET_API_KEY;
const USE_API = !!API_KEY && API_KEY !== "여기에_발급받은_키를_붙여넣으세요";

const BASE =
  import.meta.env.DEV
    ? "/api/data-go-kr"
    : `${window.location.origin}/api/data-go-kr`;

export function getDataSource(): "public-api" | "sample" {
  return USE_API ? "public-api" : "sample";
}

// ─── 실제 API 응답 필드 타입 ──────────────────────────────────
interface ApiItem {
  RSTRM_NM?: string;           // 화장실명
  LCTN_ROAD_NM_ADDR?: string;  // 소재지 도로명주소
  LCTN_LOTNO_ADDR?: string;    // 소재지 지번주소
  WGS84_LAT?: string;          // 위도
  WGS84_LOT?: string;          // 경도
  MALE_TOILT_CNT?: string;     // 남자 대변기 수
  FEMALE_TOILT_CNT?: string;   // 여자 대변기 수
  MALE_FRDBL_TOILT_CNT?: string;   // 남자 장애인 대변기 수
  FEMALE_FRDBL_TOILT_CNT?: string; // 여자 장애인 대변기 수
  DIAP_EXCHCON_EN?: string;    // 기저귀교환대 유무 (Y/N)
  DIAP_EXCHCON_PLC?: string;   // 기저귀교환대 위치
  OPN_HR?: string;             // 개방시간 구분 (상시/정시 등)
  OPN_HR_DTL?: string;         // 개방시간 상세
  MNG_INST_NM?: string;        // 관리기관명
  TELNO?: string;              // 전화번호
  INSTL_YM?: string;           // 설치연월
  OPN_ATMY_GRP_CD?: string;    // 자치단체 코드
  SE_NM?: string;              // 화장실 구분 (공중화장실/개방화장실)
}

interface ApiResponse {
  response: {
    header: { resultCode: string; resultMsg: string };
    body: {
      items: { item: ApiItem | ApiItem[] };
      totalCount: number;
      pageNo: number;
      numOfRows: number;
    };
  };
}

function parseItem(item: ApiItem, index: number): Toilet | null {
  const lat = parseFloat(item.WGS84_LAT ?? "");
  const lng = parseFloat(item.WGS84_LOT ?? "");
  if (!lat || !lng || isNaN(lat) || isNaN(lng)) return null;

  const disabledMale = parseInt(item.MALE_FRDBL_TOILT_CNT ?? "0") || 0;
  const disabledFemale = parseInt(item.FEMALE_FRDBL_TOILT_CNT ?? "0") || 0;

  // 개방시간: 상세가 있으면 상세, 없으면 구분값 사용
  const openTime = item.OPN_HR_DTL?.trim()
    ? item.OPN_HR_DTL
    : (item.OPN_HR ?? "");

  return {
    id: `api-${index}`,
    name: item.RSTRM_NM ?? "이름 없음",
    addressRoad: item.LCTN_ROAD_NM_ADDR ?? "",
    addressJibun: item.LCTN_LOTNO_ADDR ?? "",
    lat,
    lng,
    maleToiletCount: parseInt(item.MALE_TOILT_CNT ?? "0") || 0,
    femaleToiletCount: parseInt(item.FEMALE_TOILT_CNT ?? "0") || 0,
    disabledToilet: disabledMale + disabledFemale > 0,
    hasDiaperTable: (item.DIAP_EXCHCON_EN ?? "").toUpperCase() === "Y",
    diaperTableLocation: item.DIAP_EXCHCON_PLC ?? "",
    openTime,
    managedBy: item.MNG_INST_NM ?? "",
    phone: item.TELNO ?? "",
    installedDate: item.INSTL_YM ?? "",
  };
}

// ─── API 호출 ─────────────────────────────────────────────────
async function fetchPage(
  pageNo: number,
  numOfRows: number,
  localCode?: string,
): Promise<{ items: Toilet[]; totalCount: number }> {
  const params = new URLSearchParams({
    serviceKey: API_KEY,
    pageNo: String(pageNo),
    numOfRows: String(numOfRows),
    type: "json",
  });
  if (localCode) params.set("localCode", localCode);

  const url = `${BASE}/1741000/public_restroom_info/info?${params}`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json: ApiResponse = await res.json();
    const body = json.response?.body;
    const totalCount = body?.totalCount ?? 0;

    // item이 단일 객체일 수도, 배열일 수도 있음
    const raw = body?.items?.item;
    const rows: ApiItem[] = Array.isArray(raw) ? raw : raw ? [raw] : [];

    const items = rows
      .map((row, i) => parseItem(row, (pageNo - 1) * numOfRows + i))
      .filter((t): t is Toilet => t !== null);

    return { items, totalCount };
  } catch (e) {
    console.error("[api] 공공데이터 API 호출 실패:", e);
    return { items: [], totalCount: 0 };
  }
}

// ─── 통합 함수들 ──────────────────────────────────────────────

/**
 * GPS 위치 기반으로 현재 시도의 화장실 목록을 가져옴
 * localCode 없이 호출 시 전국 첫 500건
 */
export async function fetchToilets(localCode?: string): Promise<Toilet[]> {
  if (!USE_API) return [...SAMPLE_TOILETS];

  const NUM_OF_ROWS = 100;
  const MAX_PAGES = 5; // 최대 500건

  const all: Toilet[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { items, totalCount } = await fetchPage(page, NUM_OF_ROWS, localCode);
    all.push(...items);
    // 전체 데이터를 다 가져왔으면 중단
    if (all.length >= totalCount || items.length < NUM_OF_ROWS) break;
  }
  return all;
}

/**
 * 텍스트로 화장실 검색
 */
export async function searchToilets(query: string): Promise<Toilet[]> {
  const all = await fetchToilets();
  const q = query.toLowerCase();
  return all.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.addressRoad.toLowerCase().includes(q) ||
      t.addressJibun.toLowerCase().includes(q) ||
      t.managedBy.toLowerCase().includes(q),
  );
}
