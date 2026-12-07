// Thin wrapper around the Supabase JS client (loaded from CDN in index.html).
window.sb = null;

function initSupabase() {
  const cfg = window.CLIPHUB_CONFIG;
  if (!cfg || cfg.SUPABASE_URL.startsWith("PASTE_")) {
    document.getElementById("config-warning").classList.remove("hidden");
    return null;
  }
  window.sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  return window.sb;
}
