import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  // 앱인토스 미니앱은 정적 파일을 업로드하므로 상대 경로 사용
  base: "./",

  build: {
    outDir: "dist",
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom"],
        },
      },
    },
    chunkSizeWarningLimit: 500,
  },

  server: {
    host: true,
    port: Number(process.env.PORT) || 5174,
    strictPort: !!process.env.PORT,

    // ─── 공공데이터 API CORS 우회 프록시 (개발 전용) ────────────
    proxy: {
      "/api/data-go-kr": {
        target: "https://apis.data.go.kr",
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api\/data-go-kr/, ""),
      },
    },
  },
});
