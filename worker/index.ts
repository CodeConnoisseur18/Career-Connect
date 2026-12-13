
interface Env {
  DB: {
    prepare: (query: string) => {
      first: () => Promise<{ ok: number } | null>;
    };
  };
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      try {
        const result = await env.DB
          .prepare("SELECT 1 AS ok")
          .first();

        return Response.json({
          status: "success",
          database: result?.ok === 1 ? "connected" : "error"
        });
      } catch {
        return Response.json(
          { status: "error", database: "disconnected" },
          { status: 500 }
        );
      }
    }

    return env.ASSETS.fetch(request);
  }
};
