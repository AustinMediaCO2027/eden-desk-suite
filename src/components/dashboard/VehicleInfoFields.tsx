import { Car } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { VEHICLE_FIELDS, type VehicleInfo } from "@/lib/vehicle";

const VehicleInfoFields = ({ value, onChange }: { value: VehicleInfo; onChange: (v: VehicleInfo) => void }) => (
  <div className="rounded-xl border border-border bg-card p-4 space-y-3">
    <div className="flex items-center gap-2">
      <Car className="h-4 w-4 text-eden-brand" />
      <p className="text-sm font-medium">Claim, Customer & Vehicle Information</p>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {VEHICLE_FIELDS.map(f => (
        <div key={f.key} className="space-y-1.5">
          <Label>{f.label}</Label>
          <Input
            value={value[f.key] || ""}
            placeholder={f.placeholder}
            onChange={e => onChange({ ...value, [f.key]: e.target.value })}
            className="bg-secondary"
          />
        </div>
      ))}
    </div>
  </div>
);

export default VehicleInfoFields;
