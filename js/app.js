// Router + boot sequence.
async function boot() {
  const client = window.sb || initSupabase();
  if (!client) return; // config.js not filled in yet — warning banner is shown instead.

  const profile = await Auth.getCurrentProfile();
  const hash = location.hash || "#/";

  if (!profile) {
    if (hash.startsWith("#/auth")) {
      renderAuthView(hash.endsWith("company") ? "company" : "clipper");
    } else {
      renderLanding();
    }
    return;
  }

  if (profile.role === "company") renderCompanyDashboard(profile);
  else if (profile.role === "admin") renderAdminDashboard(profile);
  else renderClipperDashboard(profile);
}

window.addEventListener("hashchange", boot);
window.addEventListener("DOMContentLoaded", boot);
