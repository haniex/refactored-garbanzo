// Clipper dashboard view.
async function renderClipperDashboard(profile) {
  const navItems = [
    { key: "overview", label: "\u041e\u0431\u0437\u043e\u0440", icon: "home" },
    { key: "campaigns", label: "\u041a\u0430\u043c\u043f\u0430\u043d\u0438\u0438", icon: "grid" },
    { key: "clips", label: "\u041c\u043e\u0438 \u043a\u043b\u0438\u043f\u044b", icon: "clip" },
    { key: "partners", label: "\u041f\u0430\u0440\u0442\u043d\u0451\u0440\u044b", icon: "users" },
    { key: "subscription", label: "\u041f\u043e\u0434\u043f\u0438\u0441\u043a\u0430", icon: "card" },
  ];

  let campaigns = [], clips = [], partners = [], billing = [];
  async function loadAll() {
    [campaigns, clips, partners, billing] = await Promise.all([
      DB.listActiveCampaigns(), DB.listClipperClips(profile.id), DB.listPartners(), DB.listOwnBilling(profile.id),
    ]);
  }

  mountShell({
    profile, navItems,
    onLogout: async () => { await Auth.signOut(); location.hash = "#/"; },
    onSettings: (el) => renderProfileSettings(el, profile, "clipper"),
    renderSection: async (el, key) => {
      el.innerHTML = skeletonBlock(120);
      await loadAll();
      const tier = profile.subscription_tier || "FREE";
      const cfg = TIER_CONFIG[tier];
      const visibleCampaigns = campaigns.slice(0, cfg.access);
      const visiblePartners = partners.slice(0, cfg.access);

      const summary = `<div class="grid-4" style="margin-bottom:28px">
        ${statCard("\u0412\u044b\u043f\u043b\u0430\u0447\u0435\u043d\u043e", fmtRub(clips.filter(c=>c.status==="paid").reduce((s,c)=>s+c.earnings,0)))}
        ${statCard("\u041e\u0436\u0438\u0434\u0430\u0435\u0442 \u0432\u044b\u043f\u043b\u0430\u0442\u044b", fmtRub(clips.filter(c=>c.status==="approved").reduce((s,c)=>s+c.earnings,0)))}
        ${statCard("\u041a\u043b\u0438\u043f\u043e\u0432 \u043e\u0442\u043f\u0440\u0430\u0432\u043b\u0435\u043d\u043e", String(clips.length))}
        ${statCard("\u0422\u0430\u0440\u0438\u0444", cfg.label, cfg.color)}
      </div>`;

      if (key === "overview") {
        el.innerHTML = summary + `<h1 style="font-size:22px;font-weight:700;margin:0 0 20px">\u041e\u0431\u0437\u043e\u0440</h1>
          <div class="card"><div style="font-size:13px;color:var(--text-tertiary);margin-bottom:10px">\u0414\u043e\u0441\u0442\u0443\u043f\u043d\u043e \u043a\u0430\u043c\u043f\u0430\u043d\u0438\u0439 \u0441\u0435\u0439\u0447\u0430\u0441</div>
          <div style="font-size:34px;font-weight:700;margin-bottom:16px">${campaigns.length}</div>
          <button class="btn btn-primary" id="go-campaigns">\u0421\u043c\u043e\u0442\u0440\u0435\u0442\u044c \u043a\u0430\u043c\u043f\u0430\u043d\u0438\u0438</button></div>`;
        document.getElementById("go-campaigns").onclick = () => document.querySelector('[data-nav="campaigns"]').click();
      } else if (key === "campaigns") {
        el.innerHTML = summary + `<h1 style="font-size:22px;font-weight:700;margin:0 0 20px">\u041a\u0430\u043c\u043f\u0430\u043d\u0438\u0438</h1>` +
          (visibleCampaigns.length === 0 ? emptyState("\u041f\u043e\u043a\u0430 \u043d\u0435\u0442 \u043e\u0442\u043a\u0440\u044b\u0442\u044b\u0445 \u043a\u0430\u043c\u043f\u0430\u043d\u0438\u0439.") :
            `<div class="grid-2">${visibleCampaigns.map(c => campaignCard(c, `<button class="btn btn-primary" style="width:100%;margin-top:16px" data-submit="${c.id}">\u041e\u0442\u043a\u043b\u0438\u043a\u043d\u0443\u0442\u044c\u0441\u044f \u0441 \u043a\u043b\u0438\u043f\u043e\u043c</button>`)).join("")}</div>`) +
          (campaigns.length > visibleCampaigns.length ? upgradeBanner(campaigns.length - visibleCampaigns.length) : "");
        el.querySelectorAll("[data-submit]").forEach(btn => btn.onclick = () => openSubmitClipModal(campaigns.find(c => c.id === btn.getAttribute("data-submit")), profile, () => document.querySelector('[data-nav="clips"]').click()));
        const ub = el.querySelector("[data-go-sub]"); if (ub) ub.onclick = () => document.querySelector('[data-nav="subscription"]').click();
      } else if (key === "clips") {
        el.innerHTML = summary + `<h1 style="font-size:22px;font-weight:700;margin:0 0 20px">\u041c\u043e\u0438 \u043a\u043b\u0438\u043f\u044b</h1>` +
          (clips.length === 0 ? emptyState("\u0422\u044b \u0435\u0449\u0451 \u043d\u0435 \u043e\u0442\u043f\u0440\u0430\u0432\u043b\u044f\u043b \u043a\u043b\u0438\u043f\u044b.") :
            `<div style="display:flex;flex-direction:column;gap:10px">${clips.map(clip => {
              const meta = CLIP_STATUS_META[clip.status];
              return `<div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
                <div style="min-width:0"><div style="font-weight:600;font-size:14px">${escapeHtml(clip.campaign_title)}</div>
                <div style="font-size:12px;color:var(--text-tertiary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:360px">${escapeHtml(clip.url)}</div></div>
                <div style="text-align:right"><div style="font-size:12px;color:var(--text-tertiary)">${(clip.views||0).toLocaleString("ru-RU")} \u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440\u043e\u0432</div>
                <div style="font-size:14px;font-weight:700">${fmtRub(clip.earnings)}</div><span class="pill ${meta.pill}">${meta.label}</span></div></div>`;
            }).join("")}</div>`);
      } else if (key === "partners") {
        el.innerHTML = summary + `<h1 style="font-size:22px;font-weight:700;margin:0 0 20px">\u041f\u0440\u043e\u0432\u0435\u0440\u0435\u043d\u043d\u044b\u0435 \u043f\u0430\u0440\u0442\u043d\u0451\u0440\u044b</h1>` +
          (visiblePartners.length === 0 ? emptyState("\u041f\u0430\u0440\u0442\u043d\u0451\u0440\u0441\u043a\u0438\u0439 \u0441\u043f\u0438\u0441\u043e\u043a \u0435\u0449\u0451 \u043f\u0443\u0441\u0442.") :
            `<div class="grid-2">${visiblePartners.map(p => `<div class="card">
              <div style="display:flex;justify-content:space-between;margin-bottom:6px"><span style="font-weight:700">${escapeHtml(p.name)}</span>${p.verified ? `<span style="display:flex;gap:4px;font-size:11px;color:var(--success);align-items:center">${Icon.shield}\u041f\u0440\u043e\u0432\u0435\u0440\u0435\u043d\u043e</span>` : ""}</div>
              <div style="font-size:12px;color:var(--text-tertiary);margin-bottom:10px">${escapeHtml(p.category)}</div>
              <p style="font-size:13px;color:var(--text-secondary);margin:0 0 10px">${escapeHtml(p.description)}</p>
              <div class="grid-2" style="font-size:12px;gap:8px"><div>\u041a\u043e\u043d\u0442\u0430\u043a\u0442: ${escapeHtml(p.contact_channel)}</div><div>\u0421\u0442\u0430\u0432\u043a\u0430: ${escapeHtml(p.pay_range)}</div></div>
            </div>`).join("")}</div>`) +
          (partners.length > visiblePartners.length ? upgradeBanner(partners.length - visiblePartners.length) : "");
      } else if (key === "subscription") {
        el.innerHTML = summary + `<h1 style="font-size:22px;font-weight:700;margin:0 0 20px">\u041f\u043e\u0434\u043f\u0438\u0441\u043a\u0430</h1>` + renderSubscriptionSection(tier, billing.find(b => b.status === "pending_payment"));
        bindSubscriptionHandlers(profile, billing);
      }
    },
  });
}

