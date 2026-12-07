// Landing / marketing view — Apple-style big type + browser-chrome preview.
function renderLanding() {
  const root = document.getElementById("app");
  root.innerHTML = `
    <div style="min-height:100vh">
      <header style="display:flex;align-items:center;justify-content:space-between;padding:18px 32px;border-bottom:1px solid var(--border);position:sticky;top:0;background:rgba(11,12,14,.85);backdrop-filter:blur(10px);z-index:10">
        <div style="display:flex;align-items:center;gap:9px">${Icon.logo}<span style="font-weight:700;font-size:16px">ClipHub</span></div>
        <div style="display:flex;gap:10px">
          <button class="btn btn-ghost btn-sm" id="land-login">\u0412\u043e\u0439\u0442\u0438</button>
          <button class="btn btn-primary btn-sm" id="land-start">\u041d\u0430\u0447\u0430\u0442\u044c \u0431\u0435\u0441\u043f\u043b\u0430\u0442\u043d\u043e</button>
        </div>
      </header>

      <section class="container fade-in" style="padding:96px 0 0;max-width:820px;text-align:center">
        <div style="font-size:13px;color:var(--accent);font-weight:600;margin-bottom:18px">\u041a\u043b\u0438\u043f\u044b \u00b7 \u041a\u0430\u043c\u043f\u0430\u043d\u0438\u0438 \u00b7 \u0412\u044b\u043f\u043b\u0430\u0442\u044b</div>
        <h1 style="font-size:clamp(36px,6vw,64px);font-weight:700;line-height:1.05;margin:0 0 22px;letter-spacing:-.025em">
          \u0417\u0430\u0440\u0430\u0431\u0430\u0442\u044b\u0432\u0430\u0439 \u043d\u0430 \u043a\u043b\u0438\u043f\u0430\u0445.<br/><span style="color:var(--text-tertiary)">\u041f\u043b\u0430\u0442\u0438\u043c \u0442\u043e\u043b\u044c\u043a\u043e \u0437\u0430 \u0440\u0435\u0430\u043b\u044c\u043d\u044b\u0435 \u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440\u044b.</span>
        </h1>
        <p style="font-size:17px;color:var(--text-secondary);line-height:1.6;max-width:540px;margin:0 auto 32px">
          \u041a\u043e\u043c\u043f\u0430\u043d\u0438\u0438 \u0440\u0430\u0437\u043c\u0435\u0449\u0430\u044e\u0442 \u043a\u0430\u043c\u043f\u0430\u043d\u0438\u0438 \u0441\u043e \u0441\u0432\u043e\u0438\u043c \u0431\u044e\u0434\u0436\u0435\u0442\u043e\u043c, \u0430 \u043a\u043b\u0438\u043f\u043f\u0435\u0440\u044b \u043f\u0443\u0431\u043b\u0438\u043a\u0443\u044e\u0442 \u0440\u043e\u043b\u0438\u043a\u0438 \u0432 TikTok, VK \u041a\u043b\u0438\u043f\u0430\u0445, Shorts \u0438 Reels \u2014 \u0438 \u043f\u043e\u043b\u0443\u0447\u0430\u044e\u0442 \u043e\u043f\u043b\u0430\u0442\u0443 \u0437\u0430 \u043a\u0430\u0436\u0434\u044b\u0439 \u043f\u043e\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0451\u043d\u043d\u044b\u0439 \u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440.
        </p>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-bottom:60px">
          <button class="btn btn-primary" id="land-clipper">\u042f \u043a\u043b\u0438\u043f\u043f\u0435\u0440</button>
          <button class="btn btn-ghost" id="land-company">\u042f \u043a\u043e\u043c\u043f\u0430\u043d\u0438\u044f</button>
        </div>
      </section>

      <section class="container" style="padding-bottom:80px;max-width:1040px">
        <div class="card" style="padding:0;overflow:hidden">
          <div style="display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--border);background:var(--surface-1)">
            <span style="width:9px;height:9px;border-radius:50%;background:#4a4b50"></span><span style="width:9px;height:9px;border-radius:50%;background:#4a4b50"></span><span style="width:9px;height:9px;border-radius:50%;background:#4a4b50"></span>
            <div style="margin-left:10px;font-size:11.5px;color:var(--text-tertiary);background:var(--bg);border:1px solid var(--border);border-radius:999px;padding:3px 12px">cliphub.ru/dashboard</div>
          </div>
          <div style="padding:18px" class="grid-2">
            ${[["NovaVPN \u00d7 ClipHub","180 \u20bd / 1000 \u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440\u043e\u0432",65000,120000],["OrbitGames \u00d7 ClipHub","140 \u20bd / 1000 \u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440\u043e\u0432",12000,80000]].map(([name,rate,spent,total]) => {
              const pct = (spent/total*100).toFixed(0);
              return `<div style="border:1px solid var(--border);border-radius:var(--r-md);padding:14px;background:var(--surface-1)">
                <div style="display:flex;justify-content:space-between;margin-bottom:8px"><span style="font-weight:600;font-size:13.5px">${name}</span><span class="pill pill-success">\u041e\u0442\u043a\u0440\u044b\u0442\u0430</span></div>
                <div style="font-size:12.5px;color:var(--text-secondary);margin-bottom:10px">${rate}</div>
                <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text-tertiary);margin-bottom:4px"><span>${spent.toLocaleString("ru-RU")} \u20bd \u0438\u0437 ${total.toLocaleString("ru-RU")} \u20bd</span><span>${pct}%</span></div>
                <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
              </div>`;
            }).join("")}
          </div>
        </div>
      </section>

      <section class="container" style="padding-bottom:80px;max-width:1040px;text-align:center">
        <h2 style="font-size:30px;font-weight:700;margin:0 0 12px">\u041e\u0442 \u0440\u0435\u0433\u0438\u0441\u0442\u0440\u0430\u0446\u0438\u0438 \u0434\u043e \u043f\u0435\u0440\u0432\u043e\u0439 \u0432\u044b\u043f\u043b\u0430\u0442\u044b</h2>
        <p style="color:var(--text-secondary);margin:0 auto 36px;max-width:460px">\u0411\u0435\u0437 \u0434\u043e\u0433\u043e\u0432\u043e\u0440\u043e\u0432 \u043d\u0430 \u0441\u0442\u0430\u0440\u0442\u0435 \u0438 \u0431\u0435\u0437 \u0441\u043a\u0440\u044b\u0442\u044b\u0445 \u0443\u0441\u043b\u043e\u0432\u0438\u0439.</p>
        <div class="grid-3" style="text-align:left">
          ${[["\u0412\u044b\u0431\u0435\u0440\u0438 \u043a\u0430\u043c\u043f\u0430\u043d\u0438\u044e","\u0421\u0442\u0430\u0432\u043a\u0430, \u0442\u0440\u0435\u0431\u043e\u0432\u0430\u043d\u0438\u044f \u0438 \u043e\u0441\u0442\u0430\u0442\u043e\u043a \u0431\u044e\u0434\u0436\u0435\u0442\u0430 \u0432\u0438\u0434\u043d\u044b \u0441\u0440\u0430\u0437\u0443."],["\u041f\u0443\u0431\u043b\u0438\u043a\u0443\u0439 \u0438 \u0441\u043b\u0435\u0434\u0438","\u0421\u0442\u0430\u0442\u0443\u0441 \u043c\u043e\u0434\u0435\u0440\u0430\u0446\u0438\u0438 \u0438 \u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440\u044b \u0432 \u043b\u0438\u0447\u043d\u043e\u043c \u043a\u0430\u0431\u0438\u043d\u0435\u0442\u0435."],["\u041f\u043e\u043b\u0443\u0447\u0430\u0439 \u043e\u043f\u043b\u0430\u0442\u0443","\u041f\u043b\u0430\u0442\u0444\u043e\u0440\u043c\u0430 \u0431\u0435\u0440\u0451\u0442 9% \u0441 \u043f\u043e\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0451\u043d\u043d\u043e\u0439 \u0441\u0443\u043c\u043c\u044b."]].map(([t,d],i) => `
            <div class="card"><div style="font-size:12px;color:var(--text-tertiary);margin-bottom:6px">\u0428\u0430\u0433 ${i+1}</div><h3 style="font-size:16px;font-weight:600;margin:0 0 8px">${t}</h3><p style="font-size:13.5px;color:var(--text-secondary);line-height:1.6;margin:0">${d}</p></div>`).join("")}
        </div>
      </section>

      <footer style="padding:32px;border-top:1px solid var(--border);text-align:center;color:var(--text-tertiary);font-size:12.5px">
        ClipHub \u2014 \u043f\u043b\u0430\u0442\u0444\u043e\u0440\u043c\u0430 \u043a\u043b\u0438\u043f\u043f\u0438\u043d\u0433\u0430. \u0417\u0430\u043f\u0443\u0441\u043a\u0430\u0435\u0442\u0441\u044f \u043d\u0430 Supabase (\u0431\u0435\u0441\u043f\u043b\u0430\u0442\u043d\u044b\u0439 \u0442\u0430\u0440\u0438\u0444) \u0438 \u0445\u043e\u0441\u0442\u0438\u0442\u0441\u044f \u043d\u0430 GitHub Pages.
      </footer>
    </div>
  `;
  const go = (role) => { location.hash = role === "company" ? "#/auth/company" : "#/auth/clipper"; };
  document.getElementById("land-login").onclick = () => go("clipper");
  document.getElementById("land-start").onclick = () => go("clipper");
  document.getElementById("land-clipper").onclick = () => go("clipper");
  document.getElementById("land-company").onclick = () => go("company");
}
