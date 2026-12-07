// Admin dashboard view.
async function renderAdminDashboard(profile) {
  const navItems = [
    { key: "overview", label: "\u041e\u0431\u0437\u043e\u0440", icon: "home" },
    { key: "companies", label: "\u041f\u0440\u043e\u0432\u0435\u0440\u043a\u0430 \u043a\u043e\u043c\u043f\u0430\u043d\u0438\u0439", icon: "users" },
    { key: "campaigns", label: "\u041a\u0430\u043c\u043f\u0430\u043d\u0438\u0438", icon: "grid" },
    { key: "partners", label: "\u041a\u0430\u0442\u0430\u043b\u043e\u0433 \u043f\u0430\u0440\u0442\u043d\u0451\u0440\u043e\u0432", icon: "shield" },
    { key: "billing", label: "\u041e\u043f\u043b\u0430\u0442\u0430 \u043f\u043e\u0434\u043f\u0438\u0441\u043e\u043a", icon: "card" },
  ];

  let companies = [], campaigns = [], partners = [], billing = [];
  async function loadAll() {
    [companies, campaigns, partners, billing] = await Promise.all([DB.listCompanies(), DB.listAllCampaigns(), DB.listPartners(), DB.listAllBilling()]);
  }

  mountShell({
    profile, navItems,
    onLogout: async () => { await Auth.signOut(); location.hash = "#/"; },
    onSettings: (el) => renderProfileSettings(el, profile, "admin"),
    renderSection: async (el, key) => {
      el.innerHTML = skeletonBlock(120);
      await loadAll();
      const pendingCompanies = companies.filter(c => c.company_verification_status !== "verified");
      const pendingCampaigns = campaigns.filter(c => c.status === "pending_review");
      const pendingBilling = billing.filter(b => b.status === "pending_payment");

      const summary = `<div class="grid-4" style="margin-bottom:28px">
        ${statCard3("\u041a\u043e\u043c\u043f\u0430\u043d\u0438\u0439 \u0432\u0441\u0435\u0433\u043e", String(companies.length))}
        ${statCard3("\u0416\u0434\u0443\u0442 \u043f\u0440\u043e\u0432\u0435\u0440\u043a\u0438", String(pendingCompanies.length), pendingCompanies.length>0)}
        ${statCard3("\u041a\u0430\u043c\u043f\u0430\u043d\u0438\u0439 \u0436\u0434\u0443\u0442 \u043f\u0443\u0431\u043b\u0438\u043a\u0430\u0446\u0438\u0438", String(pendingCampaigns.length), pendingCampaigns.length>0)}
        ${statCard3("\u041e\u043f\u043b\u0430\u0442 \u0436\u0434\u0443\u0442 \u043f\u043e\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043d\u0438\u044f", String(pendingBilling.length), pendingBilling.length>0)}
      </div>`;

      if (key === "overview") {
        const queues = [["companies","\u041a\u043e\u043c\u043f\u0430\u043d\u0438\u0438 \u0436\u0434\u0443\u0442 \u043f\u0440\u043e\u0432\u0435\u0440\u043a\u0438",pendingCompanies.length],["campaigns","\u041a\u0430\u043c\u043f\u0430\u043d\u0438\u0438 \u0436\u0434\u0443\u0442 \u043f\u0443\u0431\u043b\u0438\u043a\u0430\u0446\u0438\u0438",pendingCampaigns.length],["billing","\u041e\u043f\u043b\u0430\u0442\u044b \u0436\u0434\u0443\u0442 \u043f\u043e\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043d\u0438\u044f",pendingBilling.length]].filter(q=>q[2]>0);
        el.innerHTML = summary + `<h1 style="font-size:22px;font-weight:700;margin:0 0 20px">\u041e\u0431\u0437\u043e\u0440</h1>` +
          (queues.length === 0 ? emptyState("\u0412\u0441\u0435 \u0437\u0430\u044f\u0432\u043a\u0438 \u043e\u0431\u0440\u0430\u0431\u043e\u0442\u0430\u043d\u044b.") :
            `<div style="display:flex;flex-direction:column;gap:10px">${queues.map(([key,label,count]) => `
              <div class="card" style="display:flex;justify-content:space-between;align-items:center;border-color:var(--warning);flex-wrap:wrap;gap:10px">
                <span style="display:flex;gap:10px;align-items:center"><span class="pill pill-warning">${count}</span>${label}</span>
                <button class="btn btn-primary btn-sm" data-goto="${key}">\u041f\u0435\u0440\u0435\u0439\u0442\u0438</button></div>`).join("")}</div>`);
        el.querySelectorAll("[data-goto]").forEach(b => b.onclick = () => document.querySelector(`[data-nav="${b.getAttribute("data-goto")}"]`).click());
      } else if (key === "companies") {
        el.innerHTML = summary + `<h1 style="font-size:22px;font-weight:700;margin:0 0 20px">\u041f\u0440\u043e\u0432\u0435\u0440\u043a\u0430 \u043a\u043e\u043c\u043f\u0430\u043d\u0438\u0439</h1>` +
          (companies.length === 0 ? emptyState("\u041d\u0435\u0442 \u0437\u0430\u0440\u0435\u0433\u0438\u0441\u0442\u0440\u0438\u0440\u043e\u0432\u0430\u043d\u043d\u044b\u0445 \u043a\u043e\u043c\u043f\u0430\u043d\u0438\u0439.") :
            `<div style="display:flex;flex-direction:column;gap:10px">${companies.map(c => `
              <div class="card" data-company-id="${c.id}" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
                <div><div style="font-weight:600;font-size:14px">${escapeHtml(c.company_name)}</div><div style="font-size:12px;color:var(--text-tertiary)">${escapeHtml(c.company_website||"\u0441\u0430\u0439\u0442 \u043d\u0435 \u0443\u043a\u0430\u0437\u0430\u043d")}</div></div>
                <div style="display:flex;gap:8px;align-items:center">
                  <span class="pill ${c.company_verification_status==="verified"?"pill-success":c.company_verification_status==="rejected"?"pill-danger":"pill-warning"}">${c.company_verification_status==="verified"?"\u041f\u0440\u043e\u0432\u0435\u0440\u0435\u043d\u0430":c.company_verification_status==="rejected"?"\u041e\u0442\u043a\u043b\u043e\u043d\u0435\u043d\u0430":"\u041d\u0430 \u043f\u0440\u043e\u0432\u0435\u0440\u043a\u0435"}</span>
                  ${c.company_verification_status!=="verified"?'<button class="btn btn-sm btn-primary company-approve">\u041e\u0434\u043e\u0431\u0440\u0438\u0442\u044c</button>':""}
                  ${c.company_verification_status!=="rejected"?'<button class="btn btn-sm btn-ghost company-reject">\u041e\u0442\u043a\u043b\u043e\u043d\u0438\u0442\u044c</button>':""}
                </div></div>`).join("")}</div>`);
        bindCompanyHandlers(campaigns, () => document.querySelector('[data-nav="companies"]').click());
      } else if (key === "campaigns") {
        el.innerHTML = summary + `<h1 style="font-size:22px;font-weight:700;margin:0 0 20px">\u041a\u0430\u043c\u043f\u0430\u043d\u0438\u0438</h1>` +
          (campaigns.length === 0 ? emptyState("\u041a\u0430\u043c\u043f\u0430\u043d\u0438\u0439 \u043f\u043e\u043a\u0430 \u043d\u0435\u0442.") :
            `<div style="display:flex;flex-direction:column;gap:10px">${campaigns.map(c => `
              <div class="card" data-campaign-id="${c.id}" data-status="${c.status}" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
                <div><div style="font-weight:600;font-size:14px">${escapeHtml(c.title)}</div><div style="font-size:12px;color:var(--text-tertiary)">${escapeHtml(c.company_name)} \u00b7 ${c.rate_per_1000} \u20bd/1000 \u00b7 \u0431\u044e\u0434\u0436\u0435\u0442 ${fmtRub(c.budget_total)}</div></div>
                <div style="display:flex;gap:8px;align-items:center">
                  <span class="pill ${CAMPAIGN_STATUS_META[c.status].pill}">${CAMPAIGN_STATUS_META[c.status].label}</span>
                  ${c.status==="pending_review"?'<button class="btn btn-sm btn-primary camp-publish">\u041e\u043f\u0443\u0431\u043b\u0438\u043a\u043e\u0432\u0430\u0442\u044c</button>':""}
                  ${c.status==="active"?'<button class="btn btn-sm btn-ghost camp-pause">\u041f\u0430\u0443\u0437\u0430</button>':""}
                  ${c.status==="paused"?'<button class="btn btn-sm btn-primary camp-resume">\u0412\u043e\u0437\u043e\u0431\u043d\u043e\u0432\u0438\u0442\u044c</button>':""}
                </div></div>`).join("")}</div>`);
        bindCampaignHandlers(() => document.querySelector('[data-nav="campaigns"]').click());
      } else if (key === "billing") {
        el.innerHTML = summary + `<h1 style="font-size:22px;font-weight:700;margin:0 0 20px">\u041e\u043f\u043b\u0430\u0442\u0430 \u043f\u043e\u0434\u043f\u0438\u0441\u043e\u043a</h1>` +
          (billing.length === 0 ? emptyState("\u0417\u0430\u044f\u0432\u043e\u043a \u043d\u0430 \u043e\u043f\u043b\u0430\u0442\u0443 \u043f\u043e\u043a\u0430 \u043d\u0435\u0442.") :
            `<div style="display:flex;flex-direction:column;gap:10px">${billing.map(b => `
              <div class="card" data-billing-id="${b.id}" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
                <div><div style="font-weight:600;font-size:14px">${escapeHtml(b.clipper_name)}</div><div style="font-size:12px;color:var(--text-tertiary);font-family:monospace">${b.tier} \u00b7 ${fmtRub(b.amount)} \u00b7 \u043a\u043e\u0434 ${b.reference_code}</div></div>
                <div style="display:flex;gap:8px;align-items:center">
                  <span class="pill ${b.status==="confirmed"?"pill-success":b.status==="rejected"?"pill-danger":"pill-warning"}">${b.status==="confirmed"?"\u041f\u043e\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043d\u0430":b.status==="rejected"?"\u041e\u0442\u043a\u043b\u043e\u043d\u0435\u043d\u0430":"\u041e\u0436\u0438\u0434\u0430\u0435\u0442"}</span>
                  ${b.status==="pending_payment"?'<button class="btn btn-sm btn-primary bill-confirm">\u041f\u043e\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u044c</button><button class="btn btn-sm btn-ghost bill-reject">\u041e\u0442\u043a\u043b\u043e\u043d\u0438\u0442\u044c</button>':""}
                </div></div>`).join("")}</div>`);
        bindBillingHandlers(billing, () => document.querySelector('[data-nav="billing"]').click());
      } else if (key === "partners") {
        el.innerHTML = summary + `<h1 style="font-size:22px;font-weight:700;margin:0 0 20px">\u041a\u0430\u0442\u0430\u043b\u043e\u0433 \u043f\u0430\u0440\u0442\u043d\u0451\u0440\u043e\u0432</h1>` + partnerManagerHtml(partners);
        bindPartnerManagerHandlers(() => document.querySelector('[data-nav="partners"]').click());
      }
    },
  });
}