function statCard(label, value, color) {
  return `<div class="card" style="padding:16px 18px"><div style="font-size:12px;color:var(--text-tertiary);margin-bottom:6px">${label}</div><div style="font-size:20px;font-weight:700;${color ? `color:${color}` : ""}">${value}</div></div>`;
}
function upgradeBanner(n) {
  return `<div style="margin-top:18px;display:flex;justify-content:space-between;align-items:center;background:var(--surface-1);border:1px dashed var(--border-strong);border-radius:var(--r-md);padding:14px 18px;flex-wrap:wrap;gap:10px">
    <span style="font-size:13px;color:var(--text-secondary)">\u0415\u0449\u0451 ${n} \u0434\u043e\u0441\u0442\u0443\u043f\u043d\u043e \u043d\u0430 \u0431\u043e\u043b\u0435\u0435 \u0432\u044b\u0441\u043e\u043a\u043e\u043c \u0442\u0430\u0440\u0438\u0444\u0435.</span>
    <button class="btn btn-primary btn-sm" data-go-sub>\u041f\u043e\u0432\u044b\u0441\u0438\u0442\u044c \u0442\u0430\u0440\u0438\u0444</button></div>`;
}

function renderSubscriptionSection(currentTier, pendingBilling) {
  if (pendingBilling) {
    return `<div class="card" style="max-width:480px;border-color:var(--warning)">
      <div style="display:flex;gap:8px;align-items:center;color:var(--warning);margin-bottom:14px;font-size:13px;font-weight:600">\u041e\u0436\u0438\u0434\u0430\u0435\u0442 \u043f\u043e\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043d\u0438\u044f \u043e\u043f\u043b\u0430\u0442\u044b</div>
      <p style="font-size:13px;color:var(--text-secondary);line-height:1.6">\u041f\u0435\u0440\u0435\u0432\u0435\u0434\u0438 <strong style="color:var(--text-primary)">${fmtRub(pendingBilling.amount)}</strong> \u0438 \u0443\u043a\u0430\u0436\u0438 \u043a\u043e\u0434 \u043f\u043b\u0430\u0442\u0435\u0436\u0430 <code>${pendingBilling.reference_code}</code> \u0432 \u043a\u043e\u043c\u043c\u0435\u043d\u0442\u0430\u0440\u0438\u0438. \u0410\u0434\u043c\u0438\u043d\u0438\u0441\u0442\u0440\u0430\u0442\u043e\u0440 \u043f\u043e\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442 \u043e\u043f\u043b\u0430\u0442\u0443 \u0432\u0440\u0443\u0447\u043d\u0443\u044e.</p></div>`;
  }
  const tiers = [["FREE","0 \u20bd/\u043c\u0435\u0441",["2 \u043a\u0430\u043c\u043f\u0430\u043d\u0438\u0438","2 \u043f\u0430\u0440\u0442\u043d\u0451\u0440\u0430"]],["PLUS","990 \u20bd/\u043c\u0435\u0441",["6 \u043a\u0430\u043c\u043f\u0430\u043d\u0438\u0439 \u0438 \u043f\u0430\u0440\u0442\u043d\u0451\u0440\u043e\u0432","\u0412\u044b\u043f\u043b\u0430\u0442\u044b \u0440\u0430\u0437 \u0432 2 \u043d\u0435\u0434\u0435\u043b\u0438"]],["MAX","2 490 \u20bd/\u043c\u0435\u0441",["20 \u043a\u0430\u043c\u043f\u0430\u043d\u0438\u0439 \u0438 \u043f\u0430\u0440\u0442\u043d\u0451\u0440\u043e\u0432","\u041f\u0440\u0438\u043e\u0440\u0438\u0442\u0435\u0442 \u0432 \u043d\u043e\u0432\u044b\u0445 \u043a\u0430\u043c\u043f\u0430\u043d\u0438\u044f\u0445"]]];
  return `<div class="grid-3">${tiers.map(([t,price,feats]) => {
    const active = t === currentTier;
    return `<div class="card" style="${active ? `border-color:${TIER_CONFIG[t].color}` : ""}">
      <div style="font-size:13px;font-weight:700;color:${TIER_CONFIG[t].color};margin-bottom:4px">${TIER_CONFIG[t].label}</div>
      <div style="font-size:24px;font-weight:700;margin-bottom:14px">${price}</div>
      <ul style="padding:0;margin:0 0 18px;list-style:none;display:flex;flex-direction:column;gap:8px">${feats.map(f => `<li style="font-size:13px;color:var(--text-secondary)">\u2014 ${f}</li>`).join("")}</ul>
      <button class="btn ${active || t === "FREE" ? "btn-ghost" : "btn-primary"}" style="width:100%" ${active || t === "FREE" ? "disabled" : ""} data-upgrade="${t}">${active ? "\u0422\u0435\u043a\u0443\u0449\u0438\u0439 \u0442\u0430\u0440\u0438\u0444" : t === "FREE" ? "\u2014" : "\u041e\u0444\u043e\u0440\u043c\u0438\u0442\u044c"}</button>
    </div>`;
  }).join("")}</div>`;
}

