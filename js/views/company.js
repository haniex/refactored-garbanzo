// Company dashboard view.
async function renderCompanyDashboard(profile) {
  const navItems = [
    { key: "overview", label: "\u041e\u0431\u0437\u043e\u0440", icon: "home" },
    { key: "campaigns", label: "\u041c\u043e\u0438 \u043a\u0430\u043c\u043f\u0430\u043d\u0438\u0438", icon: "grid" },
    { key: "clips", label: "\u041a\u043b\u0438\u043f\u044b \u043d\u0430 \u043f\u0440\u043e\u0432\u0435\u0440\u043a\u0435", icon: "clip" },
    { key: "new", label: "\u041d\u043e\u0432\u0430\u044f \u043a\u0430\u043c\u043f\u0430\u043d\u0438\u044f", icon: "bolt" },
  ];
  const PLATFORM_OPTIONS = ["TikTok", "VK \u041a\u043b\u0438\u043f\u044b", "YouTube Shorts", "Instagram Reels"];
  const CATEGORY_OPTIONS = ["VPN \u0438 \u0441\u0435\u0440\u0432\u0438\u0441\u044b", "\u0418\u0433\u0440\u044b \u0438 \u043f\u0440\u0438\u043b\u043e\u0436\u0435\u043d\u0438\u044f", "\u041f\u043e\u0434\u043f\u0438\u0441\u043a\u0438", "\u0414\u0440\u0443\u0433\u043e\u0435"];

  let campaigns = [], clips = [];
  async function loadAll() {
    campaigns = await DB.listCompanyCampaigns(profile.id);
    clips = await DB.listCampaignClips(campaigns.map(c => c.id));
  }

  mountShell({
    profile, navItems,
    onLogout: async () => { await Auth.signOut(); location.hash = "#/"; },
    onSettings: (el) => renderProfileSettings(el, profile, "company"),
    renderSection: async (el, key) => {
      el.innerHTML = skeletonBlock(120);
      await loadAll();
      const isVerified = profile.company_verification_status === "verified";
      const pendingClips = clips.filter(c => c.status === "pending_moderation");
      const banner = !isVerified ? `<div class="card" style="margin-bottom:24px;display:flex;gap:12px;align-items:center;border-color:var(--warning);background:var(--warning-wash)">
        ${Icon.shield}<div style="font-size:13px">\u0414\u043e\u043c\u0435\u043d\u0438\u0434\u0435\u0442 \u043f\u0440\u043e\u0432\u0435\u0440\u043a\u0438 \u0430\u0434\u043c\u0438\u043d\u0438\u0441\u0442\u0440\u0430\u0442\u043e\u0440\u043e\u043c. \u041a\u0430\u043c\u043f\u0430\u043d\u0438\u0438 \u0441\u043e\u0445\u0440\u0430\u043d\u044f\u044e\u0442\u0441\u044f, \u043d\u043e \u0441\u0442\u0430\u043d\u0443\u0442 \u0432\u0438\u0434\u043d\u044b \u043a\u043b\u0438\u043f\u043f\u0435\u0440\u0430\u043c \u0442\u043e\u043b\u044c\u043a\u043e \u0437\u0430\u0442\u0435\u043c.</div></div>` : "";
      const summary = banner + `<div class="grid-3" style="margin-bottom:28px">
        ${statCard2("\u0410\u043a\u0442\u0438\u0432\u043d\u044b\u0445 \u043a\u0430\u043c\u043f\u0430\u043d\u0438\u0439", String(campaigns.filter(c=>c.status==="active").length))}
        ${statCard2("\u041f\u043e\u0442\u0440\u0430\u0447\u0435\u043d\u043e \u0431\u044e\u0434\u0436\u0435\u0442\u0430", fmtRub(campaigns.reduce((s,c)=>s+c.budget_spent,0)))}
        ${statCard2("\u041a\u043b\u0438\u043f\u043e\u0432 \u043d\u0430 \u043c\u043e\u0434\u0435\u0440\u0430\u0446\u0438\u0438", String(pendingClips.length))}
      </div>`;

      if (key === "overview") {
        el.innerHTML = summary + `<h1 style="font-size:22px;font-weight:700;margin:0 0 20px">\u041e\u0431\u0437\u043e\u0440</h1>` +
          (pendingClips.length === 0 ? emptyState("\u0412\u0441\u0451 \u0441\u0435\u0439\u0447\u0430\u0441 \u043f\u0440\u043e\u0432\u0435\u0440\u0435\u043d\u043e.") :
            `<div style="display:flex;flex-direction:column;gap:8px">${pendingClips.slice(0,4).map(c => `<div class="card" style="display:flex;justify-content:space-between"><span style="font-size:13px;font-weight:600">${escapeHtml(c.campaign_title)} \u2014 ${escapeHtml(c.clipper_name)}</span><span style="font-size:11.5px;color:var(--text-tertiary)">${c.platform}</span></div>`).join("")}</div>`);
      } else if (key === "campaigns") {
        el.innerHTML = summary + `<h1 style="font-size:22px;font-weight:700;margin:0 0 20px">\u041c\u043e\u0438 \u043a\u0430\u043c\u043f\u0430\u043d\u0438\u0438</h1>` +
          (campaigns.length === 0 ? emptyState("\u0421\u043e\u0437\u0434\u0430\u0439 \u043f\u0435\u0440\u0432\u0443\u044e \u043a\u0430\u043c\u043f\u0430\u043d\u0438\u044e \u0432\u043e \u0432\u043a\u043b\u0430\u0434\u043a\u0435 \u00ab\u041d\u043e\u0432\u0430\u044f \u043a\u0430\u043c\u043f\u0430\u043d\u0438\u044f\u00bb.") :
            `<div class="grid-2">${campaigns.map(c => campaignCard(c)).join("")}</div>`);
      } else if (key === "clips") {
        el.innerHTML = summary + `<h1 style="font-size:22px;font-weight:700;margin:0 0 20px">\u041a\u043b\u0438\u043f\u044b \u043d\u0430 \u043f\u0440\u043e\u0432\u0435\u0440\u043a\u0435</h1>` +
          (clips.length === 0 ? emptyState("\u041a\u043b\u0438\u043f\u043e\u0432 \u043f\u043e\u043a\u0430 \u043d\u0435\u0442.") :
            `<div style="display:flex;flex-direction:column;gap:10px">${clips.map(c => clipReviewRow(c, campaigns.find(x=>x.id===c.campaign_id))).join("")}</div>`);
        bindClipReviewHandlers(campaigns, () => document.querySelector('[data-nav="clips"]').click());
      } else if (key === "new") {
        el.innerHTML = summary + `<h1 style="font-size:22px;font-weight:700;margin:0 0 20px">\u041d\u043e\u0432\u0430\u044f \u043a\u0430\u043c\u043f\u0430\u043d\u0438\u044f</h1>` + newCampaignForm(PLATFORM_OPTIONS, CATEGORY_OPTIONS);
        bindNewCampaignForm(profile, () => document.querySelector('[data-nav="campaigns"]').click());
      }
    },
  });
}

