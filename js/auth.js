// Auth: wraps Supabase Auth (real email+password, not a toy hash) and
// keeps the matching row in public.profiles in sync.
const Auth = {
  async signUp({ email, password, role, displayName, companyName, companyWebsite }) {
    const { data, error } = await window.sb.auth.signUp({ email, password });
    if (error) throw error;
    const userId = data.user && data.user.id;
    if (!userId) throw new Error("Регистрация не вернула пользователя — проверь почту для подтверждения, если включена верификация email.");
    const profile = {
      id: userId,
      role,
      display_name: displayName,
      company_name: role === "company" ? companyName : null,
      company_website: role === "company" ? companyWebsite : null,
      company_verification_status: role === "company" ? "pending" : null,
      subscription_tier: role === "clipper" ? "FREE" : null,
    };
    const { error: profErr } = await window.sb.from("profiles").insert(profile);
    if (profErr) throw profErr;
    return profile;
  },

  async signIn({ email, password }) {
    const { data, error } = await window.sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data.user;
  },

  async signOut() {
    await window.sb.auth.signOut();
  },

  async getCurrentProfile() {
    const { data: sessionData } = await window.sb.auth.getSession();
    const user = sessionData && sessionData.session && sessionData.session.user;
    if (!user) return null;
    const { data, error } = await window.sb.from("profiles").select("*").eq("id", user.id).single();
    if (error) {
      console.error("profile fetch failed", error);
      return null;
    }
    return data;
  },
};
