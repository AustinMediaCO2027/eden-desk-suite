export interface VehicleInfo {
  make_model?: string;
  registration?: string;
  year?: string;
  colour?: string;
  vin?: string;
  mileage?: string;
  claim_number?: string;
  insurer?: string;
  received_by?: string;
  customer_name?: string;
  customer_phone?: string;
  customer_address?: string;
}

export const VEHICLE_FIELDS: { key: keyof VehicleInfo; label: string; placeholder: string }[] = [
  { key: "claim_number", label: "Claim Number", placeholder: "e.g. 763997" },
  { key: "customer_name", label: "Customer Name", placeholder: "Vehicle owner, e.g. Sabelo Nacobo" },
  { key: "customer_phone", label: "Customer Number", placeholder: "e.g. 082 123 4567" },
  { key: "make_model", label: "Vehicle (Make & Model)", placeholder: "e.g. Toyota Corolla" },
  { key: "registration", label: "Number Plate", placeholder: "e.g. ND 123-456" },
  { key: "year", label: "Year", placeholder: "e.g. 2018" },
  { key: "colour", label: "Colour", placeholder: "e.g. White" },
  { key: "vin", label: "VIN / Chassis No.", placeholder: "Optional" },
  { key: "mileage", label: "Mileage (km)", placeholder: "Optional" },
  { key: "received_by", label: "Received By", placeholder: "Optional" },
];

export const isVehicleCompany = (name?: string | null) => /z\s*boyz/i.test(name || "");

export const formatVehicle = (v?: VehicleInfo | null): string => {
  if (!v) return "";
  const parts: string[] = [];
  const main = [v.make_model, v.year && `(${v.year})`].filter(Boolean).join(" ").trim();
  if (main) parts.push(main);
  if (v.registration?.trim()) parts.push(`Reg: ${v.registration.trim()}`);
  if (v.colour?.trim()) parts.push(`Colour: ${v.colour.trim()}`);
  if (v.vin?.trim()) parts.push(`VIN: ${v.vin.trim()}`);
  if (v.mileage?.trim()) parts.push(`Mileage: ${v.mileage.trim()} km`);
  const lines: string[] = [];
  const claim: string[] = [];
  if (v.claim_number?.trim()) claim.push(`Claim No: ${v.claim_number.trim()}`);
  if (v.insurer?.trim()) claim.push(`Insurer: ${v.insurer.trim()}`);
  if (claim.length) lines.push(claim.join(" | "));
  const cust: string[] = [];
  if (v.customer_name?.trim()) cust.push(`Customer: ${v.customer_name.trim()}`);
  if (v.customer_phone?.trim()) cust.push(`Tel: ${v.customer_phone.trim()}`);
  if (cust.length) lines.push(cust.join(" | "));
  if (v.customer_address?.trim()) lines.push(`Address: ${v.customer_address.trim()}`);
  if (parts.length) lines.push(`Vehicle: ${parts.join(" | ")}`);
  if (v.received_by?.trim()) lines.push(`Received by: ${v.received_by.trim()}`);
  return lines.join("\n");
};

/** Address text shown on documents: client address followed by the vehicle line. */
export const addressWithVehicle = (address: string, v?: VehicleInfo | null) =>
  [address?.trim(), formatVehicle(v)].filter(Boolean).join("\n");

/** Z Boyz insurance-claim block: only claim number, customer name and customer address. */
export const zboyzClaimBlock = (v?: VehicleInfo | null): string =>
  [
    v?.claim_number?.trim() && `Claim No: ${v.claim_number.trim()}`,
    v?.customer_name?.trim() && `Customer: ${v.customer_name.trim()}`,
    v?.customer_address?.trim() && `Address: ${v.customer_address.trim()}`,
  ].filter(Boolean).join("\n");

/** Address text for a document, using the Z Boyz claim block for Z Boyz. */
export const documentAddress = (companyName: string | null | undefined, address: string, v?: VehicleInfo | null) =>
  isVehicleCompany(companyName) && (v?.claim_number || v?.customer_name || v?.customer_address)
    ? zboyzClaimBlock(v)
    : addressWithVehicle(address, v);