function statCard2(label, value) {
  return `<div class="card" style="padding:16px 18px"><div style="font-size:12px;color:var(--text-tertiary);margin-bottom:6px">${label}</div><div style="font-size:20px;font-weight:700">${value}</div></div>`;
}

function clipReviewRow(clip, campaign) {
  if (clip.status === "pending_moderation") {
    return `<div class="card" data-clip-id="${clip.id}" data-campaign-id="${campaign ? campaign.id : ""}" data-rate="${campaign ? campaign.rate_per_1000 : 0}">
      <div style="display:flex;justify-content:space-between;gap:12px;margin-bottom:10px;flex-wrap:wrap">
        <div><div style="font-weight:600;font-size:14px">${escapeHtml(clip.campaign_title)} \u2014 ${escapeHtml(clip.clipper_name)}</div><a href="${escapeHtml(clip.url)}" target="_blank" style="font-size:12px;color:var(--info)">${escapeHtml(clip.url)}</a></div>
        <span style="font-size:11px;color:var(--text-tertiary)">${clip.platform}</span></div>
      <div style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap">
        <div><label style="font-size:12px;color:var(--text-tertiary);display:block;margin-bottom:4px">\u041f\u0440\u043e\u0441\u043c\u043e\u0442\u0440\u044b</label><input class="clip-views" style="width:120px;background:var(--surface-1);border:1px solid var(--border);border-radius:8px;padding:7px 10px;color:var(--text-primary)" placeholder="0" /></div>
        <div style="flex:1;min-width:160px"><label style="font-size:12px;color:var(--text-tertiary);display:block;margin-bottom:4px">\u041a\u043e\u043c\u043c\u0435\u043d\u0442\u0430\u0440\u0438\u0439</label><input class="clip-note" style="width:100%;background:var(--surface-1);border:1px solid var(--border);border-radius:8px;padding:7px 10px;color:var(--text-primary)" /></div>
        <button class="btn btn-sm btn-ghost clip-reject">\u041e\u0442\u043a\u043b\u043e\u043d\u0438\u0442\u044c</button>
        <button class="btn btn-sm btn-primary clip-approve">\u041e\u0434\u043e\u0431\u0440\u0438\u0442\u044c \u0438 \u043d\u0430\u0447\u0438\u0441\u043b\u0438\u0442\u044c</button>
      </div></div>`;
  }
  if (clip.status === "approved") {
    return `<div class="card" data-clip-id="${clip.id}" style="display:flex;justify-content:space-between;align-items:center">
      <span style="font-size:13px;color:var(--text-secondary)">${(clip.views||0).toLocaleString("ru-RU")} \u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440\u043e\u0432 \u00b7 \u043a \u0432\u044b\u043f\u043b\u0430\u0442\u0435 ${fmtRub(clip.earnings)}</span>
      <button class="btn btn-sm clip-mark-paid" style="background:var(--success);color:#06150c;border:none">\u041e\u0442\u043c\u0435\u0442\u0438\u0442\u044c \u0432\u044b\u043f\u043b\u0430\u0447\u0435\u043d\u043d\u044b\u043c</button></div>`;
  }
  return `<div class="card"><div style="font-size:13px;color:${clip.status==="paid"?"var(--success)":"var(--danger)"}">${clip.status==="paid" ? "\u0412\u044b\u043f\u043b\u0430\u0447\u0435\u043d\u043e: "+fmtRub(clip.earnings) : "\u041e\u0442\u043a\u043b\u043e\u043d\u0451\u043d"+(clip.moderator_note?": "+escapeHtml(clip.moderator_note):"")}</div></div>`;
}

