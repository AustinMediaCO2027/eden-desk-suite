import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import InvoicePrint from "@/components/print/InvoicePrint";
import QuotePrint from "@/components/print/QuotePrint";
import type { Profile } from "@/hooks/useProfile";
import { addressWithVehicle, formatVehicle, type VehicleInfo } from "@/lib/vehicle";
import signatureAsset from "@/assets/z_boyz_signature_exact.png.asset.json";

const zBoyz = (): Profile => ({
  id: "company-2",
  user_id: "owner-1",
  company_name: "Z Boyz Towing & Recovery",
  company_email: "info@zboyz.co.za",
  company_phone: "082 283 2402",
  company_primary_phone: "082 283 2402",
  company_alt_phone: "",
  company_address: "82 Inwabi Road, Isipingo Rail, Isipingo, 3368",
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
  bank_account_holder: "Z BOYZ TOWING AND RECOVERIES (PTY) LTD",
  bank_account_number: "62847268506",
  bank_branch_code: "260225",
  bank_account_type: "",
  free_generations_used: 0,
  trial_used: false,
  trial_start_date: "",
  trial_end_date: "",
  payfast_subscription_id: "",
  payfast_token: "",
  payment_status: "",
});

const claim: VehicleInfo = {
  make_model: "Toyota Corolla",
  registration: "ND 123-456",
  year: "2018",
  colour: "White",
  vin: "JTDBR32E750123456",
  mileage: "145000",
  claim_number: "763997",
  insurer: "Santam Insurance Limited",
  received_by: "Sipho Dlamini",
};

const customerAddress = "12 Example Road, Isipingo Beach, Durban, 4133";
const address = addressWithVehicle(customerAddress, claim);

const invoiceTemplates = ["template1", "template2", "template3", "template4", "template5", "template6", "template7"];
const quoteTemplates = ["template1", "template2", "template3", "template4", "template5"];

const renderInvoice = (templateStyle: string, profile = zBoyz()) => render(
  <InvoicePrint
    profile={profile}
    templateStyle={templateStyle}
    documentNumber="INV-2001"
    date="2026-12-09"
    dueDate="2027-01-08"
    clientName="Example Client"
    clientEmail="client@example.com"
    clientAddress={address}
    items={[{ description: "Towing", details: "", quantity: 1, rate: 1500, amount: 1500 }]}
    taxRate={15}
    notes=""
    status="draft"
  />,
);

const renderQuote = (templateStyle: string) => render(
  <QuotePrint
    profile={zBoyz()}
    templateStyle={templateStyle}
    documentNumber="QTE-2001"
    date="2026-12-09"
    clientName="Example Client"
    clientEmail="client@example.com"
    clientAddress={address}
    items={[{ description: "Towing", details: "", quantity: 1, rate: 1500, amount: 1500 }]}
    taxRate={15}
    notes=""
    status="pending"
  />,
);

describe("vehicle and claim information on documents", () => {
  it("formats the claim number, insurer and received-by from the paper invoice", () => {
    const text = formatVehicle(claim);
    expect(text).toContain("Claim No: 763997");
    expect(text).toContain("Insurer: Santam Insurance Limited");
    expect(text).toContain("Received by: Sipho Dlamini");
  });

  it("keeps the vehicle details alongside the claim details", () => {
    const text = formatVehicle(claim);
    expect(text).toContain("Vehicle: Toyota Corolla (2018) | Reg: ND 123-456 | Colour: White | VIN: JTDBR32E750123456 | Mileage: 145000 km");
  });

  it("places the claim details under the customer address", () => {
    expect(address.startsWith(customerAddress)).toBe(true);
    expect(address.indexOf("Claim No: 763997")).toBeGreaterThan(address.indexOf(customerAddress));
  });

  it("shows nothing when no vehicle or claim details were entered", () => {
    expect(formatVehicle({})).toBe("");
    expect(addressWithVehicle(customerAddress, {})).toBe(customerAddress);
    expect(addressWithVehicle(customerAddress, null)).toBe(customerAddress);
  });

  it.each(invoiceTemplates)("invoice %s shows the claim number, insurer and received-by", (templateStyle) => {
    const { container } = renderInvoice(templateStyle);
    expect(container.textContent).toContain("Claim No: 763997");
    expect(container.textContent).toContain("Insurer: Santam Insurance Limited");
    expect(container.textContent).toContain("Received by: Sipho Dlamini");
    expect(container.textContent).toContain("Reg: ND 123-456");
  });

  it.each(quoteTemplates)("quote %s shows the claim number, insurer and received-by", (templateStyle) => {
    const { container } = renderQuote(templateStyle);
    expect(container.textContent).toContain("Claim No: 763997");
    expect(container.textContent).toContain("Insurer: Santam Insurance Limited");
    expect(container.textContent).toContain("Received by: Sipho Dlamini");
    expect(container.textContent).toContain("Reg: ND 123-456");
  });

  it("does not add claim lines to a document with no claim details", () => {
    const { container } = render(
      <InvoicePrint
        profile={zBoyz()}
        templateStyle="template1"
        documentNumber="INV-2002"
        date="2026-12-09"
        clientName="Example Client"
        clientEmail="client@example.com"
        clientAddress={addressWithVehicle(customerAddress, {})}
        items={[{ description: "Towing", details: "", quantity: 1, rate: 1500, amount: 1500 }]}
        taxRate={15}
        notes=""
        status="draft"
      />,
    );
    expect(container.textContent).not.toContain("Claim No");
    expect(container.textContent).not.toContain("Received by");
    expect(container.textContent).toContain(customerAddress);
  });
});

describe("Z Boyz invoice signature", () => {
  it.each(invoiceTemplates)("invoice %s contains the supplied signature and invoice date", (templateStyle) => {
    const { getByAltText } = renderInvoice(templateStyle);
    const signature = getByAltText("Z Boyz authorised signature");
    expect(signature).toHaveAttribute("src", signatureAsset.url);
    expect(signature).toHaveStyle({ objectFit: "contain" });
    expect(signature.parentElement).toHaveTextContent("Authorised Signature");
    expect(signature.parentElement).toHaveTextContent("Date: 2026-12-09");
  });

  it.each(["KZN Executive Protection", "W Zameko Logistics"])("does not add the Z Boyz signature to %s invoices", (companyName) => {
    const { queryByAltText } = renderInvoice("template1", { ...zBoyz(), company_name: companyName });
    expect(queryByAltText("Z Boyz authorised signature")).not.toBeInTheDocument();
  });

  it.each(quoteTemplates)("does not add the signature to quote %s", (templateStyle) => {
    const { queryByAltText } = renderQuote(templateStyle);
    expect(queryByAltText("Z Boyz authorised signature")).not.toBeInTheDocument();
  });
});
