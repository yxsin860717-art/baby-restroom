import { useCallback, useEffect, useState } from "react";
import type { Toilet, ActiveFilters } from "./types";
import { fetchToilets, searchToilets, getDataSource } from "./data/api";
import { haversine } from "./utils/distance";
import { applyFilters } from "./utils/filters";
import { useGeolocation } from "./hooks/useGeolocation";
import { useDarkMode } from "./hooks/useDarkMode";
import { useFullScreenAd } from "./hooks/useFullScreenAd";
import { KakaoMap } from "./components/KakaoMap";
import { FilterChips } from "./components/FilterChips";
import { SearchBar } from "./components/SearchBar";
import { BannerAd } from "./components/BannerAd";
import { ToiletList } from "./components/ToiletList";
import { ToiletDetail } from "./components/ToiletDetail";

type ViewMode = "map" | "list";

function DataSourceBadge() {
  const source = getDataSource();
  if (source === "public-api") {
    return (
      <div className="data-source api">
        <span className="dot" />
        공공데이터 API 연결됨
      </div>
    );
  }
  return (
    <div className="data-source sample">
      <span className="dot" />
      샘플 데이터 사용 중 (20곳) — .env에 API 키를 설정하면 전국 데이터 사용 가능
    </div>
  );
}

export default function App() {
  const { isDark, toggle: toggleDark } = useDarkMode();
  const { position, loading: geoLoading, error: geoError, refresh: refreshGeo } = useGeolocation();
  const { showAd } = useFullScreenAd();

  const [toilets, setToilets] = useState<Toilet[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>("map");
  const [selected, setSelected] = useState<Toilet | null>(null);
  const [filters, setFilters] = useState<ActiveFilters>(new Set());
  const [searchQuery, setSearchQuery] = useState("");

  // 화장실 데이터 로드 + 거리 계산
  const loadToilets = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchToilets();
      // 현재 위치 기준 거리 계산 후 가까운 순 정렬
      const withDistance = data
        .map((t) => ({
          ...t,
          distance: haversine(position.lat, position.lng, t.lat, t.lng),
        }))
        .sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
      setToilets(withDistance);
    } catch (e) {
      console.error("데이터 로드 실패:", e);
    } finally {
      setLoading(false);
    }
  }, [position.lat, position.lng]);

  useEffect(() => {
    if (!geoLoading) {
      loadToilets();
    }
  }, [geoLoading, loadToilets]);

  // 검색 핸들러
  async function handleSearch(query: string) {
    setSearchQuery(query);
    setSelected(null);
    if (!query.trim()) {
      loadToilets();
      return;
    }
    setLoading(true);
    try {
      const results = await searchToilets(query);
      const withDistance = results
        .map((t) => ({
          ...t,
          distance: haversine(position.lat, position.lng, t.lat, t.lng),
        }))
        .sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
      setToilets(withDistance);
    } finally {
      setLoading(false);
    }
  }

  // 선택 핸들러
  const handleSelect = useCallback((toilet: Toilet) => {
    setSelected(toilet);
  }, []);

  // 필터 적용
  const filteredToilets = applyFilters(toilets, filters);

  // 기저귀교환대 있는 화장실 수
  const diaperCount = toilets.filter((t) => t.hasDiaperTable).length;

  return (
    <div className="app">
      {/* ── 헤더 ──────────────────────────── */}
      <header className="app-header">
        <div className="header-row">
          <h1>👶 아기화장실찾기</h1>
          <button
            className="dark-toggle"
            onClick={toggleDark}
            aria-label="다크모드 전환"
          >
            {isDark ? "☀️" : "🌙"}
          </button>
        </div>
        <p className="tagline">
          기저귀 갈 곳이 필요할 때, 가장 가까운 화장실을 찾아드려요.
        </p>
      </header>

      {/* ── 위치 상태 ────────────────────── */}
      {geoError && (
        <div className="geo-error card">
          <span>📍 {geoError}</span>
          <button className="refresh-btn" onClick={refreshGeo}>
            위치 다시 찾기
          </button>
        </div>
      )}

      {/* ── 검색바 ───────────────────────── */}
      <SearchBar onSearch={handleSearch} />

      {/* ── 필터 칩 ──────────────────────── */}
      <FilterChips active={filters} onChange={setFilters} />

      {/* ── 통계 바 ──────────────────────── */}
      <div className="stats-bar">
        <span>
          검색 결과 <strong>{filteredToilets.length}</strong>곳
          {diaperCount > 0 && (
            <span className="diaper-stat">
              (기저귀교환대 <strong>{diaperCount}</strong>)
            </span>
          )}
        </span>
        <div className="view-toggle">
          <button
            className={viewMode === "map" ? "active" : ""}
            onClick={() => setViewMode("map")}
          >
            🗺️ 지도
          </button>
          <button
            className={viewMode === "list" ? "active" : ""}
            onClick={() => setViewMode("list")}
          >
            📋 목록
          </button>
        </div>
      </div>

      {/* ── 로딩 ─────────────────────────── */}
      {(loading || geoLoading) && (
        <div className="loading">
          {geoLoading ? "📍 위치를 찾고 있어요..." : "화장실 정보를 불러오는 중..."}
        </div>
      )}

      {/* ── 상세 보기 ────────────────────── */}
      {selected && !loading && (
        <ToiletDetail
          toilet={selected}
          onClose={() => showAd(() => setSelected(null))}
        />
      )}

      {/* ── 지도/목록 뷰 ─────────────────── */}
      {!selected && !loading && !geoLoading && (
        <>
          {viewMode === "map" && (
            <KakaoMap
              lat={position.lat}
              lng={position.lng}
              toilets={filteredToilets}
              selectedId={selected ? (selected as Toilet).id : null}
              onSelect={handleSelect}
            />
          )}

          <ToiletList
            toilets={filteredToilets}
            selectedId={null}
            onSelect={handleSelect}
          />
        </>
      )}

      {/* ── 하단 배너 광고 ───────────────── */}
      <BannerAd variant="card" theme="auto" />

      {/* ── 푸터 ─────────────────────────── */}
      <footer className="app-footer">
        <DataSourceBadge />
        <small>
          데이터 출처: 공공데이터포털 전국공중화장실표준데이터
          {searchQuery && ` | 검색: "${searchQuery}"`}
        </small>
      </footer>
    </div>
  );
}