function bindClipReviewHandlers(campaigns, refresh) {
  document.querySelectorAll(".clip-approve").forEach(btn => {
    btn.onclick = async () => {
      const card = btn.closest("[data-clip-id]");
      const views = Math.max(0, parseInt(card.querySelector(".clip-views").value || "0", 10));
      const note = card.querySelector(".clip-note").value.trim();
      const rate = parseFloat(card.getAttribute("data-rate")) || 0;
      const gross = (views / 1000) * rate;
      const earnings = Math.round(gross * (1 - PLATFORM_FEE_PERCENT / 100));
      await DB.updateClip(card.getAttribute("data-clip-id"), { views, earnings, status: "approved", moderator_note: note, updated_at: new Date().toISOString() });
      const campaign = campaigns.find(c => c.id === card.getAttribute("data-campaign-id"));
      if (campaign) await DB.updateCampaign(campaign.id, { budget_spent: campaign.budget_spent + gross });
      refresh();
    };
  });
  document.querySelectorAll(".clip-reject").forEach(btn => {
    btn.onclick = async () => {
      const card = btn.closest("[data-clip-id]");
      const note = card.querySelector(".clip-note").value.trim();
      await DB.updateClip(card.getAttribute("data-clip-id"), { status: "rejected", moderator_note: note || "\u041d\u0435 \u0441\u043e\u043e\u0442\u0432\u0435\u0442\u0441\u0442\u0432\u0443\u0435\u0442 \u0442\u0440\u0435\u0431\u043e\u0432\u0430\u043d\u0438\u044f\u043c", updated_at: new Date().toISOString() });
      refresh();
    };
  });
  document.querySelectorAll(".clip-mark-paid").forEach(btn => {
    btn.onclick = async () => {
      const card = btn.closest("[data-clip-id]");
      await DB.updateClip(card.getAttribute("data-clip-id"), { status: "paid", updated_at: new Date().toISOString() });
      refresh();
    };
  });
}

