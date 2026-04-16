import { useEffect, useRef, useState } from "react";
import { TossAds } from "@apps-in-toss/web-framework";

// =============================================================
//  토스 애즈 배너 광고 컴포넌트
// =============================================================
//
//  토스 콘솔에서 발급받은 광고 그룹 ID를 adGroupId에 입력하세요.
//  테스트 중에는 반드시 테스트 ID를 사용해야 제재를 받지 않아요.
//
//  ─── 테스트 ID ───────────────────────────────────────────────
//  배너 리스트형: ait-ad-test-banner-id
//  배너 피드형:   ait-ad-test-native-image-id
//
// =============================================================

// 테스트 ID | 출시 후 콘솔에서 발급받은 실제 ID로 교체
const AD_GROUP_ID = import.meta.env.VITE_TOSS_ADS_BANNER_ID ?? "ait-ad-test-banner-id";

interface Props {
  variant?: "card" | "expanded";
  theme?: "auto" | "light" | "dark";
}

export function BannerAd({ variant = "card", theme = "auto" }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // 일반 브라우저에서는 isSupported() 자체가 throw하므로 try-catch로 감쌈
    let supported = false;
    try {
      supported = TossAds.initialize.isSupported() && TossAds.attachBanner.isSupported();
    } catch {
      supported = false;
    }
    if (!supported) return;
    if (!containerRef.current) return;

    // TossAds 초기화 (중복 호출해도 안전)
    TossAds.initialize({
      callbacks: {
        onInitialized: () => {
          if (!containerRef.current) return;

          // 배너 붙이기
          TossAds.attachBanner(AD_GROUP_ID, containerRef.current, {
            theme,
            variant,
            callbacks: {
              onAdRendered: () => setVisible(true),
              onNoFill: () => setVisible(false),
              onAdFailedToRender: () => setVisible(false),
            },
          });
        },
        onInitializationFailed: (err) => {
          console.warn("[ads] TossAds 초기화 실패:", err);
          setVisible(false);
        },
      },
    });

    return () => {
      TossAds.destroyAll.isSupported() && TossAds.destroyAll();
    };
  }, [theme, variant]);

  // 광고가 렌더되지 않거나 환경이 지원 안 되면 아무것도 표시 안 함
  try {
    if (!TossAds.initialize.isSupported()) return null;
  } catch {
    return null;
  }

  return (
    <div
      className={`banner-ad-wrapper ${visible ? "visible" : ""}`}
      aria-hidden={!visible}
    >
      <div ref={containerRef} className="banner-ad-slot" />
    </div>
  );
}
