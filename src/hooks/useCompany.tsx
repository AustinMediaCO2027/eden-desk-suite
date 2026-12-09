import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface Company {
  id: string;
  user_id: string;
  slug: string;
  company_name: string;
  company_email: string | null;
  company_phone: string | null;
  company_alt_phone: string | null;
  company_address: string | null;
  company_website: string | null;
  logo_url: string | null;
  registration_number: string | null;
  vat_number: string | null;
  brand_color: string | null;
  template_style: string | null;
  bank_name: string | null;
  bank_account_holder: string | null;
  bank_account_number: string | null;
  bank_branch_code: string | null;
  bank_account_type: string | null;
  created_at: string;
  updated_at: string;
}

type CompanySeed = Omit<Company, "id" | "created_at" | "updated_at">;

const COMPANY_SEEDS: CompanySeed[] = [
  {
    user_id: "",
    slug: "kzn-executive-protection",
    company_name: "KZN Executive Protection",
    company_email: "kznexecutiveprotection@gmail.com",
    company_phone: "082 283 2402",
    company_alt_phone: "031 902 1457",
    company_address: "70 Inwabi Road, Isipingo, KwaZulu-Natal, 4133",
    company_website: null,
    logo_url: "https://ezbgywgmcowmhwmyrldm.supabase.co/storage/v1/object/public/logos/companies%2Fkzn-executive-protection.jpg",
    registration_number: null,
    vat_number: null,
    brand_color: null,
    template_style: null,
    bank_name: "First National Bank (FNB)",
    bank_account_holder: null,
    bank_account_number: "63038556403",
    bank_branch_code: "260225",
    bank_account_type: null,
  },
  {
    user_id: "",
    slug: "z-boyz-towing-recovery",
    company_name: "Z Boyz Towing & Recovery",
    company_email: "zboyztowing@yahoo.com",
    company_phone: "082 283 2402",
    company_alt_phone: "081 560 9824",
    company_address: "S261 Umlazi Township, Umlazi, KwaZulu-Natal, 4066",
    company_website: null,
    logo_url: "https://ezbgywgmcowmhwmyrldm.supabase.co/storage/v1/object/public/logos/companies%2Fz-boyz-towing-recovery.png",
    registration_number: null,
    vat_number: null,
    brand_color: null,
    template_style: null,
    bank_name: "First National Bank (FNB)",
    bank_account_holder: "Z BOYZ TOWING AND RECOVERIES (PTY) LTD",
    bank_account_number: "62847268506",
    bank_branch_code: "260225",
    bank_account_type: null,
  },
  {
    user_id: "",
    slug: "w-zameko-logistics",
    company_name: "W Zameko Logistics",
    company_email: "info@wzamekologistics.co.za",
    company_phone: "+27 73 476 7764",
    company_alt_phone: null,
    company_address: "82 Inwabi Road, Isipingo Rail, Isipingo, 3368, 4133",
    company_website: null,
    logo_url: "https://ezbgywgmcowmhwmyrldm.supabase.co/storage/v1/object/public/logos/companies%2Fw-zameko-logistics.png",
    registration_number: null,
    vat_number: null,
    brand_color: null,
    template_style: null,
    bank_name: "First National Bank (FNB)",
    bank_account_holder: null,
    bank_account_number: "63038556403",
    bank_branch_code: "260225",
    bank_account_type: null,
  },
];

interface CompanyContextValue {
  companies: Company[];
  selectedCompany: Company | null;
  loading: boolean;
  isOwner: boolean;
  error: string | null;
  selectCompany: (company: Company) => void;
  clearSelectedCompany: () => void;
  refreshCompanies: () => Promise<void>;
}

const CompanyContext = createContext<CompanyContextValue | null>(null);
const selectionKey = (userId: string) => `eden-selected-company:${userId}`;

export const CompanyProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshCompanies = useCallback(async () => {
    if (!userId) {
      setCompanies([]);
      setSelectedCompany(null);
      setIsOwner(false);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    let { data: ownerAccess, error: accessError } = await supabase
      .from("private_owners")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle();

    if (!accessError && !ownerAccess) {
      const { data: claimed } = await supabase.rpc("claim_private_owner");
      if (claimed) ownerAccess = { user_id: userId };
    }

    if (accessError) {
      // Keep an already authorised workspace and its active drafts available
      // through a transient network failure.
      setError(accessError.message);
      setLoading(false);
      return;
    }

    if (!ownerAccess) {
      setIsOwner(false);
      setCompanies([]);
      setSelectedCompany(null);
      setError(null);
      setLoading(false);
      return;
    }

    setIsOwner(true);
    let { data, error: companyError } = await supabase
      .from("companies")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (!companyError) {
      const existing = (data || []) as Company[];
      const missing = COMPANY_SEEDS.filter((seed) => !existing.some((company) => company.slug === seed.slug));
      if (missing.length) {
        const { error: insertError } = await supabase
          .from("companies")
          .insert(missing.map((seed) => ({ ...seed, user_id: userId })));
        if (insertError) companyError = insertError;
        else {
          const refreshed = await supabase
            .from("companies")
            .select("*")
            .eq("user_id", userId)
            .order("created_at", { ascending: true });
          data = refreshed.data;
          companyError = refreshed.error;
        }
      }
    }

    if (companyError) {
      // A refresh failure must not close the selected company's active form.
      setError(companyError.message);
      setLoading(false);
      return;
    }

    const rows = (data || []) as Company[];
    setCompanies(rows);
    let savedId = sessionStorage.getItem(selectionKey(userId));
    const pendingSlug = localStorage.getItem("eden_pending_company");
    if (pendingSlug) {
      const pending = rows.find((company) => company.slug === pendingSlug);
      if (pending) { savedId = pending.id; sessionStorage.setItem(selectionKey(userId), pending.id); }
      localStorage.removeItem("eden_pending_company");
    }
    setSelectedCompany(rows.find((company) => company.id === savedId) || null);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    if (!authLoading) void refreshCompanies();
  }, [authLoading, refreshCompanies]);

  const selectCompany = useCallback((company: Company) => {
    if (!user) return;
    sessionStorage.setItem(selectionKey(user.id), company.id);
    setSelectedCompany(company);
  }, [user]);

  const clearSelectedCompany = useCallback(() => {
    if (user) sessionStorage.removeItem(selectionKey(user.id));
    setSelectedCompany(null);
  }, [user]);

  const value = useMemo(() => ({
    companies,
    selectedCompany,
    loading: authLoading || loading,
    isOwner,
    error,
    selectCompany,
    clearSelectedCompany,
    refreshCompanies,
  }), [companies, selectedCompany, authLoading, loading, isOwner, error, selectCompany, clearSelectedCompany, refreshCompanies]);

  return <CompanyContext.Provider value={value}>{children}</CompanyContext.Provider>;
};

export const useCompany = () => {
  const context = useContext(CompanyContext);
  if (!context) throw new Error("useCompany must be used within CompanyProvider");
  return context;
};
