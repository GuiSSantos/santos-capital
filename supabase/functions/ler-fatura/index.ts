// Edge Function: lê o texto de uma fatura e devolve os lançamentos em JSON.
// Precisa do segredo ANTHROPIC_API_KEY configurado no Supabase.
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { prompt } = await req.json();
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": Deno.env.get("ANTHROPIC_API_KEY") ?? "", "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 8000, messages: [{ role: "user", content: String(prompt).slice(0, 120000) }] }),
    });
    const j = await r.json();
    const text = (j.content || []).map((c: any) => c.text || "").join("");
    const m = text.match(/\[[\s\S]*\]/);
    return new Response(JSON.stringify({ result: m ? JSON.parse(m[0]) : [] }), { headers: { ...cors, "content-type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 200, headers: { ...cors, "content-type": "application/json" } });
  }
});