function statCard3(label, value, highlight) {
  return `<div class="card" style="padding:16px 18px;${highlight?"border-color:var(--warning)":""}"><div style="font-size:12px;color:var(--text-tertiary);margin-bottom:6px">${label}</div><div style="font-size:20px;font-weight:700;${highlight?"color:var(--warning)":""}">${value}</div></div>`;
}

function bindCompanyHandlers(campaigns, refresh) {
  document.querySelectorAll(".company-approve").forEach(btn => btn.onclick = async () => {
    const id = btn.closest("[data-company-id]").getAttribute("data-company-id");
    await DB.updateProfile(id, { company_verification_status: "verified" });
    const own = campaigns.filter(c => c.company_id === id && c.status === "pending_review");
    for (const c of own) await DB.updateCampaign(c.id, { status: "active" });
    refresh();
  });
  document.querySelectorAll(".company-reject").forEach(btn => btn.onclick = async () => {
    const id = btn.closest("[data-company-id]").getAttribute("data-company-id");
    await DB.updateProfile(id, { company_verification_status: "rejected" });
    refresh();
  });
}
function bindCampaignHandlers(refresh) {
  document.querySelectorAll(".camp-publish, .camp-resume").forEach(btn => btn.onclick = async () => { await DB.updateCampaign(btn.closest("[data-campaign-id]").getAttribute("data-campaign-id"), { status: "active" }); refresh(); });
  document.querySelectorAll(".camp-pause").forEach(btn => btn.onclick = async () => { await DB.updateCampaign(btn.closest("[data-campaign-id]").getAttribute("data-campaign-id"), { status: "paused" }); refresh(); });
}
function bindBillingHandlers(billing, refresh) {
  document.querySelectorAll(".bill-confirm").forEach(btn => btn.onclick = async () => {
    const id = btn.closest("[data-billing-id]").getAttribute("data-billing-id");
    const req = billing.find(b => b.id === id);
    await DB.updateBillingRequest(id, { status: "confirmed", confirmed_at: new Date().toISOString() });
    if (req) await DB.updateProfile(req.clipper_id, { subscription_tier: req.tier });
    refresh();
  });
  document.querySelectorAll(".bill-reject").forEach(btn => btn.onclick = async () => {
    await DB.updateBillingRequest(btn.closest("[data-billing-id]").getAttribute("data-billing-id"), { status: "rejected" });
    refresh();
  });
}

