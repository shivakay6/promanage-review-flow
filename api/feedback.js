// POST /api/feedback — forwards "Needs Improvement" feedback to FEEDBACK_WEBHOOK_URL.
// Without that setting it answers 501 and the page runs in demo mode.
const clean = (v, n) => String(v || "").trim().slice(0, n);
// Stop spreadsheet formula injection if the webhook writes to a sheet.
const safe = (v, n) => clean(v, n).replace(/^[=+\-@]/, "'$&");

module.exports = async function handler(req, res) {
  const send = (code, body) => { res.statusCode = code; res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(body)); };
  if (req.method !== "POST") return send(405, { error: "method_not_allowed" });
  if (!process.env.FEEDBACK_WEBHOOK_URL) return send(501, { error: "not_configured" });

  const b = req.body || {};
  const phone = clean(b.phone, 13);
  if (!clean(b.name, 80) || !/^\+91[6-9]\d{9}$/.test(phone)) return send(400, { error: "invalid" });
  const record = {
    submittedAt: new Date().toISOString(),
    store: safe(b.store, 120), name: safe(b.name, 80), phone: phone.slice(3),
    issues: safe((Array.isArray(b.issues) ? b.issues : []).slice(0, 10).join(", "), 400),
    comment: safe(b.comment, 1000)
  };
  try {
    const r = await fetch(process.env.FEEDBACK_WEBHOOK_URL, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify(record), signal: AbortSignal.timeout(9000)
    });
    return r.ok ? send(200, { ok: true }) : send(502, { error: "webhook_failed" });
  } catch (e) {
    console.error(e);
    return send(502, { error: "webhook_failed" });
  }
};
