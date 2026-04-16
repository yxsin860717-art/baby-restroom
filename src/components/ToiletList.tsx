import type { Toilet } from "../types";
import { formatDistance } from "../utils/distance";

interface Props {
  toilets: Toilet[];
  selectedId: string | null;
  onSelect: (toilet: Toilet) => void;
}

export function ToiletList({ toilets, selectedId, onSelect }: Props) {
  if (toilets.length === 0) {
    return (
      <div className="empty card">
        주변에 검색된 화장실이 없어요.
        <br />
        <small>필터를 조정하거나 다른 지역을 검색해보세요.</small>
      </div>
    );
  }

  return (
    <ul className="toilet-list">
      {toilets.map((t) => (
        <li key={t.id}>
          <button
            className={`toilet-item ${t.id === selectedId ? "selected" : ""}`}
            onClick={() => onSelect(t)}
          >
            <div className="toilet-item-left">
              <div className="toilet-badges">
                {t.hasDiaperTable && (
                  <span className="badge-tag diaper">👶 기저귀교환대</span>
                )}
                {t.disabledToilet && (
                  <span className="badge-tag accessible">♿</span>
                )}
              </div>
              <div className="toilet-name">{t.name}</div>
              <div className="toilet-address">
                {t.addressRoad || t.addressJibun}
              </div>
              <div className="toilet-meta">
                {t.openTime && <span>🕐 {t.openTime}</span>}
              </div>
            </div>
            <div className="toilet-item-right">
              {t.distance != null && (
                <span className="distance">{formatDistance(t.distance)}</span>
              )}
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
}
