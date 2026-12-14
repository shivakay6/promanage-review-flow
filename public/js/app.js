(function () {
  const C = window.APP_CONFIG;
  const key = new URLSearchParams(location.search).get("store");
  const store = Object.prototype.hasOwnProperty.call(C.stores, key) ? C.stores[key] : C.stores[C.defaultStore];
  const storeKey = C.stores[key] === store ? key : C.defaultStore;
  const app = document.getElementById("app");

  const state = {
    selected: new Set(), review: "", draftedFor: "", busy: false, stale: false,
    showNote: true, history: [], copied: false, run: 0,
    name: "", phone: "", issues: new Set(), comment: "", issueOrder: null
  };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const $ = sel => app.querySelector(sel);
  const signature = () => [...state.selected].sort().join(",");
  const labels = set => C.aspects.filter(a => set.has(a.id)).map(a => a.label);
  const googleUrl = () => store.googleReviewUrl ||
    "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(store.name);

  const ICON_REFRESH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4"/></svg>';
  const ICON_COPY = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>';
  const ICON_PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16zM13 7l4 4"/></svg>';

  const brandHead = () => `
    <div class="brand">
      <div class="logo"><span>PM</span><img src="${esc(C.brand.logo)}" alt="${esc(C.brand.name)} logo"></div>
      <div><h1>${esc(C.brand.name)}</h1><p>${esc(store.name)}</p></div>
    </div>
    <p class="thanks"><span class="wave">👋</span>Thanks for visiting! We'd love to hear about your experience</p>`;

  function mount(html) {
    app.innerHTML = html;
    const img = $(".logo img");
    if (img) {
      const ok = () => img.parentNode.classList.add("loaded");
      if (img.complete && img.naturalWidth) ok();
      img.onload = ok;
      img.onerror = () => img.remove();
    }
  }

  const chip = (a, on, suffix = "") =>
    `<button type="button" class="chip${on ? " on" : ""}" data-id="${a.id}" aria-pressed="${on}">${esc(a.label)}${suffix}</button>`;

  /* ---------- Step 1: sentiment ---------- */
  function showSentiment() {
    state.run++;
    mount(`
      <section class="card head">${brandHead()}</section>
      <section class="card">
        <h2 class="center">Tap the option that best describes your visit</h2>
        <div class="choices">
          <button type="button" class="choice good" id="good"><span class="face">😍</span><b>Good</b><small>Share it on Google</small></button>
          <button type="button" class="choice" id="bad"><span class="face">😞</span><b>Needs Improvement</b><small>Share your feedback</small></button>
        </div>
      </section>`);
    $("#good").onclick = startPositive;
    $("#bad").onclick = showDetails;
  }

  /* ---------- Positive flow ---------- */
  async function startPositive() {
    const run = ++state.run;
    mount(`<div class="skeleton"><div class="row"><i class="dot"></i><div><i class="line w1"></i><i class="line w2"></i></div></div>
      <i class="line w3"></i><div class="row"><i class="pill"></i><i class="pill"></i><i class="pill"></i></div><i class="block"></i></div>`);
    await wait(700);
    if (run !== state.run) return;
    showReview();
    if (!state.review) generate();
  }

  function showReview() {
    mount(`
      <div class="sheet">
        <section class="card head">
          ${brandHead()}
          <h2 class="prompt">✨ Tap what stood out. We'll build your review around it</h2>
          <div class="chips">${C.aspects.map(a => chip(a, state.selected.has(a.id))).join("")}</div>
        </section>
        <section class="card review">
          <div class="review-top"><span class="title">${ICON_PEN}Your review</span><span class="badge">✦ AI assist</span></div>
          <div class="note" id="note"><span>✦</span><p>We drafted a review for you — feel free to edit it or reselect your highlights.</p>
            <button type="button" id="closeNote" aria-label="Dismiss">×</button></div>
          <div class="editor">
            <textarea id="text" rows="4" maxlength="1500" aria-label="Your review" placeholder="Your review appears here..."></textarea>
            <div class="overlay" id="overlay"></div>
          </div>
          <div class="right"><button type="button" class="btn ghost small" id="regen">${ICON_REFRESH}Regenerate</button></div>
          <div class="meta"><span>You can edit this before posting</span><span id="count"></span></div>
        </section>
      </div>
      <div class="dock">
        <div class="hint" id="hint"><b>Next, paste your review on Google.</b><p>We'll copy it for you. Just paste it in the Google review box and post.</p></div>
        <button type="button" class="btn primary round" id="copy">${ICON_COPY}Copy Review and Open Google</button>
        <p class="tiny">Takes just a few seconds</p>
        <div class="done" id="done" hidden>
          <b>🎉 Thank you! Your review is copied.</b>
          <p>ⓘ On the Google page:</p>
          <ol><li>Tap the review box and <strong>paste</strong> your review.</li><li>Tap <strong>Post</strong> to publish it.</li></ol>
          <a href="${esc(googleUrl())}">Open Google review page</a>
        </div>
      </div>`);

    app.querySelectorAll(".chip").forEach(btn => btn.onclick = () => {
      const id = btn.dataset.id;
      state.selected.has(id) ? state.selected.delete(id) : state.selected.add(id);
      btn.classList.toggle("on");
      btn.setAttribute("aria-pressed", state.selected.has(id));
      state.stale = !state.busy && signature() !== state.draftedFor;
      paint();
    });
    $("#closeNote").onclick = () => { state.showNote = false; paint(); };
    $("#regen").onclick = () => generate();
    $("#text").oninput = e => { state.review = e.target.value; state.copied = false; paint(true); };
    $("#copy").onclick = copyAndGo;
    paint();
  }

  function paint(fromTyping) {
    const text = $("#text");
    if (!text) return;
    if (!fromTyping) text.value = state.review;
    text.readOnly = state.busy;
    text.style.height = "auto";
    text.style.height = Math.min(Math.max(text.scrollHeight, 104), 220) + "px";

    const overlay = $("#overlay");
    const mode = state.busy ? "busy" : state.stale ? "stale" : "";
    $(".editor").className = "editor " + mode;
    if (overlay.dataset.mode !== mode) {
      overlay.dataset.mode = mode;
      overlay.innerHTML = mode === "busy" ? `<p class="writing"><i class="spinner"></i>Writing your review...</p>`
        : mode === "stale" ? `<i class="pulse"></i><p>Your highlights changed — update the review to match.</p>
          <div><button type="button" class="btn ghost" id="keep">Keep as is</button>
          <button type="button" class="btn primary" id="update">${ICON_REFRESH}Update review</button></div>` : "";
      if (mode === "stale") {
        $("#keep").onclick = () => { state.draftedFor = signature(); state.stale = false; paint(); };
        $("#update").onclick = () => generate();
      }
    }
    $(".head").classList.toggle("compact", state.selected.size > 0);
    $("#note").hidden = !(state.showNote && state.review && !state.busy && !state.stale && !state.selected.size);
    $("#regen").disabled = state.busy;
    $("#copy").disabled = state.busy || !state.review.trim();
    $("#count").textContent = state.review.length + " chars";
    $("#hint").hidden = state.copied || !state.review;
    $("#done").hidden = !state.copied;
  }

  async function fetchReview(ids) {
    if (C.useLiveAI && location.protocol.startsWith("http")) {
      try {
        const res = await fetch("api/generate-review", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ brand: C.brand.name, store: store.name,
            highlights: labels(new Set(ids)), previous: state.history.slice(-5) }),
          signal: AbortSignal.timeout(12000)
        });
        if (res.ok) {
          const data = await res.json();
          if (data.review) return data.review;
        }
      } catch (e) { console.warn("Live AI unavailable, using built-in writer.", e); }
    }
    return window.generateLocalReview(ids);
  }

  async function generate() {
    const run = state.run;
    const ids = [...state.selected];
    const asked = signature();
    state.busy = true; state.stale = false; state.copied = false;
    paint();
    const [review] = await Promise.all([fetchReview(ids), wait(1100)]);
    state.busy = false;
    state.review = review;
    state.history.push(review);
    state.draftedFor = asked;
    if (run !== state.run) return;
    state.stale = signature() !== asked;
    paint();
  }

  function copyText(value) {
    const legacy = () => {
      const t = document.createElement("textarea");
      t.value = value; t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select(); t.setSelectionRange(0, value.length);
      const ok = document.execCommand("copy");
      t.remove();
      return ok ? Promise.resolve() : Promise.reject(new Error("copy failed"));
    };
    return navigator.clipboard && window.isSecureContext
      ? navigator.clipboard.writeText(value).catch(legacy) : legacy();
  }

  let redirectTimer;
  async function copyAndGo() {
    try { await copyText(state.review.trim()); }
    catch (e) { toast("Couldn't copy. Please select the text and copy it."); return; }
    state.copied = true;
    paint();
    toast("✓ Review copied. Opening Google...");
    $("#done").scrollIntoView({ behavior: "smooth", block: "end" });
    clearTimeout(redirectTimer);
    // Same-tab navigation after a pause: pop-up blockers can't stop it.
    redirectTimer = setTimeout(() => location.assign(googleUrl()), 2500);
  }

  let toastTimer;
  function toast(message) {
    const t = document.getElementById("toast");
    t.textContent = message;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
  }

  /* ---------- Needs-improvement flow ---------- */
  const back = '<button type="button" class="back" id="back">← Back</button>';

  function showDetails() {
    state.run++;
    mount(`
      <section class="card head">${brandHead()}</section>
      <form class="card" id="form" novalidate>
        ${back}
        <p class="info">Please share your details so ${esc(C.brand.name)} can reach out to you.</p>
        <label for="name">Your name</label>
        <input id="name" name="name" autocomplete="name" maxlength="80" placeholder="Enter your name" value="${esc(state.name)}">
        <label for="phone">Phone number</label>
        <div class="phone"><span>+91</span><input id="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="10-digit mobile number" value="${esc(state.phone)}"></div>
        <p class="error" id="error" hidden></p>
        <button class="btn primary">Continue</button>
      </form>`);
    $("#back").onclick = showSentiment;
    $("#name").oninput = e => { state.name = e.target.value; $("#error").hidden = true; };
    $("#phone").oninput = e => {
      let d = e.target.value.replace(/\D/g, "");
      if (d.length > 10) d = d.replace(/^(91|0)/, "");   // autofill may include +91 or 0
      state.phone = e.target.value = d.slice(0, 10);
      $("#error").hidden = true;
    };
    $("#form").onsubmit = e => {
      e.preventDefault();
      const msg = !state.name.trim() ? "Please enter your name."
        : !/^[6-9]\d{9}$/.test(state.phone) ? "Please enter a valid 10-digit mobile number." : "";
      $("#error").textContent = msg;
      $("#error").hidden = !msg;
      if (!msg) showFeedback();
    };
  }

  async function showFeedback() {
    const run = ++state.run;
    const intro = `${back}<h2>We value your feedback</h2><p class="sub">Please share your experience with us so we can serve you better.</p>`;
    const frame = body => mount(`<section class="card head">${brandHead()}</section><section class="card">${intro}${body}</section>`);
    frame(`<div class="skeleton inline"><i class="line w3"></i><div class="row"><i class="pill"></i><i class="pill"></i><i class="pill"></i></div></div>`);
    $("#back").onclick = showDetails;
    await wait(600);
    if (run !== state.run) return;

    state.issueOrder = state.issueOrder || C.aspects.map(a => [Math.random(), a]).sort((x, y) => x[0] - y[0]).map(p => p[1]);
    frame(`
      <h3>What can we improve?</h3>
      <div class="chips">${state.issueOrder.map(a => chip(a, state.issues.has(a.id), " Issues")).join("")}</div>
      <label for="comment">Anything else? (optional)</label>
      <textarea id="comment" class="field" rows="5" maxlength="1000" placeholder="Share more about what happened...">${esc(state.comment)}</textarea>
      <p class="error" id="error" hidden></p>
      <button type="button" class="btn primary" id="submit">Submit feedback</button>`);
    $("#back").onclick = showDetails;
    app.querySelectorAll(".chip").forEach(btn => btn.onclick = () => {
      const id = btn.dataset.id;
      state.issues.has(id) ? state.issues.delete(id) : state.issues.add(id);
      btn.classList.toggle("on");
      btn.setAttribute("aria-pressed", state.issues.has(id));
      $("#error").hidden = true;
    });
    $("#comment").oninput = e => { state.comment = e.target.value; $("#error").hidden = true; };
    $("#submit").onclick = submitFeedback;
  }

  async function submitFeedback() {
    const error = $("#error"), button = $("#submit");
    const fail = m => { error.textContent = m; error.hidden = false; button.disabled = false; button.textContent = "Submit feedback"; };
    if (!state.issues.size && !state.comment.trim()) return fail("Please pick at least one area or write a few words.");
    button.disabled = true;
    button.textContent = "Submitting...";
    const payload = { storeKey, store: store.name, name: state.name.trim(), phone: "+91" + state.phone,
      issues: labels(state.issues), comment: state.comment.trim(), submittedAt: new Date().toISOString() };
    try {
      let delivered = false;
      if (location.protocol.startsWith("http")) {
        const res = await fetch("api/feedback", { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload), signal: AbortSignal.timeout(12000) });
        if (res.ok) delivered = true;
        else if (![404, 405, 501].includes(res.status)) throw new Error("HTTP " + res.status);
      }
      if (!delivered) {
        // Demo mode: no feedback storage configured. Kept only in this browser.
        console.warn("Feedback NOT sent to a server. See README.", payload);
        try {
          const all = JSON.parse(localStorage.getItem("pm_feedback") || "[]");
          localStorage.setItem("pm_feedback", JSON.stringify(all.concat(payload)));
        } catch (e) {}
      }
      showThanks();
    } catch (e) {
      fail("Couldn't send your feedback. Please try again.");
    }
  }

  function showThanks() {
    state.run++;
    state.name = state.phone = state.comment = "";
    state.issues.clear();
    mount(`
      <section class="card thankyou">
        <div class="big">🙏</div>
        <h2>Thank you for your feedback!</h2>
        <p>The team at ${esc(C.brand.name)} will look into this and work on making your next visit better.</p>
        ${C.showGoogleLinkAfterFeedback ? `<p><a href="${esc(googleUrl())}">You can also review us on Google</a></p>` : ""}
      </section>`);
    window.scrollTo(0, 0);
  }

  showSentiment();
})();
