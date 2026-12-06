import { useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useCompany } from "@/hooks/useCompany";
import { companyToProfile } from "@/lib/company-profile";

export interface Profile {
  id: string;
  user_id: string;
  company_name: string;
  company_email: string;
  company_phone: string;
  company_primary_phone: string;
  company_alt_phone: string;
  company_address: string;
  company_website: string;
  logo_url: string;
  subscription_plan: string;
  trial_ends_at: string;
  trial_active: boolean;
  ai_prompts_used_today: number;
  ai_prompts_reset_date: string;
  registration_number: string;
  vat_number: string;
  brand_color: string;
  template_style: string;
  bank_name: string;
  bank_account_holder: string;
  bank_account_number: string;
  bank_branch_code: string;
  bank_account_type: string;
  free_generations_used: number;
  trial_used: boolean;
  trial_start_date: string;
  trial_end_date: string;
  payfast_subscription_id: string;
  payfast_token: string;
  payment_status: string;
}

export const useProfile = () => {
  const { user } = useAuth();
  const { selectedCompany, loading, refreshCompanies } = useCompany();
  const profile = useMemo(() => selectedCompany ? companyToProfile(selectedCompany) : null, [selectedCompany]);

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user || !selectedCompany) return new Error("Select a company first.");
    const payload: Record<string, string | null> = {};
    const fields = [
      "company_name", "company_email", "company_address", "company_website", "logo_url",
      "registration_number", "vat_number", "brand_color", "template_style", "bank_name",
      "bank_account_holder", "bank_account_number", "bank_branch_code", "bank_account_type",
    ] as const;
    fields.forEach((field) => {
      if (updates[field] !== undefined) payload[field] = updates[field] || null;
    });
    if (updates.company_primary_phone !== undefined || updates.company_phone !== undefined) {
      payload.company_phone = (updates.company_primary_phone ?? updates.company_phone) || null;
    }
    if (updates.company_alt_phone !== undefined) payload.company_alt_phone = updates.company_alt_phone || null;

    const { error } = await supabase
      .from("companies")
      .update(payload)
      .eq("id", selectedCompany.id)
      .eq("user_id", user.id);
    if (!error) await refreshCompanies();
    return error;
  };

  return { profile, loading, updateProfile, refetch: refreshCompanies };
};
