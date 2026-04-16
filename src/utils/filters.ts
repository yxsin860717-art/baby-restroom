import type { Toilet, ActiveFilters } from "../types";

/** 활성 필터를 적용해서 화장실 목록을 걸러냄 */
export function applyFilters(
  toilets: Toilet[],
  filters: ActiveFilters,
): Toilet[] {
  if (filters.size === 0) return toilets;

  return toilets.filter((t) => {
    if (filters.has("diaper") && !t.hasDiaperTable) return false;
    if (filters.has("disabled") && !t.disabledToilet) return false;
    if (filters.has("open24h") && !is24h(t.openTime)) return false;
    if (filters.has("nearby500m") && (t.distance ?? Infinity) > 0.5)
      return false;
    return true;
  });
}

/** 24시간 개방인지 판별 */
function is24h(openTime: string): boolean {
  if (!openTime) return false;
  const s = openTime.toLowerCase();
  return (
    s.includes("24시간") ||
    s.includes("상시") ||
    s.includes("연중무휴") ||
    s.includes("00:00~24:00") ||
    s.includes("0:00~24:00")
  );
}
