// Small shared UI helpers: inline SVG icons (no icon font, no emoji),
// and a few repeated render fragments.
const Icon = {
  logo: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="20" height="20" rx="6" fill="#4a7dff"/><path d="M9 7.5v9l8-4.5-8-4.5z" fill="#0b0c0e"/></svg>`,
  home: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 11.5L12 4l8 7.5"/><path d="M6 10v9a1 1 0 001 1h3v-6h4v6h3a1 1 0 001-1v-9"/></svg>`,
  grid: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="3.5" width="7" height="7" rx="1.2"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.2"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.2"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.2"/></svg>`,
  clip: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18"/></svg>`,
  users: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3"/><path d="M2.5 20c.8-3.5 3.5-5.5 6.5-5.5s5.7 2 6.5 5.5"/></svg>`,
  card: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M2.5 9.5h19"/></svg>`,
  gear: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v2.3M12 18.2v2.3M4.9 6.9l1.6 1.6M17.5 15.5l1.6 1.6M3.5 12h2.3M18.2 12h2.3M4.9 17.1l1.6-1.6M17.5 8.5l1.6-1.6"/></svg>`,
  logout: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>`,
  menu: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>`,
  shield: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/></svg>`,
  bolt: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M13 3L5 13.5h5.5L10.5 21l8-10.5H13L13 3z"/></svg>`,
};

function escapeHtml(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function fmtRub(n) { return (Number(n) || 0).toLocaleString("ru-RU") + " \u20BD"; }
function fmtDate(ts) { return new Date(ts).toLocaleDateString("ru-RU"); }

function emptyState(text) {
  return `<div style="padding:48px 0;text-align:center;color:var(--text-tertiary);font-size:14px">${escapeHtml(text)}</div>`;
}
function skeletonBlock(h) {
  return `<div class="skeleton" style="height:${h || 60}px;margin-bottom:10px"></div>`;
}

const CAMPAIGN_STATUS_META = {
  pending_review: { label: "\u041d\u0430 \u043f\u0440\u043e\u0432\u0435\u0440\u043a\u0435", pill: "pill-warning" },
  active: { label: "\u0410\u043a\u0442\u0438\u0432\u043d\u0430", pill: "pill-success" },
  paused: { label: "\u041d\u0430 \u043f\u0430\u0443\u0437\u0435", pill: "" },
  completed: { label: "\u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043d\u0430", pill: "pill-info" },
  rejected: { label: "\u041e\u0442\u043a\u043b\u043e\u043d\u0435\u043d\u0430", pill: "pill-danger" },
};
const CLIP_STATUS_META = {
  pending_moderation: { label: "\u041d\u0430 \u043c\u043e\u0434\u0435\u0440\u0430\u0446\u0438\u0438", pill: "pill-warning" },
  approved: { label: "\u041e\u0434\u043e\u0431\u0440\u0435\u043d", pill: "pill-info" },
  rejected: { label: "\u041e\u0442\u043a\u043b\u043e\u043d\u0451\u043d", pill: "pill-danger" },
  paid: { label: "\u0412\u044b\u043f\u043b\u0430\u0447\u0435\u043d\u043e", pill: "pill-success" },
};

function campaignCard(c, actionHtml) {
  const pct = c.budget_total > 0 ? Math.min(100, (c.budget_spent / c.budget_total) * 100) : 0;
  const remaining = Math.max(0, c.budget_total - c.budget_spent);
  const meta = CAMPAIGN_STATUS_META[c.status] || {};
  return `
  <div class="card fade-in">
    <div style="display:flex;justify-content:space-between;gap:10px;margin-bottom:10px">
      <div>
        <div style="font-weight:700;font-size:16px">${escapeHtml(c.title)}</div>
        <div style="font-size:12px;color:var(--text-tertiary);margin-top:2px">${escapeHtml(c.company_name)} \u00b7 ${escapeHtml(c.category)}</div>
      </div>
      <span class="pill ${meta.pill}">${meta.label || c.status}</span>
    </div>
    <p style="font-size:13px;color:var(--text-secondary);line-height:1.55;margin:0 0 14px">${escapeHtml(c.description)}</p>
    <div style="display:flex;gap:18px;margin-bottom:14px;flex-wrap:wrap">
      <div><div style="font-size:11px;color:var(--text-tertiary)">\u0421\u0442\u0430\u0432\u043a\u0430</div><div style="font-size:13px;font-weight:600;margin-top:2px">${c.rate_per_1000} \u20bd / 1000</div></div>
      <div><div style="font-size:11px;color:var(--text-tertiary)">\u041c\u0438\u043d. \u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440\u044b</div><div style="font-size:13px;font-weight:600;margin-top:2px">${(c.min_views||0).toLocaleString("ru-RU")}</div></div>
      <div><div style="font-size:11px;color:var(--text-tertiary)">\u041f\u043b\u0430\u0442\u0444\u043e\u0440\u043c\u044b</div><div style="font-size:13px;font-weight:600;margin-top:2px">${(c.platforms||[]).join(", ")}</div></div>
    </div>
    <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-tertiary);margin-bottom:6px">
      <span>\u0411\u044e\u0434\u0436\u0435\u0442: ${fmtRub(remaining)} \u043e\u0441\u0442\u0430\u043b\u043e\u0441\u044c \u0438\u0437 ${fmtRub(c.budget_total)}</span><span>${pct.toFixed(0)}%</span>
    </div>
    <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
    ${c.requirements ? `<div style="margin-top:14px;font-size:12px;color:var(--text-secondary);background:var(--surface-1);padding:10px 12px;border-radius:var(--r-sm)"><strong style="color:var(--text-primary)">\u0422\u0440\u0435\u0431\u043e\u0432\u0430\u043d\u0438\u044f: </strong>${escapeHtml(c.requirements)}</div>` : ""}
    ${actionHtml || ""}
  </div>`;
}
