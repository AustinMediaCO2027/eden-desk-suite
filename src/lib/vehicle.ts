export interface VehicleInfo {
  make_model?: string;
  registration?: string;
  year?: string;
  colour?: string;
  vin?: string;
  mileage?: string;
}

export const VEHICLE_FIELDS: { key: keyof VehicleInfo; label: string; placeholder: string }[] = [
  { key: "make_model", label: "Vehicle (Make & Model)", placeholder: "e.g. Toyota Corolla" },
  { key: "registration", label: "Number Plate", placeholder: "e.g. ND 123-456" },
  { key: "year", label: "Year", placeholder: "e.g. 2018" },
  { key: "colour", label: "Colour", placeholder: "e.g. White" },
  { key: "vin", label: "VIN / Chassis No.", placeholder: "Optional" },
  { key: "mileage", label: "Mileage (km)", placeholder: "Optional" },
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
  return parts.length ? `Vehicle: ${parts.join(" | ")}` : "";
};

/** Address text shown on documents: client address followed by the vehicle line. */
export const addressWithVehicle = (address: string, v?: VehicleInfo | null) =>
  [address?.trim(), formatVehicle(v)].filter(Boolean).join("\n");