function bindSubscriptionHandlers(profile) {
  document.querySelectorAll("[data-upgrade]").forEach(btn => {
    btn.onclick = async () => {
      const tier = btn.getAttribute("data-upgrade");
      await DB.createBillingRequest({
        clipper_id: profile.id, clipper_name: profile.display_name, tier,
        amount: TIER_PRICE[tier], reference_code: "CH-" + Date.now().toString(36).toUpperCase(), status: "pending_payment",
      });
      document.querySelector('[data-nav="subscription"]').click();
    };
  });
}

function openSubmitClipModal(campaign, profile, onDone) {
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";
  backdrop.innerHTML = `<div class="modal-box">
    <h3 style="margin:0 0 4px;font-size:17px">\u041e\u0442\u043f\u0440\u0430\u0432\u0438\u0442\u044c \u043a\u043b\u0438\u043f</h3>
    <p style="margin:0 0 18px;font-size:13px;color:var(--text-tertiary)">${escapeHtml(campaign.title)}</p>
    <div class="field"><label>\u041f\u043b\u0430\u0442\u0444\u043e\u0440\u043c\u0430</label><select id="m-platform">${(campaign.platforms||[]).map(p=>`<option>${p}</option>`).join("")}</select></div>
    <div class="field"><label>\u0421\u0441\u044b\u043b\u043a\u0430 \u043d\u0430 \u043e\u043f\u0443\u0431\u043b\u0438\u043a\u043e\u0432\u0430\u043d\u043d\u044b\u0439 \u043a\u043b\u0438\u043f</label><input id="m-url" placeholder="https://" /></div>
    <div id="m-error" class="hidden" style="color:var(--danger);font-size:12px;margin-bottom:12px"></div>
    <div style="display:flex;gap:10px"><button class="btn btn-ghost" id="m-cancel" style="flex:1">\u041e\u0442\u043c\u0435\u043d\u0430</button><button class="btn btn-primary" id="m-submit" style="flex:1">\u041e\u0442\u043f\u0440\u0430\u0432\u0438\u0442\u044c</button></div>
  </div>`;
  document.body.appendChild(backdrop);
  backdrop.addEventListener("click", (e) => { if (e.target === backdrop) backdrop.remove(); });
  document.getElementById("m-cancel").onclick = () => backdrop.remove();
  document.getElementById("m-submit").onclick = async () => {
    const url = document.getElementById("m-url").value.trim();
    if (!url.startsWith("http")) { document.getElementById("m-error").textContent = "\u0412\u0441\u0442\u0430\u0432\u044c \u0441\u0441\u044b\u043b\u043a\u0443 \u043d\u0430 \u043a\u043b\u0438\u043f."; document.getElementById("m-error").classList.remove("hidden"); return; }
    await DB.submitClip({
      campaign_id: campaign.id, campaign_title: campaign.title, clipper_id: profile.id, clipper_name: profile.display_name,
      url, platform: document.getElementById("m-platform").value, status: "pending_moderation",
    });
    backdrop.remove();
    onDone();
  };
}
