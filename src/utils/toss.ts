// =============================================================
//  앱인토스(Apps in Toss) 환경 감지 + SDK 연동 헬퍼
// =============================================================
//
//  SDK 설치 후 아래 주석 처리된 import를 활성화하세요.
//  SDK 없이도 일반 브라우저에서 정상 동작합니다.
//
// =============================================================

// ─── SDK import (설치 후 주석 해제) ─────────────────────────
//
// import {
//   init,
//   getAppInfo,
//   appLogin,
//   close,
//   share,
// } from "@apps-in-toss/framework";
//

// ─── 환경 감지 ────────────────────────────────────────────────
export function isTossApp(): boolean {
  return /TossApp/i.test(navigator.userAgent);
}

export function isInTossEnv(): boolean {
  if (import.meta.env.DEV && localStorage.getItem("__force_toss__") === "1") {
    return true;
  }
  return isTossApp();
}

// ─── SDK 래퍼 함수들 ──────────────────────────────────────────

/** 미니앱 초기화 */
export async function initTossApp(): Promise<void> {
  if (!isInTossEnv()) return;
  try {
    // await init();
    console.log("[toss] SDK initialized");
  } catch (e) {
    console.warn("[toss] init failed", e);
  }
}

/** 토스 계정 로그인 */
export async function tossLogin(): Promise<{ userId: string } | null> {
  if (!isInTossEnv()) return null;
  try {
    // const result = await appLogin();
    // return result;
    return null;
  } catch (e) {
    console.warn("[toss] login failed", e);
    return null;
  }
}

/** 공유 기능 */
export async function tossShare(title: string, text: string): Promise<void> {
  if (!isInTossEnv()) {
    if (navigator.share) {
      await navigator.share({ title, text });
    }
    return;
  }
  try {
    // await share({ title, text });
  } catch (e) {
    console.warn("[toss] share failed", e);
  }
}

/** 미니앱 닫기 */
export function tossClose(): void {
  if (!isInTossEnv()) return;
  try {
    // close();
  } catch (e) {
    console.warn("[toss] close failed", e);
  }
}
