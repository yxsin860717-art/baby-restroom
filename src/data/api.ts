import type { Toilet } from "../types";
import { SAMPLE_TOILETS } from "./sample-toilets";

// =============================================================
//  공공데이터 전국공중화장실 API + 샘플 데이터 추상화
// =============================================================
//
//  API 키(VITE_PUBLIC_TOILET_API_KEY)가 있으면 공공데이터 API 호출,
//  없으면 서울 지역 샘플 20건을 사용합니다.
//
//  API 정보:
//    - 공공데이터포털: https://www.data.go.kr
//    - 서비스명: 전국 공중화장실 표준데이터
//    - 엔드포인트: /B553077/api/open/sdsc2/storeListInRadius (예시)
//    ※ 실제 엔드포인트는 공공데이터포털에서 활용 신청 후 확인
// =============================================================

const API_KEY = import.meta.env.VITE_PUBLIC_TOILET_API_KEY;
const USE_API = !!API_KEY && API_KEY !== "여기에_발급받은_키를_붙여넣으세요";

// 개발: Vite 프록시, 배포: Cloudflare Worker 프록시
const BASE =
  import.meta.env.DEV
    ? "/api/data-go-kr"
    : `${window.location.origin}/api/data-go-kr`;

export function getDataSource(): "public-api" | "sample" {
  return USE_API ? "public-api" : "sample";
}

// ─── 전국공중화장실 표준 데이터 API 호출 ────────────────────────

interface ApiRow {
  // 주요 필드 (공공데이터포털 전국공중화장실 표준데이터 기준)
  화장실명?: string;
  소재지도로명주소?: string;
  소재지지번주소?: string;
  위도?: string;
  경도?: string;
  남성용_대변기수?: string;
  여성용_대변기수?: string;
  장애인용남녀공용화장실대변기수?: string;
  기저귀교환대유무?: string;
  기저귀교환대장소?: string;
  개방시간상세?: string;
  관리기관명?: string;
  전화번호?: string;
  설치연월?: string;
}

function parseRow(row: ApiRow, index: number): Toilet | null {
  const lat = parseFloat(row.위도 ?? "");
  const lng = parseFloat(row.경도 ?? "");
  if (!lat || !lng) return null; // 좌표 없으면 사용 불가

  return {
    id: `api-${index}`,
    name: row.화장실명 ?? "이름 없음",
    addressRoad: row.소재지도로명주소 ?? "",
    addressJibun: row.소재지지번주소 ?? "",
    lat,
    lng,
    maleToiletCount: parseInt(row.남성용_대변기수 ?? "0") || 0,
    femaleToiletCount: parseInt(row.여성용_대변기수 ?? "0") || 0,
    disabledToilet: parseInt(row.장애인용남녀공용화장실대변기수 ?? "0") > 0,
    hasDiaperTable: (row.기저귀교환대유무 ?? "").toUpperCase() === "Y",
    diaperTableLocation: row.기저귀교환대장소 ?? "",
    openTime: row.개방시간상세 ?? "",
    managedBy: row.관리기관명 ?? "",
    phone: row.전화번호 ?? "",
    installedDate: row.설치연월 ?? "",
  };
}

/**
 * 공공데이터 API로 특정 시도의 화장실 데이터를 가져옴
 * @param sido 시도명 (예: "서울특별시")
 * @param pageNo 페이지 번호
 * @param numOfRows 한 페이지당 건수
 */
async function fetchFromApi(
  sido: string,
  pageNo = 1,
  numOfRows = 100,
): Promise<Toilet[]> {
  const params = new URLSearchParams({
    serviceKey: API_KEY,
    pageNo: String(pageNo),
    numOfRows: String(numOfRows),
    type: "json",
    ...(sido ? { 소재지도로명주소: sido } : {}),
  });

  // ※ 아래 엔드포인트는 예시입니다.
  //   공공데이터포털에서 "전국공중화장실표준데이터" 활용 신청 후
  //   실제 엔드포인트 URL을 확인하여 교체하세요.
  const url = `${BASE}/B553077/api/open/sdsc2/storeListInRadius?${params}`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`API ${res.status}`);
    const json = await res.json();

    // API 응답 구조에 맞게 파싱 (응답 구조는 API마다 다를 수 있음)
    const items: ApiRow[] =
      json?.response?.body?.items ?? json?.data ?? json?.items ?? [];

    return items
      .map((row, i) => parseRow(row, pageNo * numOfRows + i))
      .filter((t): t is Toilet => t !== null);
  } catch (e) {
    console.error("[api] 공공데이터 API 호출 실패:", e);
    return [];
  }
}

// ─── 통합 함수들 ──────────────────────────────────────────────

/**
 * 화장실 목록 가져오기
 * @param sido 시도명 필터 (예: "서울", "경기")
 */
export async function fetchToilets(sido?: string): Promise<Toilet[]> {
  if (!USE_API) {
    // 샘플 데이터에서 시도로 필터
    if (sido) {
      return SAMPLE_TOILETS.filter(
        (t) =>
          t.addressRoad.includes(sido) || t.addressJibun.includes(sido),
      );
    }
    return [...SAMPLE_TOILETS];
  }

  // API: 최대 3페이지까지 호출 (300건)
  const all: Toilet[] = [];
  for (let page = 1; page <= 3; page++) {
    const chunk = await fetchFromApi(sido ?? "", page, 100);
    all.push(...chunk);
    if (chunk.length < 100) break; // 마지막 페이지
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
