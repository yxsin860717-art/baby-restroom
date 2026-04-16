import { useCallback, useEffect, useRef } from "react";
import { loadFullScreenAd, showFullScreenAd } from "@apps-in-toss/web-framework";

// =============================================================
//  전면형 광고 훅
// =============================================================
//
//  화장실 상세 → 목록으로 돌아올 때 전면 광고를 한 번 보여줘요.
//
//  ─── 이벤트 타입 ─────────────────────────────────────────────
//  LoadFullScreenAdEvent: { type: 'loaded' }
//  ShowFullScreenAdEvent: clicked | dismissed | failedToShow
//                        | impression | show | userEarnedReward | requested
//
//  ─── 테스트 ID ───────────────────────────────────────────────
//  전면형: ait-ad-test-interstitial-id
//
// =============================================================

const AD_GROUP_ID =
  import.meta.env.VITE_TOSS_ADS_INTERSTITIAL_ID ?? "ait-ad-test-interstitial-id";

export function useFullScreenAd() {
  const isLoadedRef = useRef(false);

  // 일반 브라우저에서는 isSupported() 자체가 throw하므로 try-catch로 감쌈
  const isSupported = (() => {
    try {
      return loadFullScreenAd.isSupported() && showFullScreenAd.isSupported();
    } catch {
      return false;
    }
  })();

  // 앱 마운트 시 광고 미리 로드
  useEffect(() => {
    if (!isSupported) return;

    const cleanup = loadFullScreenAd({
      options: { adGroupId: AD_GROUP_ID },
      onEvent: (_event) => {
        // LoadFullScreenAdEvent는 { type: 'loaded' } 하나만 있음
        isLoadedRef.current = true;
      },
      onError: (err) => {
        console.warn("[ads] 전면 광고 로드 실패:", err);
        isLoadedRef.current = false;
      },
    });

    return () => cleanup();
  }, [isSupported]);

  /** 다음 사용을 위해 광고를 다시 미리 로드 */
  function preloadNext() {
    isLoadedRef.current = false;
    loadFullScreenAd({
      options: { adGroupId: AD_GROUP_ID },
      onEvent: () => {
        isLoadedRef.current = true;
      },
      onError: () => {
        isLoadedRef.current = false;
      },
    });
  }

  /**
   * 전면 광고를 보여주고, 종료 후 afterAd 콜백을 실행해요.
   * 광고 미지원 or 로드 안 됐으면 afterAd를 바로 실행해요.
   */
  const showAd = useCallback(
    (afterAd: () => void) => {
      if (!isSupported || !isLoadedRef.current) {
        afterAd();
        return;
      }

      const cleanup = showFullScreenAd({
        options: { adGroupId: AD_GROUP_ID },
        onEvent: (event) => {
          // 광고가 닫히거나 완전히 끝났을 때 콜백 실행
          if (event.type === "dismissed" || event.type === "failedToShow") {
            afterAd();
            cleanup();
            preloadNext();
          }
        },
        onError: (err) => {
          console.warn("[ads] 전면 광고 표시 실패:", err);
          afterAd(); // 실패해도 UX 흐름 유지
          cleanup();
        },
      });
    },
    [isSupported],
  );

  return { showAd, isSupported };
}
