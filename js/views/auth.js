// Auth view: register / login, real Supabase Auth. Google/Discord buttons
// are shown disabled — Supabase supports real OAuth, but it requires the
// user to configure the provider in their own Supabase project first, so
// we don't pretend it already works.
function renderAuthView(initialRole) {
  const root = document.getElementById("app");
  let mode = "register";
  let role = initialRole || "clipper";

  function paint() {
    root.innerHTML = `
      <div class="auth-shell" style="min-height:100vh;display:grid;grid-template-columns:1fr 1fr">
        <div class="auth-form-col" style="display:flex;flex-direction:column;justify-content:center;padding:48px 64px">
          <div style="max-width:380px;width:100%;margin:0 auto">
            <button id="back-home" style="background:none;border:none;color:var(--text-secondary);font-size:13px;cursor:pointer;padding:0;margin-bottom:32px">\u2190 \u041d\u0430 \u0433\u043b\u0430\u0432\u043d\u0443\u044e</button>
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:28px">${Icon.logo}<span style="font-weight:700;font-size:17px">ClipHub</span></div>

            <div style="display:flex;gap:6px;margin-bottom:24px;background:var(--surface-2);border-radius:var(--r-sm);padding:4px">
              <button id="tab-register" class="btn-sm" style="flex:1;border:none;border-radius:6px;padding:8px 0;cursor:pointer;${mode==="register" ? "background:var(--surface-1);color:var(--text-primary);font-weight:600" : "background:transparent;color:var(--text-tertiary)"}">\u0420\u0435\u0433\u0438\u0441\u0442\u0440\u0430\u0446\u0438\u044f</button>
              <button id="tab-login" class="btn-sm" style="flex:1;border:none;border-radius:6px;padding:8px 0;cursor:pointer;${mode==="login" ? "background:var(--surface-1);color:var(--text-primary);font-weight:600" : "background:transparent;color:var(--text-tertiary)"}">\u0412\u0445\u043e\u0434</button>
            </div>

            ${mode === "register" ? `
            <div style="display:flex;gap:8px;margin-bottom:20px">
              <button id="role-clipper" style="flex:1;border-radius:var(--r-sm);padding:9px 0;font-size:13px;cursor:pointer;${role==="clipper" ? "background:var(--accent);color:#fff;border:none;font-weight:600" : "background:var(--surface-2);color:var(--text-secondary);border:1px solid var(--border)"}">\u042f \u043a\u043b\u0438\u043f\u043f\u0435\u0440</button>
              <button id="role-company" style="flex:1;border-radius:var(--r-sm);padding:9px 0;font-size:13px;cursor:pointer;${role==="company" ? "background:var(--accent);color:#fff;border:none;font-weight:600" : "background:var(--surface-2);color:var(--text-secondary);border:1px solid var(--border)"}">\u042f \u043a\u043e\u043c\u043f\u0430\u043d\u0438\u044f</button>
            </div>` : ""}

            <form id="auth-form">
              ${mode === "register" ? `<div class="field"><label>\u0418\u043c\u044f</label><input id="f-name" placeholder="\u041a\u0430\u043a \u043a \u0442\u0435\u0431\u0435 \u043e\u0431\u0440\u0430\u0449\u0430\u0442\u044c\u0441\u044f" /></div>` : ""}
              ${mode === "register" && role === "company" ? `
                <div class="field"><label>\u041d\u0430\u0437\u0432\u0430\u043d\u0438\u0435 \u043a\u043e\u043c\u043f\u0430\u043d\u0438\u0438</label><input id="f-company" placeholder="\u041e\u041e\u041e \u00ab\u041f\u0440\u0438\u043c\u0435\u0440\u00bb" /></div>
                <div class="field"><label>\u0421\u0430\u0439\u0442 (\u043d\u0435\u043e\u0431\u044f\u0437\u0430\u0442\u0435\u043b\u044c\u043d\u043e)</label><input id="f-site" placeholder="https://" /></div>` : ""}
              <div class="field"><label>Email</label><input id="f-email" type="email" placeholder="you@mail.ru" /></div>
              <div class="field"><label>\u041f\u0430\u0440\u043e\u043b\u044c</label><input id="f-password" type="password" placeholder="\u041c\u0438\u043d\u0438\u043c\u0443\u043c 6 \u0441\u0438\u043c\u0432\u043e\u043b\u043e\u0432" /></div>
              <div id="auth-error" class="hidden" style="color:var(--danger);background:var(--danger-wash);padding:8px 12px;border-radius:var(--r-sm);font-size:13px;margin-bottom:14px"></div>
              <button type="submit" class="btn btn-primary" style="width:100%" id="auth-submit">${mode === "register" ? "\u0421\u043e\u0437\u0434\u0430\u0442\u044c \u0430\u043a\u043a\u0430\u0443\u043d\u0442" : "\u0412\u043e\u0439\u0442\u0438"}</button>
            </form>

            <div style="display:flex;align-items:center;gap:10px;margin:20px 0">
              <div style="flex:1;height:1px;background:var(--border)"></div><span style="font-size:12px;color:var(--text-tertiary)">\u0438\u043b\u0438</span><div style="flex:1;height:1px;background:var(--border)"></div>
            </div>
            <button disabled class="btn btn-ghost" style="width:100%;cursor:not-allowed;color:var(--text-tertiary)" title="\u041d\u0430\u0441\u0442\u0440\u0430\u0438\u0432\u0430\u0435\u0442\u0441\u044f \u0432 Supabase Auth Providers \u2014 \u043f\u043e\u043a\u0430 \u043d\u0435 \u043f\u043e\u0434\u043a\u043b\u044e\u0447\u0435\u043d">\u0412\u043e\u0439\u0442\u0438 \u0447\u0435\u0440\u0435\u0437 Google \u2014 \u043d\u0430\u0441\u0442\u0440\u043e\u0439\u0442\u0435 \u0432 Supabase</button>
          </div>
        </div>
        <div class="desktop-only" style="background:var(--surface-1);border-left:1px solid var(--border);display:flex;flex-direction:column;justify-content:center;padding:48px 64px">
          <div style="font-size:12px;color:var(--accent);margin-bottom:12px;font-weight:600">${role === "company" ? "\u0414\u043b\u044f \u043a\u043e\u043c\u043f\u0430\u043d\u0438\u0439" : "\u0414\u043b\u044f \u043a\u043b\u0438\u043f\u043f\u0435\u0440\u043e\u0432"}</div>
          <h2 style="font-size:28px;font-weight:700;line-height:1.2;margin:0 0 16px">${role === "company" ? "\u0417\u0430\u043f\u0443\u0441\u043a\u0430\u0439 \u043a\u0430\u043c\u043f\u0430\u043d\u0438\u044e \u0438 \u043f\u043b\u0430\u0442\u0438 \u0442\u043e\u043b\u044c\u043a\u043e \u0437\u0430 \u0440\u0435\u0437\u0443\u043b\u044c\u0442\u0430\u0442." : "\u041f\u043e\u043b\u0443\u0447\u0430\u0439 \u0434\u0435\u043d\u044c\u0433\u0438 \u0437\u0430 \u043a\u0430\u0436\u0434\u044b\u0439 \u043f\u043e\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0451\u043d\u043d\u044b\u0439 \u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440."}</h2>
        </div>
      </div>
    `;
    bind();
  }

  function bind() {
    document.getElementById("back-home").onclick = () => { location.hash = "#/"; };
    document.getElementById("tab-register").onclick = () => { mode = "register"; paint(); };
    document.getElementById("tab-login").onclick = () => { mode = "login"; paint(); };
    const rc = document.getElementById("role-clipper");
    const rco = document.getElementById("role-company");
    if (rc) rc.onclick = () => { role = "clipper"; paint(); };
    if (rco) rco.onclick = () => { role = "company"; paint(); };

    document.getElementById("auth-form").onsubmit = async (e) => {
      e.preventDefault();
      const email = document.getElementById("f-email").value.trim();
      const password = document.getElementById("f-password").value.trim();
      const errBox = document.getElementById("auth-error");
      errBox.classList.add("hidden");
      const btn = document.getElementById("auth-submit");
      btn.disabled = true; btn.textContent = "\u041f\u043e\u0434\u043e\u0436\u0434\u0438\u0442\u0435\u2026";
      try {
        if (!email || !password) throw new Error("\u0423\u043a\u0430\u0436\u0438 email \u0438 \u043f\u0430\u0440\u043e\u043b\u044c.");
        if (mode === "register") {
          const name = document.getElementById("f-name").value.trim();
          if (!name) throw new Error("\u0443\u043a\u0430\u0436\u0438 \u0438\u043c\u044f.");
          const companyName = role === "company" ? document.getElementById("f-company").value.trim() : "";
          const companyWebsite = role === "company" ? document.getElementById("f-site").value.trim() : "";
          if (role === "company" && !companyName) throw new Error("\u0443\u043a\u0430\u0436\u0438 \u043d\u0430\u0437\u0432\u0430\u043d\u0438\u0435 \u043a\u043e\u043c\u043f\u0430\u043d\u0438\u0438.");
          await Auth.signUp({ email, password, role, displayName: name, companyName, companyWebsite });
          await Auth.signIn({ email, password });
        } else {
          await Auth.signIn({ email, password });
        }
        await boot();
      } catch (err) {
        errBox.textContent = err.message || "\u0421\u043a\u0435 \u043f\u043e\u0448\u043b\u043e \u043d\u0435 \u0442\u0430\u043a, \u043f\u043e\u043f\u0440\u043e\u0431\u0443\u0439 \u0441\u043d\u043e\u0432\u0430.";
        errBox.classList.remove("hidden");
        btn.disabled = false; btn.textContent = mode === "register" ? "\u0421\u043e\u0437\u0434\u0430\u0442\u044c \u0430\u043a\u043a\u0430\u0443\u043d\u0442" : "\u0412\u043e\u0439\u0442\u0438";
      }
    };
  }

  paint();
}
