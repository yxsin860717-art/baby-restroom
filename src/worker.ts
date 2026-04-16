// Cloudflare Worker — API 프록시 + 정적 파일 서빙
//
// /api/data-go-kr/* → apis.data.go.kr 로 중계 (CORS 우회)
// 그 외 모든 요청 → dist/ 정적 파일 (React SPA)

interface Env {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ASSETS: any;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // OPTIONS (preflight)
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    // /api/data-go-kr/* → https://apis.data.go.kr/* 프록시
    if (url.pathname.startsWith("/api/data-go-kr/")) {
      const targetPath = url.pathname.replace("/api/data-go-kr", "");
      const targetUrl = `https://apis.data.go.kr${targetPath}${url.search}`;

      try {
        const response = await fetch(targetUrl, {
          headers: { Accept: "application/json" },
        });
        const body = await response.text();

        return new Response(body, {
          status: response.status,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "public, max-age=3600", // 1시간 캐시
          },
        });
      } catch {
        return new Response(JSON.stringify({ error: "API 프록시 오류" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
    }

    // 나머지는 정적 파일 서빙 (React SPA)
    return env.ASSETS.fetch(request);
  },
};
