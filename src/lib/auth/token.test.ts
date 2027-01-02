import { describe, expect, it } from "vitest";
import { hashToken, newToken } from "./token";

describe("session tokens", () => {
  it("creates unique 256-bit tokens", () => {
    const token = newToken();
    expect(token).toHaveLength(43);
    expect(token).not.toBe(newToken());
  });

  it("hashes deterministically to 64 hex characters", async () => {
    const token = newToken();
    const hash = await hashToken(token);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(await hashToken(token)).toBe(hash);
    expect(await hashToken(newToken())).not.toBe(hash);
  });
});
