import type { ActiveFilters, FilterType } from "../types";

interface Props {
  active: ActiveFilters;
  onChange: (next: ActiveFilters) => void;
}

const FILTERS: { key: FilterType; label: string; emoji: string }[] = [
  { key: "diaper", label: "기저귀교환대", emoji: "👶" },
  { key: "disabled", label: "장애인화장실", emoji: "♿" },
  { key: "open24h", label: "24시간", emoji: "🕐" },
  { key: "nearby500m", label: "500m 이내", emoji: "📍" },
];

export function FilterChips({ active, onChange }: Props) {
  function toggle(key: FilterType) {
    const next = new Set(active);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    onChange(next);
  }

  return (
    <div className="filter-chips">
      {FILTERS.map((f) => (
        <button
          key={f.key}
          className={`chip ${active.has(f.key) ? "on" : ""}`}
          onClick={() => toggle(f.key)}
        >
          {f.emoji} {f.label}
        </button>
      ))}
    </div>
  );
}
