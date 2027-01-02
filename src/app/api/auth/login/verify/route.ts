import {
  verifyAuthenticationResponse,
  type AuthenticationResponseJSON,
  type AuthenticatorTransport,
} from "@simplewebauthn/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { passkeys } from "@/db/schema";
import { getWebAuthnConfig } from "@/lib/auth/config";
import { consumeChallenge, createSession } from "@/lib/auth/session";
import { fromBase64Url } from "@/lib/crypto/encoding";

export async function POST(request: Request) {
  const body = (await request
    .json()
    .catch(() => null)) as AuthenticationResponseJSON | null;
  const saved = await consumeChallenge("login");
  if (!body || typeof body.id !== "string" || !saved) {
    return Response.json({ error: "Sign-in expired" }, { status: 400 });
  }

  const db = getDb();
  const [passkey] = await db
    .select()
    .from(passkeys)
    .where(eq(passkeys.id, body.id))
    .limit(1);
  if (!passkey) {
    return Response.json({ error: "Passkey not recognised" }, { status: 401 });
  }

  const { rpID, origin } = getWebAuthnConfig();
  try {
    const verification = await verifyAuthenticationResponse({
      response: body,
      expectedChallenge: saved.challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      credential: {
        id: passkey.id,
        publicKey: fromBase64Url(passkey.publicKey),
        counter: passkey.counter,
        transports: (passkey.transports ?? undefined) as
          | AuthenticatorTransport[]
          | undefined,
      },
    });
    if (!verification.verified) {
      return Response.json({ error: "Verification failed" }, { status: 401 });
    }
    await db
      .update(passkeys)
      .set({ counter: verification.authenticationInfo.newCounter })
      .where(eq(passkeys.id, passkey.id));
    await createSession(passkey.userId);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Verification failed" }, { status: 401 });
  }
}
