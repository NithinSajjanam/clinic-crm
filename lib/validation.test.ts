import { describe, expect, it } from "vitest";
import { validateLeadPatch, validateNewLead } from "./validation";

describe("validateNewLead", () => {
  it("accepts a minimal valid lead with defaults", () => {
    const r = validateNewLead({ name: "Test", phone: "+91 98765 43210", treatment: "Cleaning" });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.status).toBe("new");
      expect(r.value.source).toBe("WhatsApp");
      expect(r.value.followUpAt).toBeNull();
      expect(r.value.valueInr).toBe(0);
    }
  });
  it("rejects missing name/phone/treatment", () => {
    const r = validateNewLead({});
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.length).toBe(3);
  });
  it("rejects bad phone, status, source, date and value", () => {
    const r = validateNewLead({
      name: "T", phone: "123", treatment: "X", status: "bogus",
      source: "Carrier pigeon", followUpAt: "29-12-2026", valueInr: -5,
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.length).toBe(5);
  });
  it("rejects non-object bodies", () => {
    expect(validateNewLead(null).ok).toBe(false);
    expect(validateNewLead("lead").ok).toBe(false);
    expect(validateNewLead([]).ok).toBe(false);
  });
});

describe("validateLeadPatch", () => {
  it("accepts a status + follow-up patch", () => {
    const r = validateLeadPatch({ status: "appointment", followUpAt: "2026-12-30" });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toEqual({ status: "appointment", followUpAt: "2026-12-30" });
  });
  it("allows clearing followUpAt with null", () => {
    const r = validateLeadPatch({ followUpAt: null });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.followUpAt).toBeNull();
  });
  it("rejects empty and invalid patches", () => {
    expect(validateLeadPatch({}).ok).toBe(false);
    expect(validateLeadPatch({ status: "nope" }).ok).toBe(false);
    expect(validateLeadPatch({ phone: "12" }).ok).toBe(false);
  });
});
