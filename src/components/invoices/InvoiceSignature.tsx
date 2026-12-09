import type { Profile } from "@/hooks/useProfile";
import signatureAsset from "@/assets/z_boyz_signature_exact.png.asset.json";
import { isVehicleCompany } from "@/lib/vehicle";

interface InvoiceSignatureProps {
  profile: Profile | null;
  date: string;
}

const InvoiceSignature = ({ profile, date }: InvoiceSignatureProps) => {
  if (!isVehicleCompany(profile?.company_name)) return null;

  return (
    <div data-invoice-signature style={{ width: "40mm", marginLeft: "auto", textAlign: "center" }}>
      <img
        src={signatureAsset.url}
        alt="Z Boyz authorised signature"
        style={{ display: "block", width: "32mm", height: "16mm", margin: "0 auto", objectFit: "contain" }}
      />
      <div style={{ borderTop: "0.25mm solid #555", paddingTop: "1mm" }}>
        <p style={{ margin: 0, fontSize: "2.6mm", color: "#555" }}>Authorised Signature</p>
        {date && <p style={{ margin: "0.6mm 0 0", fontSize: "2.5mm", color: "#777" }}>Date: {date}</p>}
      </div>
    </div>
  );
};

export default InvoiceSignature;
