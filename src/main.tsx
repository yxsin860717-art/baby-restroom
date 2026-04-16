import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";
import { initTossApp } from "./utils/toss";

// =============================================================
//  앱 진입점 — 아기화장실찾기
// =============================================================
//
//  앱인토스(Apps in Toss) 연동:
//  1) 토스 콘솔에서 미니앱 등록
//  2) npm install @apps-in-toss/framework
//  3) src/utils/toss.ts 에서 주석 해제
//  4) npm run build → dist/ 폴더를 토스 콘솔에 업로드
//
// =============================================================

initTossApp().then(() => {
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
});
