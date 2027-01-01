import { z } from "zod";

export const BLOOD_TYPES = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;
export const ALLERGY_SEVERITIES = ["severe", "moderate", "mild"] as const;
export const CONDITION_SEVERITIES = [
  "critical",
  "moderate",
  "managed",
] as const;
export const LANGUAGES = ["en", "de"] as const;

const required = (max: number) =>
  z.string().trim().min(1, "Required").max(max, `Max ${max} characters`);

const allergySchema = z.object({
  name: required(60),
  severity: z.enum(ALLERGY_SEVERITIES),
});
const conditionSchema = z.object({
  name: required(60),
  severity: z.enum(CONDITION_SEVERITIES),
});
const medicationSchema = z.object({
  name: required(60),
  dose: required(40),
  frequency: required(40),
});
const contactSchema = z.object({
  name: required(80),
  relation: required(40),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{7,20}$/, "Enter a valid phone number"),
});

export const basicsSchema = z.object({
  name: required(100),
  dob: z.string().refine((value) => {
    const date = new Date(value);
    return value !== "" && !Number.isNaN(date.getTime()) && date <= new Date();
  }, "Enter a valid date of birth"),
  bloodType: z.enum(BLOOD_TYPES, { error: "Choose a blood type" }),
});

export const historySchema = z.object({
  allergies: z.array(allergySchema).max(30),
  conditions: z.array(conditionSchema).max(30),
});

export const medicationsSchema = z.object({
  medications: z.array(medicationSchema).max(30),
});

export const contactsSchema = z.object({
  contacts: z
    .array(contactSchema)
    .min(1, "Add at least one emergency contact")
    .max(3),
  language: z.enum(LANGUAGES),
});

export const profileSchema = z.object({
  ...basicsSchema.shape,
  ...historySchema.shape,
  ...medicationsSchema.shape,
  ...contactsSchema.shape,
});

export type Profile = z.infer<typeof profileSchema>;

/** The form state: like Profile, but blood type may still be unselected. */
export type Draft = Omit<Profile, "bloodType"> & {
  bloodType: Profile["bloodType"] | "";
};

export const emptyDraft: Draft = {
  name: "",
  dob: "",
  bloodType: "",
  allergies: [],
  conditions: [],
  medications: [],
  contacts: [{ name: "", relation: "", phone: "" }],
  language: "en",
};

export type Errors = Record<string, string>;

/** Maps zod issues to { "contacts.0.phone": "message" } (first message per field). */
export function getErrors(schema: z.ZodType, data: unknown): Errors {
  const result = schema.safeParse(data);
  if (result.success) return {};
  const errors: Errors = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join(".");
    if (!(key in errors)) errors[key] = issue.message;
  }
  return errors;
}
