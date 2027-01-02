import {
  verifyRegistrationResponse,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { getDb } from "@/db";
import { passkeys, users } from "@/db/schema";
import { getWebAuthnConfig } from "@/lib/auth/config";
import { consumeChallenge, createSession } from "@/lib/auth/session";
import { toBase64Url } from "@/lib/crypto/encoding";

export async function POST(request: Request) {
  const body = (await request
    .json()
    .catch(() => null)) as RegistrationResponseJSON | null;
  const saved = await consumeChallenge("register");
  if (!body || !saved?.pendingUserId) {
    return Response.json({ error: "Registration expired" }, { status: 400 });
  }

  const { rpID, origin } = getWebAuthnConfig();
  let verification;
  try {
    verification = await verifyRegistrationResponse({
      response: body,
      expectedChallenge: saved.challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
    });
  } catch {
    return Response.json({ error: "Verification failed" }, { status: 400 });
  }
  if (!verification.verified) {
    return Response.json({ error: "Verification failed" }, { status: 400 });
  }

  const { credential } = verification.registrationInfo;
  const userId = saved.pendingUserId;
  const db = getDb();

  await db.batch([
    db.insert(users).values({ id: userId }),
    db.insert(passkeys).values({
      id: credential.id,
      userId,
      publicKey: toBase64Url(credential.publicKey),
      counter: credential.counter,
      transports: credential.transports,
    }),
  ]);

  await createSession(userId);
  return Response.json({ ok: true });
}
