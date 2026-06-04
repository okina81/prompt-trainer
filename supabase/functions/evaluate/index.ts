// Supabase Edge Function: evaluate
// Proxies prompt evaluation to the Anthropic API using a server-side key,
// so the API key never reaches the browser. JWT verification is enabled by
// default (verify_jwt), so only authenticated users can call this.
//
// Deploy:  supabase functions deploy evaluate
// Secret:  supabase secrets set ANTHROPIC_API_KEY=sk-ant-...

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) {
    return json({ error: "ANTHROPIC_API_KEY is not configured" }, 500);
  }

  let systemPrompt = "";
  let userPrompt = "";
  try {
    const body = await req.json();
    systemPrompt = String(body.systemPrompt ?? "");
    userPrompt = String(body.userPrompt ?? "");
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }
  if (!systemPrompt || !userPrompt) {
    return json({ error: "systemPrompt and userPrompt are required" }, 400);
  }

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: systemPrompt,
        messages: [
          { role: "user", content: `評価対象のプロンプト：\n${userPrompt}` },
        ],
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      const message =
        (errData as { error?: { message?: string } }).error?.message ||
        `APIエラー: ${res.status}`;
      return json({ error: message }, 502);
    }

    const data = await res.json();
    const text = (data.content as { type: string; text?: string }[])
      .map((b) => (b.type === "text" ? b.text || "" : ""))
      .join("");
    const clean = text.replace(/```json|```/g, "").trim();

    let parsed: unknown;
    try {
      parsed = JSON.parse(clean);
    } catch {
      return json({ error: "評価結果の解析に失敗しました" }, 502);
    }
    // Return the EvaluationResult shape: { scores, feedback, tips }
    return json(parsed, 200);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "不明なエラー";
    return json({ error: msg }, 500);
  }
});
