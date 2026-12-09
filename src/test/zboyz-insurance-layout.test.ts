import { describe, it, expect } from "vitest";
import { formatVehicle } from "@/lib/vehicle";

describe("Z Boyz insurance invoice details", () => {
  it("shows claim number first, then the customer's name and number", () => {
    const out = formatVehicle({ claim_number: "763997", customer_name: "Sabelo Nacobo", customer_phone: "082 123 4567", make_model: "VW Polo" }).split("\n");
    expect(out[0]).toBe("Claim No: 763997");
    expect(out[1]).toBe("Customer: Sabelo Nacobo | Tel: 082 123 4567");
    expect(out[2]).toBe("Vehicle: VW Polo");
  });
});

describe("Z Boyz claim block", () => {
  it("lists claim number, customer name, then customer address", () => {
    expect(formatVehicle({ claim_number: "763997", customer_name: "Sabelo Nacobo", customer_address: "Auction Nation, Durban" }))
      .toBe("Claim No: 763997\nCustomer: Sabelo Nacobo\nAddress: Auction Nation, Durban");
  });
});
