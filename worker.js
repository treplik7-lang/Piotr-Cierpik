// Cloudflare Worker: ukrywa klucz API Gemini.
// Ustaw sekret: wrangler secret put GEMINI_API_KEY
// Zalecane: zmień "*" na adres swojej strony, np. https://twojlogin.github.io
const ALLOWED_ORIGIN = "*";

const cors = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });

    let data;
    try { data = await request.json(); }
    catch { return new Response("Bad JSON", { status: 400, headers: cors }); }

    const model = String(data.model || "gemini-2.5-flash").replace(/[^a-zA-Z0-9._-]/g, "");
    const url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":streamGenerateContent?alt=sse";

    const upstream = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify(data.payload)
    });

    return new Response(upstream.body, {
      status: upstream.status,
      headers: { ...cors, "Content-Type": upstream.headers.get("Content-Type") || "application/json" }
    });
  }
};
