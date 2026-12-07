import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import InvoicePrint from "@/components/print/InvoicePrint";
import type { Profile } from "@/hooks/useProfile";
import { getInvoiceBankingDetails } from "@/lib/invoice-banking";

const profile = (overrides: Partial<Profile>): Profile => ({
  id: "company-1",
  user_id: "owner-1",
  company_name: "KZN Executive Protection",
  company_email: "kznexecutiveprotection@gmail.com",
  company_phone: "082 283 2402",
  company_primary_phone: "082 283 2402",
  company_alt_phone: "031 902 1457",
  company_address: "70 Inwabi Road, Isipingo, KwaZulu-Natal, 4133",
  company_website: "",
  logo_url: "",
  subscription_plan: "private",
  trial_ends_at: "",
  trial_active: false,
  ai_prompts_used_today: 0,
  ai_prompts_reset_date: "",
  registration_number: "",
  vat_number: "",
  brand_color: "#000000",
  template_style: "template1",
  bank_name: "First National Bank (FNB)",
  bank_account_holder: "KZN Executive Protection",
  bank_account_number: "63038556403",
  bank_branch_code: "260225",
  bank_account_type: "Cheque",
  free_generations_used: 0,
  trial_used: false,
  trial_start_date: "",
  trial_end_date: "",
  payfast_subscription_id: "",
  payfast_token: "",
  payment_status: "",
  ...overrides,
});

const templates = ["template1", "template2", "template3", "template4", "template5", "template6", "template7"];

const renderInvoice = (templateStyle: string, documentProfile: Profile) => render(
  <InvoicePrint
    profile={documentProfile}
    templateStyle={templateStyle}
    documentNumber="INV-1001"
    date="2026-12-07"
    dueDate="2027-01-06"
    clientName="Example Client"
    clientEmail="client@example.com"
    clientAddress="1 Example Road"
    items={[{ description: "Service", details: "", quantity: 1, rate: 100, amount: 100 }]}
    taxRate={15}
    notes=""
    status="draft"
  />,
);

describe("invoice banking details", () => {
  it.each(templates)("%s shows KZN's saved banking values", (templateStyle) => {
    const { getByText } = renderInvoice(templateStyle, profile({}));
    expect(getByText("First National Bank (FNB)")).toBeInTheDocument();
    expect(getByText("63038556403")).toBeInTheDocument();
    expect(getByText("260225")).toBeInTheDocument();
  });

  it.each(templates)("%s shows Z Boyz's own banking values", (templateStyle) => {
    const zBoyz = profile({
      id: "company-2",
      company_name: "Z Boyz Towing & Recovery",
      bank_name: "First National Bank (FNB)",
      bank_account_holder: "Z BOYZ TOWING AND RECOVERIES (PTY) LTD",
      bank_account_number: "62847268506",
      bank_branch_code: "260225",
      bank_account_type: "",
    });
    const { getByText } = renderInvoice(templateStyle, zBoyz);
    expect(getByText("First National Bank (FNB)")).toBeInTheDocument();
    expect(getByText("Z BOYZ TOWING AND RECOVERIES (PTY) LTD")).toBeInTheDocument();
    expect(getByText("62847268506")).toBeInTheDocument();
    expect(getByText("260225")).toBeInTheDocument();
  });

  it("uses the company name when the account holder is blank", () => {
    expect(getInvoiceBankingDetails(profile({ bank_account_holder: "" }))?.accountHolder).toBe("KZN Executive Protection");
  });

  it("shows available account details even when the bank name is blank", () => {
    const { getByText } = renderInvoice("template1", profile({ bank_name: "" }));
    expect(getByText("63038556403")).toBeInTheDocument();
  });
});
