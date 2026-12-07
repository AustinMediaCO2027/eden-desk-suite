import type { CSSProperties } from "react";
import type { Profile } from "@/hooks/useProfile";
import { getInvoiceBankingDetails } from "@/lib/invoice-banking";

interface InvoiceBankingDetailsProps {
  profile: Profile | null;
  accent?: string;
}

const valueCell: CSSProperties = {
  fontSize: "2.8mm",
  color: "#444",
  padding: "0.6mm 0",
  textAlign: "right",
  overflowWrap: "anywhere",
  fontVariantNumeric: "tabular-nums lining-nums",
  fontFeatureSettings: '"tnum" 1, "lnum" 1',
};

const InvoiceBankingDetails = ({ profile, accent = "#1a1a1a" }: InvoiceBankingDetailsProps) => {
  const details = getInvoiceBankingDetails(profile);
  if (!details) return null;

  const rows = [
    ["Bank", details.bankName],
    ["Account holder", details.accountHolder],
    ["Account number", details.accountNumber],
    ["Branch code", details.branchCode],
    ["Account type", details.accountType],
  ].filter(([, value]) => Boolean(value));

  return (
    <div data-invoice-banking-details style={{ width: "100%" }}>
      <p style={{ margin: "0 0 1.5mm", fontSize: "2.8mm", fontWeight: 700, color: accent, textTransform: "uppercase", letterSpacing: "0.15mm" }}>
        Banking details
      </p>
      <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <td style={{ width: "38%", fontSize: "2.8mm", color: "#777", padding: "0.6mm 3mm 0.6mm 0", verticalAlign: "top" }}>{label}</td>
              <td style={valueCell}>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default InvoiceBankingDetails;
