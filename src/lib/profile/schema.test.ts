import { describe, expect, it } from "vitest";
import {
  basicsSchema,
  contactsSchema,
  emptyDraft,
  getErrors,
  historySchema,
  medicationsSchema,
  profileSchema,
} from "./schema";

const valid = {
  ...emptyDraft,
  name: "Clara Lindqvist",
  dob: "1989-04-14",
  bloodType: "O-",
  allergies: [{ name: "Penicillin", severity: "severe" }],
  conditions: [{ name: "Type 1 Diabetes", severity: "critical" }],
  medications: [
    { name: "Insulin Lispro", dose: "10 units", frequency: "Before meals" },
  ],
  contacts: [{ name: "Henrik", relation: "Spouse", phone: "+49 170 1234567" }],
};

describe("profile schema", () => {
  it("accepts a complete profile", () => {
    expect(profileSchema.safeParse(valid).success).toBe(true);
  });

  it("requires name, date of birth and blood type", () => {
    const errors = getErrors(basicsSchema, emptyDraft);
    expect(errors.name).toBeDefined();
    expect(errors.dob).toBeDefined();
    expect(errors.bloodType).toBeDefined();
  });

  it("rejects a date of birth in the future", () => {
    expect(
      getErrors(basicsSchema, { ...valid, dob: "2999-01-01" }).dob,
    ).toBeDefined();
  });

  it("allows empty allergies, conditions and medications", () => {
    const empty = { allergies: [], conditions: [], medications: [] };
    expect(getErrors(historySchema, empty)).toEqual({});
    expect(getErrors(medicationsSchema, empty)).toEqual({});
  });

  it("flags incomplete medications per field", () => {
    const errors = getErrors(medicationsSchema, {
      medications: [{ name: "Insulin", dose: "", frequency: "Daily" }],
    });
    expect(errors["medications.0.dose"]).toBeDefined();
  });

  it("requires a contact with a valid phone number", () => {
    expect(
      getErrors(contactsSchema, { contacts: [], language: "en" }).contacts,
    ).toBeDefined();
    const errors = getErrors(contactsSchema, {
      contacts: [{ name: "A", relation: "B", phone: "abc" }],
      language: "en",
    });
    expect(errors["contacts.0.phone"]).toBeDefined();
  });
});
