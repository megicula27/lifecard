import { randomBytes, toBase64Url, utf8 } from "../crypto/encoding";

export function newToken(): string {
  return toBase64Url(randomBytes(32));
}

export async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", utf8(token));
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
