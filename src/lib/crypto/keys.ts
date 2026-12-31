import { importAesKey, open, seal, type Sealed } from "./aes";
import { concatBytes, randomBytes, utf8, type Bytes } from "./encoding";

export const PIN_LENGTH = 4;
export const PBKDF2_ITERATIONS = 600_000;

export function isValidPin(pin: string): boolean {
  return new RegExp(`^\\d{${PIN_LENGTH}}$`).test(pin);
}

async function hkdf(ikm: Bytes, salt: Bytes, info: string): Promise<Bytes> {
  const base = await crypto.subtle.importKey("raw", ikm, "HKDF", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: "HKDF", hash: "SHA-256", salt, info: utf8(info) },
    base,
    256,
  );
  return new Uint8Array(bits);
}

async function pbkdf2(
  secret: string,
  salt: Bytes,
  iterations: number,
): Promise<Bytes> {
  const base = await crypto.subtle.importKey(
    "raw",
    utf8(secret),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    base,
    256,
  );
  return new Uint8Array(bits);
}

/** Key for the extended notes: needs the QR key AND the PIN. */
export async function deriveFullKey(
  cardKey: Bytes,
  pin: string,
  salt: Bytes,
  iterations = PBKDF2_ITERATIONS,
): Promise<CryptoKey> {
  if (!isValidPin(pin)) throw new Error("Invalid PIN format");
  const pinKey = await pbkdf2(pin, salt, iterations);
  const raw = await hkdf(
    concatBytes(cardKey, pinKey),
    salt,
    "lifecard/full/v1",
  );
  return importAesKey(raw);
}

/* ---------- Recovery key: 120 bits, 24 characters, Crockford base32 ---------- */

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const RECOVERY_BYTES = 15;
const RECOVERY_CHARS = 24;

function encodeBase32(bytes: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
    value &= (1 << bits) - 1;
  }
  return out;
}

function decodeBase32(text: string): Bytes {
  const out: number[] = [];
  let bits = 0;
  let value = 0;
  for (const char of text) {
    const index = ALPHABET.indexOf(char);
    if (index < 0) throw new Error("Invalid recovery key");
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
    value &= (1 << bits) - 1;
  }
  return new Uint8Array(out);
}

/** Returns e.g. K7M9-P4XQ-2V8N-R6WT-9H3J-L5CY */
export function generateRecoveryKey(): string {
  return encodeBase32(randomBytes(RECOVERY_BYTES)).match(/.{4}/g)!.join("-");
}

export function normalizeRecoveryKey(input: string): string {
  const clean = input
    .toUpperCase()
    .replace(/[\s-]/g, "")
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1");
  if (clean.length !== RECOVERY_CHARS) throw new Error("Invalid recovery key");
  return clean;
}

async function recoveryWrapKey(
  recoveryKey: string,
  salt: Bytes,
): Promise<CryptoKey> {
  const secret = decodeBase32(normalizeRecoveryKey(recoveryKey));
  return importAesKey(await hkdf(secret, salt, "lifecard/recovery/v1"));
}

export type WrappedMaster = Sealed & { salt: Bytes };

const MASTER_AAD = utf8("lifecard/master/v1");

export async function wrapMasterKey(
  master: Bytes,
  recoveryKey: string,
): Promise<WrappedMaster> {
  const salt = randomBytes(16);
  const sealed = await seal(
    await recoveryWrapKey(recoveryKey, salt),
    master,
    MASTER_AAD,
  );
  return { ...sealed, salt };
}

export async function unwrapMasterKey(
  wrapped: WrappedMaster,
  recoveryKey: string,
): Promise<Bytes> {
  return open(
    await recoveryWrapKey(recoveryKey, wrapped.salt),
    wrapped,
    MASTER_AAD,
  );
}
