// Data access layer over Supabase tables — every query the app needs,
// in one file, so views stay simple.
const DB = {
  // ---- Campaigns ----
  async listActiveCampaigns() {
    const { data, error } = await window.sb.from("campaigns").select("*").eq("status", "active").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
  async listCompanyCampaigns(companyId) {
    const { data, error } = await window.sb.from("campaigns").select("*").eq("company_id", companyId).order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
  async listAllCampaigns() {
    const { data, error } = await window.sb.from("campaigns").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
  async createCampaign(campaign) {
    const { data, error } = await window.sb.from("campaigns").insert(campaign).select().single();
    if (error) throw error;
    return data;
  },
  async updateCampaign(id, patch) {
    const { data, error } = await window.sb.from("campaigns").update(patch).eq("id", id).select().single();
    if (error) throw error;
    return data;
  },

  // ---- Clips ----
  async listClipperClips(clipperId) {
    const { data, error } = await window.sb.from("clips").select("*").eq("clipper_id", clipperId).order("submitted_at", { ascending: false });
    if (error) throw error;
    return data;
  },
  async listCampaignClips(campaignIds) {
    if (!campaignIds.length) return [];
    const { data, error } = await window.sb.from("clips").select("*").in("campaign_id", campaignIds).order("submitted_at", { ascending: false });
    if (error) throw error;
    return data;
  },
  async submitClip(clip) {
    const { data, error } = await window.sb.from("clips").insert(clip).select().single();
    if (error) throw error;
    return data;
  },
  async updateClip(id, patch) {
    const { data, error } = await window.sb.from("clips").update(patch).eq("id", id).select().single();
    if (error) throw error;
    return data;
  },

  // ---- Profiles ----
  async listCompanies() {
    const { data, error } = await window.sb.from("profiles").select("*").eq("role", "company").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
  async updateProfile(id, patch) {
    const { data, error } = await window.sb.from("profiles").update(patch).eq("id", id).select().single();
    if (error) throw error;
    return data;
  },

  // ---- Partners (verified directory, subscription-gated) ----
  async listPartners() {
    const { data, error } = await window.sb.from("partners").select("*").order("added_at", { ascending: false });
    if (error) throw error;
    return data;
  },
  async addPartner(partner) {
    const { data, error } = await window.sb.from("partners").insert(partner).select().single();
    if (error) throw error;
    return data;
  },
  async deletePartner(id) {
    const { error } = await window.sb.from("partners").delete().eq("id", id);
    if (error) throw error;
  },

  // ---- Billing requests (manual-transfer subscription payments) ----
  async listOwnBilling(clipperId) {
    const { data, error } = await window.sb.from("billing_requests").select("*").eq("clipper_id", clipperId).order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
  async listAllBilling() {
    const { data, error } = await window.sb.from("billing_requests").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
  async createBillingRequest(req) {
    const { data, error } = await window.sb.from("billing_requests").insert(req).select().single();
    if (error) throw error;
    return data;
  },
  async updateBillingRequest(id, patch) {
    const { data, error } = await window.sb.from("billing_requests").update(patch).eq("id", id).select().single();
    if (error) throw error;
    return data;
  },
};

const PLATFORM_FEE_PERCENT = 9;
const TIER_CONFIG = {
  FREE: { label: "Free", color: "var(--text-secondary)", access: 2 },
  PLUS: { label: "Plus", color: "var(--info)", access: 6 },
  MAX:  { label: "Max",  color: "var(--accent)", access: 20 },
};
const TIER_PRICE = { PLUS: 990, MAX: 2490 };
