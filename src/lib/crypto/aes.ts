import { fromUtf8, randomBytes, utf8, type Bytes } from "./encoding";

const IV_LENGTH = 12; // 96-bit random IV, new for every encryption

export type Sealed = { iv: Bytes; ciphertext: Bytes };

export function importAesKey(
  raw: Bytes,
  extractable = false,
): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", raw, "AES-GCM", extractable, [
    "encrypt",
    "decrypt",
  ]);
}

export async function seal(
  key: CryptoKey,
  plaintext: Bytes,
  aad: Bytes,
): Promise<Sealed> {
  const iv = randomBytes(IV_LENGTH);
  const buffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: aad },
    key,
    plaintext,
  );
  return { iv, ciphertext: new Uint8Array(buffer) };
}

export async function open(
  key: CryptoKey,
  sealed: Sealed,
  aad: Bytes,
): Promise<Bytes> {
  const buffer = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: sealed.iv, additionalData: aad },
    key,
    sealed.ciphertext,
  );
  return new Uint8Array(buffer);
}

export function sealJson(
  key: CryptoKey,
  data: unknown,
  aad: Bytes,
): Promise<Sealed> {
  return seal(key, utf8(JSON.stringify(data)), aad);
}

export async function openJson<T>(
  key: CryptoKey,
  sealed: Sealed,
  aad: Bytes,
): Promise<T> {
  return JSON.parse(fromUtf8(await open(key, sealed, aad))) as T;
}