function partnerManagerHtml(partners) {
  return `<button class="btn btn-primary btn-sm" id="partner-toggle-form" style="margin-bottom:16px">\u0414\u043e\u0431\u0430\u0432\u0438\u0442\u044c \u043f\u0430\u0440\u0442\u043d\u0451\u0440\u0430</button>
  <div id="partner-form" class="hidden card grid-2" style="margin-bottom:20px">
    <div class="field"><label>\u041d\u0430\u0437\u0432\u0430\u043d\u0438\u0435</label><input id="pf-name" /></div>
    <div class="field"><label>\u041a\u0430\u0442\u0435\u0433\u043e\u0440\u0438\u044f</label><input id="pf-category" /></div>
    <div class="field"><label>\u041a\u043e\u043d\u0442\u0430\u043a\u0442</label><input id="pf-contact" /></div>
    <div class="field"><label>\u0421\u0442\u0430\u0432\u043a\u0430</label><input id="pf-pay" /></div>
    <div class="field"><label>\u041c\u0438\u043d. \u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440\u044b</label><input id="pf-minviews" /></div>
    <div class="field"><label>\u0412\u044b\u043f\u043b\u0430\u0442\u0430</label><input id="pf-payout" /></div>
    <div class="field" style="grid-column:1/-1"><label>\u041e\u043f\u0438\u0441\u0430\u043d\u0438\u0435</label><textarea id="pf-desc" rows="2"></textarea></div>
    <button class="btn btn-primary" id="pf-save" style="grid-column:1/-1">\u0421\u043e\u0445\u0440\u0430\u043d\u0438\u0442\u044c</button>
  </div>
  <div style="display:flex;flex-direction:column;gap:10px">${partners.map(p => `
    <div class="card" data-partner-id="${p.id}" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
      <div><span style="font-weight:600">${escapeHtml(p.name)}</span> <span style="color:var(--text-tertiary)">\u00b7 ${escapeHtml(p.category)}</span></div>
      <button class="btn btn-sm btn-ghost partner-delete" style="color:var(--danger)">\u0443\u0434\u0430\u043b\u0438\u0442\u044c</button></div>`).join("")}</div>`;
}
function bindPartnerManagerHandlers(refresh) {
  document.getElementById("partner-toggle-form").onclick = () => document.getElementById("partner-form").classList.toggle("hidden");
  document.getElementById("pf-save").onclick = async () => {
    const name = document.getElementById("pf-name").value.trim();
    const contact = document.getElementById("pf-contact").value.trim();
    if (!name || !contact) return;
    await DB.addPartner({
      name, category: document.getElementById("pf-category").value.trim() || "\u0411\u0435\u0437 \u043a\u0430\u0442\u0435\u0433\u043e\u0440\u0438\u0438", contact_channel: contact,
      pay_range: document.getElementById("pf-pay").value.trim() || "\u041d\u0435 \u0443\u043a\u0430\u0437\u0430\u043d\u043e",
      min_views_requirement: document.getElementById("pf-minviews").value.trim() || "\u041d\u0435 \u0443\u043a\u0430\u0437\u0430\u043d\u043e",
      payout_schedule: document.getElementById("pf-payout").value.trim() || "\u041d\u0435 \u0443\u043a\u0430\u0437\u0430\u043d\u043e",
      description: document.getElementById("pf-desc").value.trim(), verified: true,
    });
    refresh();
  };
  document.querySelectorAll(".partner-delete").forEach(btn => btn.onclick = async () => { await DB.deletePartner(btn.closest("[data-partner-id]").getAttribute("data-partner-id")); refresh(); });
}

