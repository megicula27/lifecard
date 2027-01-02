import { z } from "zod";

const base64url = (length: number) =>
  z
    .string()
    .length(length)
    .regex(/^[A-Za-z0-9_-]+$/);

const sealed = z.object({
  iv: base64url(16), // 12 bytes
  ct: z
    .string()
    .min(1)
    .max(40_000)
    .regex(/^[A-Za-z0-9_-]+$/),
});

/** A 32-byte key wrapped with AES-GCM: 12-byte IV, 48-byte ciphertext. */
const wrappedKey = z.object({ iv: base64url(16), ct: base64url(64) });

export const wrappedMasterSchema = wrappedKey.extend({ salt: base64url(22) });

export const createCardSchema = z.object({
  id: base64url(22), // 16 bytes
  summary: sealed,
  full: sealed.extend({ salt: base64url(22) }).optional(),
  wrappedCardKey: wrappedKey,
});

export const cardIdSchema = base64url(22);
