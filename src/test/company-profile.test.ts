import { describe, expect, it } from "vitest";
import type { Company } from "@/hooks/useCompany";
import { companyToProfile, createCompanySnapshot, profileFromSnapshot } from "@/lib/company-profile";

const company = (overrides: Partial<Company>): Company => ({
  id: "company-1",
  user_id: "owner-1",
  slug: "kzn-executive-protection",
  company_name: "KZN Executive Protection",
  company_email: "kznexecutiveprotection@gmail.com",
  company_phone: "082 283 2402",
  company_alt_phone: "031 902 1457",
  company_address: "70 Inwabi Road, Isipingo, KwaZulu-Natal, 4133",
  company_website: null,
  logo_url: "https://example.com/kzn.jpg",
  registration_number: null,
  vat_number: null,
  brand_color: null,
  template_style: null,
  bank_name: "First National Bank (FNB)",
  bank_account_holder: null,
  bank_account_number: "63038556403",
  bank_branch_code: "260225",
  bank_account_type: null,
  created_at: "2026-12-06T00:00:00Z",
  updated_at: "2026-12-06T00:00:00Z",
  ...overrides,
});

describe("private company document profiles", () => {
  it("uses KZN's exact permanent details and both telephone numbers", () => {
    const profile = companyToProfile(company({}));
    expect(profile.company_name).toBe("KZN Executive Protection");
    expect(profile.company_address).toBe("70 Inwabi Road, Isipingo, KwaZulu-Natal, 4133");
    expect(profile.company_phone).toBe("082 283 2402 / 031 902 1457");
    expect(profile.bank_name).toBe("First National Bank (FNB)");
    expect(profile.bank_account_number).toBe("63038556403");
    expect(profile.bank_branch_code).toBe("260225");
  });

  it("keeps Z Boyz's own banking and branding separate from KZN", () => {
    const zBoyz = company({
      id: "company-2",
      slug: "z-boyz-towing-recovery",
      company_name: "Z Boyz Towing & Recovery",
      company_email: "zboyztowing@yahoo.com",
      company_alt_phone: "081 560 9824",
      company_address: "S261 Umlazi Township, Umlazi, KwaZulu-Natal, 4066",
      logo_url: "https://example.com/z-boyz.png",
      bank_name: "First National Bank (FNB)",
      bank_account_holder: "Z BOYZ TOWING AND RECOVERIES (PTY) LTD",
      bank_account_number: "62847268506",
      bank_branch_code: "260225",
    });
    const profile = companyToProfile(zBoyz);
    expect(profile.company_phone).toBe("082 283 2402 / 081 560 9824");
    expect(profile.logo_url).toBe("https://example.com/z-boyz.png");
    expect(profile.bank_name).toBe("First National Bank (FNB)");
    expect(profile.bank_account_holder).toBe("Z BOYZ TOWING AND RECOVERIES (PTY) LTD");
    expect(profile.bank_account_number).toBe("62847268506");
    expect(profile.bank_branch_code).toBe("260225");
  });

  it("keeps an existing document's original company snapshot after switching companies", () => {
    const original = company({ company_name: "Original KZN Name" });
    const snapshot = createCompanySnapshot(original);
    const otherCompany = companyToProfile(company({ id: "company-2", company_name: "Z Boyz Towing & Recovery" }));
    const documentProfile = profileFromSnapshot(snapshot, otherCompany);
    expect(documentProfile?.company_name).toBe("Original KZN Name");
    expect(documentProfile?.logo_url).toBe("https://example.com/kzn.jpg");
    expect(documentProfile?.bank_account_number).toBe("63038556403");
  });
});
