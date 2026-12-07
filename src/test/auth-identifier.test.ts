import { describe, expect, it } from "vitest";
import { normalizeLoginIdentifier } from "@/lib/auth-identifier";

describe("private admin sign-in identifiers", () => {
  it("maps the approved smiso username to its private auth identity", () => {
    expect(normalizeLoginIdentifier("smiso")).toBe("smiso@app.local");
  });

  it("accepts the username with different casing and surrounding spaces", () => {
    expect(normalizeLoginIdentifier("  SmIsO  ")).toBe("smiso@app.local");
  });

  it("leaves approved email addresses usable", () => {
    expect(normalizeLoginIdentifier("wandilem60@gmail.com")).toBe("wandilem60@gmail.com");
  });

  it("does not turn other usernames into approved identities", () => {
    expect(normalizeLoginIdentifier("another-user")).toBe("another-user");
  });
});
