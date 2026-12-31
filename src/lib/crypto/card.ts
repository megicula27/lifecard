import { importAesKey, openJson, sealJson, type Sealed } from "./aes";
import {
  fromBase64Url,
  randomBytes,
  toBase64Url,
  utf8,
  type Bytes,
} from "./encoding";
import { deriveFullKey, PBKDF2_ITERATIONS } from "./keys";

const FORMAT_VERSION = 1;

/** Text form of encrypted data, safe for JSON and the database. */
export type SealedText = { iv: string; ct: string };
export type SealedFull = SealedText & { salt: string };

function encodeSealed(s: Sealed): SealedText {
  return { iv: toBase64Url(s.iv), ct: toBase64Url(s.ciphertext) };
}

function decodeSealed(t: SealedText): Sealed {
  return { iv: fromBase64Url(t.iv), ciphertext: fromBase64Url(t.ct) };
}

/** Binds ciphertext to one card and one purpose, so blobs cannot be swapped. */
function aad(cardId: string, purpose: "summary" | "full"): Bytes {
  return utf8(`lifecard/v${FORMAT_VERSION}/${cardId}/${purpose}`);
}

export function newCardId(): string {
  return toBase64Url(randomBytes(16)); // 128 bits
}

export function newCardKey(): Bytes {
  return randomBytes(32); // 256 bits
}

export async function encryptSummary(
  cardKey: Bytes,
  cardId: string,
  data: unknown,
): Promise<SealedText> {
  const key = await importAesKey(cardKey);
  return encodeSealed(await sealJson(key, data, aad(cardId, "summary")));
}

export async function decryptSummary<T>(
  cardKey: Bytes,
  cardId: string,
  sealed: SealedText,
): Promise<T> {
  const key = await importAesKey(cardKey);
  return openJson<T>(key, decodeSealed(sealed), aad(cardId, "summary"));
}

export async function encryptFull(
  cardKey: Bytes,
  cardId: string,
  pin: string,
  data: unknown,
  iterations = PBKDF2_ITERATIONS,
): Promise<SealedFull> {
  const salt = randomBytes(16);
  const key = await deriveFullKey(cardKey, pin, salt, iterations);
  const sealed = await sealJson(key, data, aad(cardId, "full"));
  return { ...encodeSealed(sealed), salt: toBase64Url(salt) };
}

export async function decryptFull<T>(
  cardKey: Bytes,
  cardId: string,
  pin: string,
  sealed: SealedFull,
  iterations = PBKDF2_ITERATIONS,
): Promise<T> {
  const key = await deriveFullKey(
    cardKey,
    pin,
    fromBase64Url(sealed.salt),
    iterations,
  );
  return openJson<T>(key, decodeSealed(sealed), aad(cardId, "full"));
}

/** The key sits after the # and is never sent to the server. */
export function buildCardUrl(
  origin: string,
  cardId: string,
  cardKey: Bytes,
): string {
  return `${origin}/e/${cardId}#${toBase64Url(cardKey)}`;
}

export function parseCardUrl(url: string): { cardId: string; cardKey: Bytes } {
  const parsed = new URL(url);
  const match = parsed.pathname.match(/^\/e\/([A-Za-z0-9_-]+)$/);
  const keyText = parsed.hash.slice(1);
  if (!match || !keyText) throw new Error("Invalid card URL");
  const cardKey = fromBase64Url(keyText);
  if (cardKey.length !== 32) throw new Error("Invalid card key");
  return { cardId: match[1], cardKey };
}
