// Shared authenticated-app shell: desktop sidebar, mobile top bar + bottom
// tab bar + "more" sheet. `navItems` = [{key,label,icon,badge}]. `render`
// is called with the content container element whenever a section changes.
function mountShell({ profile, navItems, onLogout, onSettings, renderSection }) {
  const root = document.getElementById("app");
  const roleLabel = { company: "\u041a\u043e\u043c\u043f\u0430\u043d\u0438\u044f", admin: "\u0410\u0434\u043c\u0438\u043d\u0438\u0441\u0442\u0440\u0430\u0442\u043e\u0440", clipper: "\u041a\u043b\u0438\u043f\u043f\u0435\u0440" }[profile.role] || "";
  let active = navItems[0].key;
  let settingsActive = false;

  function navHtml(isMobileSheet) {
    return navItems.map((item) => `
      <button class="nav-item ${active === item.key && !settingsActive ? "active" : ""}" data-nav="${item.key}">
        <span style="display:flex;align-items:center;gap:10px">${Icon[item.icon]}${item.label}</span>
        ${item.badge ? `<span class="badge">${item.badge}</span>` : ""}
      </button>`).join("");
  }

  root.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar desktop-only">
        <div style="display:flex;align-items:center;gap:9px;padding:4px 8px 20px">${Icon.logo}<span style="font-weight:700;font-size:15px">ClipHub</span></div>
        <div style="font-size:11px;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:.04em;padding:0 10px 8px">${roleLabel}</div>
        <nav style="display:flex;flex-direction:column;gap:2px;flex:1" id="sidebar-nav">${navHtml(false)}</nav>
        <div style="border-top:1px solid var(--border);padding-top:10px">
          <button class="nav-item" id="sidebar-settings">${Icon.gear}\u041d\u0430\u0441\u0442\u0440\u043e\u0439\u043a\u0438</button>
          <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 10px 2px">
            <div style="min-width:0">
              <div style="font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(profile.display_name || profile.company_name)}</div>
            </div>
            <button id="sidebar-logout" style="background:none;border:none;color:var(--text-tertiary);cursor:pointer;display:flex">${Icon.logout}</button>
          </div>
        </div>
      </aside>

      <header class="topbar-mobile mobile-only">
        <div style="display:flex;align-items:center;gap:8px">${Icon.logo}<span style="font-weight:700;font-size:15px">ClipHub</span></div>
        <button id="mobile-menu-btn" style="background:var(--surface-2);border:1px solid var(--border);border-radius:var(--r-sm);padding:9px;display:flex;color:var(--text-secondary)">${Icon.menu}</button>
      </header>

      <nav class="bottom-nav mobile-only" id="bottom-nav">
        ${navItems.slice(0, 4).map((item) => `
          <button data-nav="${item.key}" class="${active === item.key && !settingsActive ? "active" : ""}">
            ${Icon[item.icon]}<span>${item.label}</span>
          </button>`).join("")}
      </nav>

      <main class="app-main"><div id="section-root"></div></main>
    </div>
  `;

  function setActive(key) {
    active = key;
    settingsActive = false;
    document.getElementById("sidebar-nav").innerHTML = navHtml(false);
    document.getElementById("bottom-nav").innerHTML = navItems.slice(0, 4).map((item) => `
      <button data-nav="${item.key}" class="${active === item.key ? "active" : ""}">${Icon[item.icon]}<span>${item.label}</span></button>`).join("");
    bindNav();
    renderSection(document.getElementById("section-root"), active);
  }

  function bindNav() {
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.onclick = () => setActive(btn.getAttribute("data-nav"));
    });
    document.getElementById("sidebar-logout").onclick = onLogout;
    document.getElementById("sidebar-settings").onclick = () => {
      settingsActive = true;
      document.getElementById("sidebar-nav").innerHTML = navHtml(true);
      bindNav();
      onSettings(document.getElementById("section-root"));
    };
    const menuBtn = document.getElementById("mobile-menu-btn");
    if (menuBtn) menuBtn.onclick = () => openMobileSheet();
  }

  function openMobileSheet() {
    const sheet = document.createElement("div");
    sheet.className = "modal-backdrop";
    sheet.innerHTML = `
      <div class="modal-box" style="position:absolute;bottom:0;left:0;right:0;width:100%;max-width:none;border-radius:20px 20px 0 0;margin:0">
        <div style="width:36px;height:4px;border-radius:999px;background:var(--border);margin:0 auto 18px"></div>
        <div style="font-size:13px;font-weight:600">${escapeHtml(profile.display_name || profile.company_name)}</div>
        <div style="font-size:12px;color:var(--text-tertiary);margin-bottom:18px">${roleLabel}</div>
        ${navItems.slice(4).map((item) => `<button data-sheet-nav="${item.key}" style="display:flex;justify-content:space-between;width:100%;background:none;border:none;padding:13px 4px;color:var(--text-primary);font-size:15px"><span style="display:flex;gap:12px;align-items:center">${Icon[item.icon]}${item.label}</span>${item.badge ? `<span class="badge">${item.badge}</span>` : ""}</button>`).join("")}
        <button id="sheet-settings" style="display:flex;gap:12px;align-items:center;width:100%;background:none;border:none;padding:13px 4px;color:var(--text-primary);font-size:15px">${Icon.gear}\u041d\u0430\u0441\u0442\u0440\u043e\u0439\u043a\u0438</button>
        <div style="height:1px;background:var(--border);margin:10px 0"></div>
        <button id="sheet-logout" style="display:flex;gap:12px;align-items:center;width:100%;background:none;border:none;padding:13px 4px;color:var(--danger);font-size:15px">${Icon.logout}\u0412\u044b\u0439\u0442\u0438</button>
      </div>`;
    document.body.appendChild(sheet);
    sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.remove(); });
    sheet.querySelectorAll("[data-sheet-nav]").forEach((btn) => {
      btn.onclick = () => { setActive(btn.getAttribute("data-sheet-nav")); sheet.remove(); };
    });
    sheet.querySelector("#sheet-settings").onclick = () => { sheet.remove(); document.getElementById("sidebar-settings").click(); };
    sheet.querySelector("#sheet-logout").onclick = onLogout;
  }

  bindNav();
  renderSection(document.getElementById("section-root"), active);
}
