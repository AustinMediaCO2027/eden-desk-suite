import type { Company } from "@/hooks/useCompany";
import type { Profile } from "@/hooks/useProfile";
import type { Json } from "@/integrations/supabase/types";

const withAlternativePhone = (primary?: string | null, alternative?: string | null) =>
  [primary, alternative].filter(Boolean).join(" / ");

export const companyToProfile = (company: Company): Profile => ({
  id: company.id,
  user_id: company.user_id,
  company_name: company.company_name || "",
  company_email: company.company_email || "",
  company_phone: withAlternativePhone(company.company_phone, company.company_alt_phone),
  company_primary_phone: company.company_phone || "",
  company_alt_phone: company.company_alt_phone || "",
  company_address: company.company_address || "",
  company_website: company.company_website || "",
  logo_url: company.logo_url || "",
  subscription_plan: "private",
  trial_ends_at: "",
  trial_active: false,
  ai_prompts_used_today: 0,
  ai_prompts_reset_date: "",
  registration_number: company.registration_number || "",
  vat_number: company.vat_number || "",
  brand_color: company.brand_color || "",
  template_style: company.template_style || "",
  bank_name: company.bank_name || "",
  bank_account_holder: company.bank_account_holder || "",
  bank_account_number: company.bank_account_number || "",
  bank_branch_code: company.bank_branch_code || "",
  bank_account_type: company.bank_account_type || "",
  free_generations_used: 0,
  trial_used: false,
  trial_start_date: "",
  trial_end_date: "",
  payfast_subscription_id: "",
  payfast_token: "",
  payment_status: "",
});

export const createCompanySnapshot = (company: Company): Json =>
  ({ ...company } as unknown as Json);

export const profileFromSnapshot = (snapshot: Json | undefined, fallback: Profile | null): Profile | null => {
  if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) return fallback;
  const saved = snapshot as Record<string, Json | undefined>;
  if (fallback) {
    return {
      ...fallback,
      ...saved,
      id: fallback.id,
      user_id: fallback.user_id,
      company_phone: withAlternativePhone(
        typeof saved.company_phone === "string" ? saved.company_phone : fallback.company_primary_phone,
        typeof saved.company_alt_phone === "string" ? saved.company_alt_phone : fallback.company_alt_phone,
      ),
    } as Profile;
  }
  return saved as unknown as Profile;
};
