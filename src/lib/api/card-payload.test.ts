import { describe, expect, it } from "vitest";
import {
  cardIdSchema,
  createCardSchema,
  wrappedMasterSchema,
} from "./card-payload";

const id = "Ou5r941szneHKo086ALzVQ";
const wrappedCardKey = { iv: "AAAAAAAAAAAAAAAA", ct: "A".repeat(64) };
const valid = {
  id,
  summary: { iv: "AAAAAAAAAAAAAAAA", ct: "abc_def-123" },
  wrappedCardKey,
};

describe("card payload", () => {
  it("accepts a valid payload", () => {
    expect(createCardSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects a wrong-length ID or IV", () => {
    expect(createCardSchema.safeParse({ ...valid, id: "short" }).success).toBe(
      false,
    );
    expect(
      createCardSchema.safeParse({
        ...valid,
        summary: { ...valid.summary, iv: "AAAA" },
      }).success,
    ).toBe(false);
  });

  it("rejects characters outside base64url", () => {
    const bad = { ...valid, summary: { ...valid.summary, ct: "<script>" } };
    expect(createCardSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects oversized ciphertext", () => {
    const big = {
      ...valid,
      summary: { ...valid.summary, ct: "a".repeat(40_001) },
    };
    expect(createCardSchema.safeParse(big).success).toBe(false);
  });

  it("validates card IDs", () => {
    expect(cardIdSchema.safeParse(id).success).toBe(true);
    expect(cardIdSchema.safeParse("../etc/passwd").success).toBe(false);
  });
  it("requires the wrapped card key", () => {
    expect(
      createCardSchema.safeParse({ id, summary: valid.summary }).success,
    ).toBe(false);
  });

  it("validates the wrapped master key", () => {
    expect(
      wrappedMasterSchema.safeParse({ ...wrappedCardKey, salt: "A".repeat(22) })
        .success,
    ).toBe(true);
    expect(
      wrappedMasterSchema.safeParse({ ...wrappedCardKey, salt: "x" }).success,
    ).toBe(false);
  });
});
