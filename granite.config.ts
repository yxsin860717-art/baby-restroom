import { defineConfig } from "@apps-in-toss/web-framework/config";

export default defineConfig({
  appName: "outdoor-toilet",
  outdir: "dist",
  brand: {
    displayName: "아기화장실찾기",
    primaryColor: "#3182F6",
    icon: "https://outdoor-toilet.tlsdydwls1.workers.dev/icon.png",
  },
  permissions: ["location"],
  web: {
    commands: {
      dev: "vite",
      build: "tsc -b && vite build",
    },
    port: 5174,
  },
});
