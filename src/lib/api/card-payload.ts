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

export const createCardSchema = z.object({
  id: base64url(22), // 16 bytes
  summary: sealed,
  full: sealed.extend({ salt: base64url(22) }).optional(),
});

export const cardIdSchema = base64url(22);
