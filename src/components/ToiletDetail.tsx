import type { Toilet } from "../types";
import { formatDistance } from "../utils/distance";
import { tossShare } from "../utils/toss";

interface Props {
  toilet: Toilet;
  onClose: () => void;
}

export function ToiletDetail({ toilet, onClose }: Props) {
  const t = toilet;

  /** 카카오맵 길찾기 열기 */
  function openNavigation() {
    // 카카오맵 길찾기 URL scheme
    const kakaoUrl = `https://map.kakao.com/link/to/${encodeURIComponent(t.name)},${t.lat},${t.lng}`;
    window.open(kakaoUrl, "_blank");
  }

  /** 공유하기 */
  async function handleShare() {
    const text = `${t.name}\n${t.addressRoad || t.addressJibun}\n${t.hasDiaperTable ? "👶 기저귀교환대 있음" : ""}\n🕐 ${t.openTime}`;
    await tossShare("아기화장실찾기", text);
  }

  return (
    <div className="card detail-card">
      {/* 헤더 */}
      <div className="detail-header">
        <div>
          <div className="detail-badges">
            {t.hasDiaperTable && (
              <span className="badge-tag diaper">👶 기저귀교환대</span>
            )}
            {t.disabledToilet && (
              <span className="badge-tag accessible">♿ 장애인화장실</span>
            )}
          </div>
          <h2>{t.name}</h2>
          <p className="detail-address">{t.addressRoad || t.addressJibun}</p>
        </div>
        {t.distance != null && (
          <div className="detail-distance">
            <strong>{formatDistance(t.distance)}</strong>
          </div>
        )}
      </div>

      {/* 상세 정보 */}
      <ul className="info-grid">
        <li>
          <span className="info-label">개방시간</span>
          <span className="info-value">{t.openTime || "정보 없음"}</span>
        </li>
        {t.hasDiaperTable && (
          <li>
            <span className="info-label">교환대 위치</span>
            <span className="info-value highlight">
              {t.diaperTableLocation || "상세 위치 미표기"}
            </span>
          </li>
        )}
        <li>
          <span className="info-label">남자 대변기</span>
          <span className="info-value">{t.maleToiletCount}개</span>
        </li>
        <li>
          <span className="info-label">여자 대변기</span>
          <span className="info-value">{t.femaleToiletCount}개</span>
        </li>
        <li>
          <span className="info-label">관리기관</span>
          <span className="info-value">{t.managedBy || "정보 없음"}</span>
        </li>
        {t.phone && (
          <li>
            <span className="info-label">전화번호</span>
            <span className="info-value">
              <a href={`tel:${t.phone}`} className="phone-link">
                {t.phone}
              </a>
            </span>
          </li>
        )}
        {t.installedDate && (
          <li>
            <span className="info-label">설치연월</span>
            <span className="info-value">{t.installedDate}</span>
          </li>
        )}
      </ul>

      {/* 액션 버튼 */}
      <div className="detail-actions">
        <button className="action-btn primary" onClick={openNavigation}>
          🧭 길찾기
        </button>
        <button className="action-btn secondary" onClick={handleShare}>
          📤 공유
        </button>
      </div>

      <button className="link-btn" onClick={onClose}>
        ← 목록으로 돌아가기
      </button>
    </div>
  );
}
