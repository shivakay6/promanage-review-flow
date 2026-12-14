// POST /api/generate-review — live AI drafts. Needs ANTHROPIC_API_KEY.
// Without a key it answers 503 and the page uses its built-in writer.
const clean = (v, n) => String(v || "").replace(/\s+/g, " ").trim().slice(0, n);

module.exports = async function handler(req, res) {
  const send = (code, body) => { res.statusCode = code; res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(body)); };
  if (req.method !== "POST") return send(405, { error: "method_not_allowed" });
  if (!process.env.ANTHROPIC_API_KEY) return send(503, { error: "not_configured" });

  const b = req.body || {};
  const highlights = (Array.isArray(b.highlights) ? b.highlights : []).slice(0, 10).map(x => clean(x, 50));
  const previous = (Array.isArray(b.previous) ? b.previous : []).slice(-5).map(x => clean(x, 600));
  const length = ["1 short sentence", "2 to 3 sentences", "4 to 5 sentences"][Math.floor(Math.random() * 3)];

  const prompt = [
    `Draft a Google review that a satisfied customer can edit and post about ${clean(b.brand, 60)} (${clean(b.store, 120)}), a ${clean(b.business, 80) || "local business"}.`,
    highlights.length ? `The customer says these stood out: ${highlights.join(", ")}.` : "The customer only said the experience was good.",
    `Length: ${length}. Plain, natural first-person English, varied in tone and opening.`,
    "Do not invent names, numbers, dates, prices, interest rates, loan amounts or specific events. No hashtags, emojis or quotation marks.",
    previous.length ? `Make it clearly different from these earlier drafts:\n- ${previous.join("\n- ")}` : "",
    "Reply with the review text only."
  ].filter(Boolean).join("\n");

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: process.env.AI_MODEL || "claude-haiku-5-5", max_tokens: 1024, messages: [{ role: "user", content: prompt }] }),
      signal: AbortSignal.timeout(10000)
    });
    if (!r.ok) { console.error("AI error", r.status, await r.text()); return send(502, { error: "ai_failed" }); }
    const data = await r.json();
    const review = (data.content || []).filter(c => c.type === "text").map(c => c.text).join("").trim();
    return review ? send(200, { review }) : send(502, { error: "empty" });
  } catch (e) {
    console.error(e);
    return send(502, { error: "ai_failed" });
  }
};