function newCampaignForm(platforms, categories) {
  return `<div style="max-width:560px">
    <div class="field"><label>\u041d\u0430\u0437\u0432\u0430\u043d\u0438\u0435 \u043a\u0430\u043c\u043f\u0430\u043d\u0438\u0438</label><input id="nc-title" placeholder="\u041d\u0430\u043f\u0440\u0438\u043c\u0435\u0440: NovaVPN \u00d7 ClipHub" /></div>
    <div class="field"><label>\u041e\u043f\u0438\u0441\u0430\u043d\u0438\u0435</label><textarea id="nc-desc" rows="3"></textarea></div>
    <div class="field"><label>\u041a\u0430\u0442\u0435\u0433\u043e\u0440\u0438\u044f</label><select id="nc-category">${categories.map(c=>`<option>${c}</option>`).join("")}</select></div>
    <div class="field"><label>\u041f\u043b\u0430\u0442\u0444\u043e\u0440\u043c\u044b</label><div style="display:flex;gap:8px;flex-wrap:wrap">${platforms.map(p=>`<label style="display:flex;gap:6px;align-items:center;font-size:13px;border:1px solid var(--border);border-radius:999px;padding:7px 12px;cursor:pointer"><input type="checkbox" class="nc-platform" value="${p}" ${p===platforms[0]?"checked":""}/> ${p}</label>`).join("")}</div></div>
    <div class="grid-3">
      <div class="field"><label>\u0421\u0442\u0430\u0432\u043a\u0430, \u20bd/1000</label><input id="nc-rate" type="number" value="150" /></div>
      <div class="field"><label>\u0411\u044e\u0434\u0436\u0435\u0442, \u20bd</label><input id="nc-budget" type="number" value="50000" /></div>
      <div class="field"><label>\u041c\u0438\u043d. \u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440\u044b</label><input id="nc-minviews" type="number" value="1000" /></div>
    </div>
    <div class="field"><label>\u0422\u0440\u0435\u0431\u043e\u0432\u0430\u043d\u0438\u044f</label><textarea id="nc-reqs" rows="2"></textarea></div>
    <div style="font-size:12px;color:var(--text-tertiary);margin-bottom:14px">\u041f\u043b\u0430\u0442\u0444\u043e\u0440\u043c\u0430 \u0443\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u0442 ${PLATFORM_FEE_PERCENT}% \u043f\u0440\u0438 \u043e\u0434\u043e\u0431\u0440\u0435\u043d\u0438\u0438 \u043a\u043b\u0438\u043f\u0430.</div>
    <div id="nc-error" class="hidden" style="color:var(--danger);font-size:13px;margin-bottom:14px"></div>
    <button class="btn btn-primary" id="nc-submit">\u0421\u043e\u0437\u0434\u0430\u0442\u044c \u043a\u0430\u043c\u043f\u0430\u043d\u0438\u044e</button>
  </div>`;
}

function bindNewCampaignForm(profile, onDone) {
  document.getElementById("nc-submit").onclick = async () => {
    const title = document.getElementById("nc-title").value.trim();
    const description = document.getElementById("nc-desc").value.trim();
    const platforms = Array.from(document.querySelectorAll(".nc-platform:checked")).map(cb => cb.value);
    const errBox = document.getElementById("nc-error");
    if (!title || !description || platforms.length === 0) {
      errBox.textContent = "\u0417\u0430\u0434\u0430\u0439 \u043d\u0430\u0437\u0432\u0430\u043d\u0438\u0435, \u043e\u043f\u0438\u0441\u0430\u043d\u0438\u0435 \u0438 \u0432\u044b\u0431\u0435\u0440\u0438 \u0445\u043e\u0442\u044f \u0431\u044b \u043e\u0434\u043d\u0443 \u043f\u043b\u0430\u0442\u0444\u043e\u0440\u043c\u0443.";
      errBox.classList.remove("hidden");
      return;
    }
    await DB.createCampaign({
      company_id: profile.id, company_name: profile.company_name || profile.display_name, title, description,
      category: document.getElementById("nc-category").value, platforms,
      rate_per_1000: parseFloat(document.getElementById("nc-rate").value || "0"),
      budget_total: parseFloat(document.getElementById("nc-budget").value || "0"),
      budget_spent: 0, min_views: parseInt(document.getElementById("nc-minviews").value || "0", 10),
      requirements: document.getElementById("nc-reqs").value.trim(),
      status: profile.company_verification_status === "verified" ? "active" : "pending_review",
    });
    onDone();
  };
}
