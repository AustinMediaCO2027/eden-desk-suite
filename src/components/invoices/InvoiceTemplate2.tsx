import { forwardRef, type CSSProperties } from "react";
import type { Profile } from "@/hooks/useProfile";
import type { LineItem } from "@/lib/document-utils";
import { calculateTotals } from "@/lib/document-utils";
import type { InvoiceTemplateProps } from "./InvoiceTemplate1";
import InvoiceBankingDetails from "./InvoiceBankingDetails";
import InvoiceSignature from "./InvoiceSignature";
import { isVehicleCompany } from "@/lib/vehicle";

const safeText = (v: string | null | undefined, max: number) => (v || "").trim().slice(0, max);
const fmt = (v: number) => `R${Number(v || 0).toFixed(2)}`;

const PAGE: CSSProperties = {
  width: "210mm", height: "297mm", padding: "18mm 20mm 20mm",
  boxSizing: "border-box", overflow: "hidden", position: "relative",
  backgroundColor: "white", color: "#1a1a1a",
  fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
  pageBreakInside: "avoid",
};

const T: CSSProperties = { width: "100%", borderCollapse: "collapse", tableLayout: "fixed" };
const R: CSSProperties = { textAlign: "right", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" };

/**
 * Template 2 – Modern Blue
 * Matches Invoice_2.png: logo top-left, address top-right, blue metadata bar,
 * items table, Total due highlight bar, footer.
 */
const InvoiceTemplate2 = forwardRef<HTMLDivElement, InvoiceTemplateProps>(
  ({ profile, documentNumber, date, dueDate, clientName, clientEmail, clientAddress, items, taxRate, notes, colorOverride }, ref) => {
    const accent = colorOverride || profile?.brand_color || "#3b82f6";
    const limitedItems = items.slice(0, 9);
    const norm = limitedItems.map(i => ({ ...i, amount: Number(i.amount || Number(i.quantity || 0) * Number(i.rate || 0)) }));
    const { subtotal, taxAmount, total } = calculateTotals(norm, taxRate);

    return (
      <div ref={ref} style={PAGE} data-print-template="invoice" data-template-style="template2">
        {/* Header */}
        <table style={{ ...T, marginBottom: "5mm" }}>
          <tbody>
            <tr>
              <td style={{ width: "50%", verticalAlign: "top" }}>
                {profile?.logo_url && (
                  <img src={profile.logo_url} alt="Logo" style={{ height: "11mm", maxWidth: "30mm", objectFit: "contain", marginBottom: "2mm" }} />
                )}
                <p style={{ margin: 0, fontSize: "4.5mm", fontWeight: 700, color: accent }}>{safeText(profile?.company_name, 60) || "Your Company"}</p>
              </td>
              <td style={{ width: "50%", verticalAlign: "top", textAlign: "right" }}>
                {profile?.company_address && <p style={{ margin: 0, fontSize: "2.9mm", color: "#555", whiteSpace: "pre-wrap" }}>{safeText(profile.company_address, 120)}</p>}
                {profile?.vat_number && <p style={{ margin: "0.5mm 0 0", fontSize: "2.8mm", color: "#888" }}>TAX ID {safeText(profile.vat_number, 40)}</p>}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Billed to */}
        <div style={{ marginBottom: "5mm" }}>
          <p style={{ margin: 0, fontSize: "2.6mm", color: "#888", textTransform: "uppercase", letterSpacing: "0.2mm" }}>Billed to</p>
          <p style={{ margin: "1mm 0 0", fontSize: "3.4mm", fontWeight: 600 }}>{safeText(clientName, 80)}</p>
          {clientAddress && <p style={{ margin: "0.6mm 0 0", fontSize: "2.9mm", color: "#555", whiteSpace: "pre-wrap" }}>{safeText(clientAddress, 320)}</p>}
          {clientEmail && <p style={{ margin: "0.5mm 0 0", fontSize: "2.8mm", color: "#555" }}>{safeText(clientEmail, 60)}</p>}
        </div>

        {/* Metadata bar – uses accent color */}
        <div style={{ backgroundColor: `${accent}12`, borderRadius: "2.5mm", padding: "3.5mm 5mm", marginBottom: "5mm" }}>
          <table style={T}>
            <tbody>
              <tr>
                <td style={{ width: "25%" }}>
                  <p style={{ margin: 0, fontSize: "2.5mm", color: "#888" }}>Due date</p>
                  <p style={{ margin: "0.8mm 0 0", fontSize: "3.1mm", fontWeight: 600 }}>{safeText(dueDate, 30)}</p>
                </td>
                <td style={{ width: "25%" }}>
                  <p style={{ margin: 0, fontSize: "2.5mm", color: "#888" }}>Invoice date</p>
                  <p style={{ margin: "0.8mm 0 0", fontSize: "3.1mm", fontWeight: 600 }}>{safeText(date, 30)}</p>
                </td>
                <td style={{ width: "25%" }}>
                  <p style={{ margin: 0, fontSize: "2.5mm", color: "#888" }}>Invoice number</p>
                  <p style={{ margin: "0.8mm 0 0", fontSize: "3.1mm", fontWeight: 600 }}>#{safeText(documentNumber, 30)}</p>
                </td>
                <td style={{ width: "25%", textAlign: "right" }}>
                  <p style={{ margin: 0, fontSize: "2.5mm", color: "#888" }}>Reference</p>
                  <p style={{ margin: "0.8mm 0 0", fontSize: "3.1mm", fontWeight: 600 }}>{safeText(documentNumber, 20)}</p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Items table */}
        <table style={{ ...T, marginBottom: "4mm" }}>
          <thead>
            <tr>
              <th style={{ width: "50%", textAlign: "left", fontSize: "2.7mm", color: "#888", textTransform: "uppercase", letterSpacing: "0.2mm", padding: "2mm 0", borderBottom: "0.3mm solid #e5e7eb" }}>Item description</th>
              <th style={{ width: "14%", textAlign: "center", fontSize: "2.7mm", color: "#888", textTransform: "uppercase", letterSpacing: "0.2mm", padding: "2mm 0", borderBottom: "0.3mm solid #e5e7eb" }}>Qty</th>
              <th style={{ width: "18%", textAlign: "right", fontSize: "2.7mm", color: "#888", textTransform: "uppercase", letterSpacing: "0.2mm", padding: "2mm 0", borderBottom: "0.3mm solid #e5e7eb" }}>Rate</th>
              <th style={{ width: "18%", textAlign: "right", fontSize: "2.7mm", color: "#888", textTransform: "uppercase", letterSpacing: "0.2mm", padding: "2mm 0", borderBottom: "0.3mm solid #e5e7eb" }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {norm.map((item, i) => (
              <tr key={i} style={{ pageBreakInside: "avoid" }}>
                <td style={{ padding: "2.5mm 0", borderBottom: "0.2mm solid #f3f4f6", verticalAlign: "top" }}>
                  <p style={{ margin: 0, fontSize: "3.2mm", fontWeight: 600 }}>{safeText(item.description, 70)}</p>
                  {item.details && <p style={{ margin: "0.5mm 0 0", fontSize: "2.7mm", color: "#888" }}>{safeText(item.details, 80)}</p>}
                </td>
                <td style={{ ...R, textAlign: "center", padding: "2.5mm 0", borderBottom: "0.2mm solid #f3f4f6", fontSize: "3.1mm", color: "#555" }}>{Number(item.quantity || 0)}</td>
                <td style={{ ...R, padding: "2.5mm 0", borderBottom: "0.2mm solid #f3f4f6", fontSize: "3.1mm", color: "#555" }}>{fmt(Number(item.rate || 0))}</td>
                <td style={{ ...R, padding: "2.5mm 0", borderBottom: "0.2mm solid #f3f4f6", fontSize: "3.1mm", fontWeight: 600 }}>{fmt(item.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <table style={{ ...T, marginBottom: "2mm" }}>
          <tbody>
            <tr><td style={{ width: "60%" }} />
              <td style={{ width: "40%" }}>
                <table style={T}>
                  <tbody>
                    {taxRate > 0 && (
                      <>
                        <tr>
                          <td style={{ fontSize: "3mm", color: "#888", padding: "1.5mm 0" }}>Subtotal</td>
                          <td style={{ ...R, fontSize: "3mm", padding: "1.5mm 0" }}>{fmt(subtotal)}</td>
                        </tr>
                        <tr>
                          <td style={{ fontSize: "3mm", color: "#888", padding: "1.5mm 0" }}>Tax ({taxRate}%)</td>
                          <td style={{ ...R, fontSize: "3mm", padding: "1.5mm 0" }}>{fmt(taxAmount)}</td>
                        </tr>
                      </>
                    )}
                    <tr>
                      <td style={{ fontSize: "3mm", color: "#888", padding: "1.5mm 0", borderTop: "0.3mm solid #e5e7eb" }}>Total</td>
                      <td style={{ ...R, fontSize: "3mm", fontWeight: 600, padding: "1.5mm 0", borderTop: "0.3mm solid #e5e7eb" }}>{fmt(total)}</td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>

        {/* Total due highlight bar */}
        <table style={{ ...T, marginBottom: "6mm" }}>
          <tbody>
            <tr><td style={{ width: "60%" }} />
              <td style={{ width: "40%" }}>
                <div style={{ backgroundColor: accent, borderRadius: "2mm", padding: "3mm 4mm" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <tbody><tr>
                      <td style={{ fontSize: "3.4mm", fontWeight: 700, color: "white", textAlign: "left" }}>Total due</td>
                      <td style={{ fontSize: "3.4mm", fontWeight: 700, color: "white", textAlign: "right", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>{fmt(total)}</td>
                    </tr></tbody>
                  </table>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        {/* Footer */}
        <div style={{ position: "absolute", left: "20mm", right: "20mm", bottom: "20mm", borderTop: "0.3mm solid #e5e7eb", paddingTop: "3mm" }}>
          <div style={{ marginBottom: "2mm" }}>
            <table style={T}>
              <tbody><tr>
                <td style={{ width: isVehicleCompany(profile?.company_name) ? "65%" : "100%", verticalAlign: "top" }}>
                  <InvoiceBankingDetails profile={profile} accent={accent} />
                </td>
                {isVehicleCompany(profile?.company_name) && (
                  <td style={{ width: "35%", verticalAlign: "bottom" }}>
                    <InvoiceSignature profile={profile} date={date} />
                  </td>
                )}
              </tr></tbody>
            </table>
          </div>
          <table style={T}>
            <tbody>
              <tr>
                <td style={{ fontSize: "2.8mm", color: "#888" }}>Thank you for the business!</td>
                <td style={{ fontSize: "2.8mm", color: "#888", textAlign: "center" }}>{safeText(profile?.company_phone, 40)}</td>
                <td style={{ fontSize: "2.8mm", color: "#888", textAlign: "right" }}>{safeText(profile?.company_email, 60)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }
);

InvoiceTemplate2.displayName = "InvoiceTemplate2";
export default InvoiceTemplate2;