function renderProfileSettings(el, profile, role) {
  el.innerHTML = `<div style="max-width:440px">
    <h1 style="font-size:22px;font-weight:700;margin:0 0 20px">\u041d\u0430\u0441\u0442\u0440\u043e\u0439\u043a\u0438</h1>
    ${role === "company" ? `
      <div class="field"><label>\u041d\u0430\u0437\u0432\u0430\u043d\u0438\u0435 \u043a\u043e\u043c\u043f\u0430\u043d\u0438\u0438</label><input id="ps-company" value="${escapeHtml(profile.company_name||"")}" /></div>
      <div class="field"><label>\u0421\u0430\u0439\u0442</label><input id="ps-site" value="${escapeHtml(profile.company_website||"")}" /></div>` :
      `<div class="field"><label>\u0418\u043c\u044f</label><input id="ps-name" value="${escapeHtml(profile.display_name||"")}" /></div>`}
    <div id="ps-saved" class="hidden" style="color:var(--success);font-size:12.5px;margin-top:8px">\u0421\u043e\u0445\u0440\u0430\u043d\u0435\u043d\u043e</div>
    <button class="btn btn-primary" id="ps-save" style="margin-top:14px">\u0421\u043e\u0445\u0440\u0430\u043d\u0438\u0442\u044c</button>
    <p style="font-size:12px;color:var(--text-tertiary);margin-top:18px">\u0421\u043c\u0435\u043d\u0430 \u043f\u0430\u0440\u043e\u043b\u044f \u2014 \u0432 Supabase Auth \u0438\u043b\u0438 \u0447\u0435\u0440\u0435\u0437 \u00ab\u0437\u0430\u0431\u044b\u043b\u0438 \u043f\u0430\u0440\u043e\u043b\u044c\u00bb \u043d\u0430 \u044d\u043a\u0440\u0430\u043d\u0435 \u0432\u0445\u043e\u0434\u0430 (Supabase \u043e\u0442\u043f\u0440\u0430\u0432\u0438\u0442 \u0441\u0441\u044b\u043b\u043a\u0443 \u043d\u0430 \u043f\u043e\u0447\u0442\u0443).</p>
  </div>`;
  document.getElementById("ps-save").onclick = async () => {
    const patch = role === "company"
      ? { company_name: document.getElementById("ps-company").value.trim(), company_website: document.getElementById("ps-site").value.trim() }
      : { display_name: document.getElementById("ps-name").value.trim() };
    await DB.updateProfile(profile.id, patch);
    Object.assign(profile, patch);
    document.getElementById("ps-saved").classList.remove("hidden");
  };
}
