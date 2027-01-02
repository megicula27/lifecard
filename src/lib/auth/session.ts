import { and, eq, gt, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { getDb } from "@/db";
import { challenges, sessions } from "@/db/schema";
import { hashToken, newToken } from "./token";

const SESSION_COOKIE = "lc_session";
const CHALLENGE_COOKIE = "lc_challenge";
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const CHALLENGE_MS = 5 * 60 * 1000;

const cookieBase = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export async function createSession(userId: string) {
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_MS);
  await getDb()
    .insert(sessions)
    .values({ id: await hashToken(token), userId, expiresAt });
  (await cookies()).set(SESSION_COOKIE, token, {
    ...cookieBase,
    expires: expiresAt,
  });
}

export async function getSessionUserId(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [row] = await getDb()
    .select({ userId: sessions.userId })
    .from(sessions)
    .where(
      and(
        eq(sessions.id, await hashToken(token)),
        gt(sessions.expiresAt, sql`now()`),
      ),
    )
    .limit(1);
  return row?.userId ?? null;
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await getDb()
      .delete(sessions)
      .where(eq(sessions.id, await hashToken(token)));
  }
  jar.delete(SESSION_COOKIE);
}

export async function saveChallenge(
  purpose: "register" | "login",
  challenge: string,
  pendingUserId?: string,
) {
  const token = newToken();
  await getDb()
    .insert(challenges)
    .values({
      id: await hashToken(token),
      purpose,
      challenge,
      pendingUserId,
      expiresAt: new Date(Date.now() + CHALLENGE_MS),
    });
  (await cookies()).set(CHALLENGE_COOKIE, token, {
    ...cookieBase,
    maxAge: CHALLENGE_MS / 1000,
  });
}

/** Single use: the challenge row is deleted when it is read. */
export async function consumeChallenge(purpose: "register" | "login") {
  const jar = await cookies();
  const token = jar.get(CHALLENGE_COOKIE)?.value;
  if (!token) return null;
  jar.delete(CHALLENGE_COOKIE);
  const [row] = await getDb()
    .delete(challenges)
    .where(
      and(
        eq(challenges.id, await hashToken(token)),
        eq(challenges.purpose, purpose),
        gt(challenges.expiresAt, sql`now()`),
      ),
    )
    .returning();
  return row
    ? { challenge: row.challenge, pendingUserId: row.pendingUserId }
    : null;
}
