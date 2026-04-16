import { useEffect, useState } from "react";

export interface GeoPosition {
  lat: number;
  lng: number;
}

/** 기본 위치: 서울시청 */
const DEFAULT_POS: GeoPosition = { lat: 37.5666, lng: 126.978 };

export function useGeolocation() {
  const [position, setPosition] = useState<GeoPosition>(DEFAULT_POS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("이 브라우저는 위치 서비스를 지원하지 않아요.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLoading(false);
      },
      (err) => {
        console.warn("[geo] 위치 가져오기 실패:", err.message);
        setError("위치 권한을 허용해주세요. 기본 위치(서울시청)를 사용합니다.");
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 60_000,
      },
    );
  }, []);

  /** 수동으로 위치 갱신 */
  function refresh() {
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLoading(false);
      },
      (err) => {
        console.warn("[geo] refresh 실패:", err.message);
        setError("위치를 가져올 수 없습니다.");
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }

  return { position, loading, error, refresh };
}
