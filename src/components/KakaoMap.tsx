import { useEffect, useRef, useState } from "react";
import type { Toilet } from "../types";

interface Props {
  lat: number;
  lng: number;
  toilets: Toilet[];
  selectedId: string | null;
  onSelect: (toilet: Toilet) => void;
}

// 기저귀교환대 있는 화장실 마커 색상 구분을 위한 SVG
function markerSvg(hasDiaper: boolean, isSelected: boolean): string {
  const color = isSelected ? "#FF6B35" : hasDiaper ? "#3182F6" : "#8B95A1";
  const size = isSelected ? 40 : 32;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 40 40">
      <circle cx="20" cy="17" r="14" fill="${color}" stroke="white" stroke-width="2"/>
      <polygon points="20,38 12,22 28,22" fill="${color}"/>
      <text x="20" y="21" text-anchor="middle" fill="white" font-size="16">${hasDiaper ? "👶" : "🚻"}</text>
    </svg>
  `)}`;
}

export function KakaoMap({ lat, lng, toilets, selectedId, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<kakao.maps.Map | null>(null);
  const markersRef = useRef<kakao.maps.Marker[]>([]);
  const [mapReady, setMapReady] = useState(false);

  // 지도 초기화
  useEffect(() => {
    if (!containerRef.current) return;
    if (typeof kakao === "undefined" || !kakao.maps) {
      console.warn("[map] 카카오맵 SDK가 로드되지 않았어요. index.html의 스크립트 키를 확인하세요.");
      return;
    }

    const center = new kakao.maps.LatLng(lat, lng);
    const map = new kakao.maps.Map(containerRef.current, {
      center,
      level: 5, // 약 1km 반경
    });
    mapRef.current = map;
    setMapReady(true);

    return () => {
      mapRef.current = null;
      setMapReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 내 위치가 바뀌면 중심 이동
  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.panTo(new kakao.maps.LatLng(lat, lng));
  }, [lat, lng]);

  // 마커 갱신
  useEffect(() => {
    if (!mapRef.current || !mapReady) return;
    const map = mapRef.current;

    // 기존 마커 제거
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    // 내 위치 마커
    const myMarker = new kakao.maps.Marker({
      position: new kakao.maps.LatLng(lat, lng),
      map,
      image: new kakao.maps.MarkerImage(
        `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" fill="#FF3B30" stroke="white" stroke-width="2"/>
            <circle cx="12" cy="12" r="4" fill="white"/>
          </svg>
        `)}`,
        new kakao.maps.Size(24, 24),
      ),
    });
    markersRef.current.push(myMarker);

    // 화장실 마커
    toilets.forEach((toilet) => {
      const isSelected = toilet.id === selectedId;
      const size = isSelected ? 40 : 32;

      const marker = new kakao.maps.Marker({
        position: new kakao.maps.LatLng(toilet.lat, toilet.lng),
        map,
        image: new kakao.maps.MarkerImage(
          markerSvg(toilet.hasDiaperTable, isSelected),
          new kakao.maps.Size(size, size),
        ),
      });

      kakao.maps.event.addListener(marker, "click", () => {
        onSelect(toilet);
      });

      markersRef.current.push(marker);
    });
  }, [toilets, selectedId, lat, lng, mapReady, onSelect]);

  return (
    <div className="map-container">
      <div ref={containerRef} className="kakao-map" />
      {!mapReady && (
        <div className="map-placeholder">
          <span>지도 로딩 중...</span>
        </div>
      )}
      <div className="map-legend">
        <span className="legend-item">
          <span className="legend-dot diaper" /> 기저귀교환대
        </span>
        <span className="legend-item">
          <span className="legend-dot normal" /> 일반
        </span>
        <span className="legend-item">
          <span className="legend-dot me" /> 내 위치
        </span>
      </div>
    </div>
  );
}
