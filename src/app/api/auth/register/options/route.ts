import { generateRegistrationOptions } from "@simplewebauthn/server";
import { getWebAuthnConfig } from "@/lib/auth/config";
import { saveChallenge } from "@/lib/auth/session";

export async function POST() {
  const { rpID, rpName } = getWebAuthnConfig();
  const userId = crypto.randomUUID();

  const options = await generateRegistrationOptions({
    rpName,
    rpID,
    userName: `LifeCard ${userId.slice(0, 4)}`,
    userID: new TextEncoder().encode(userId),
    attestationType: "none",
    authenticatorSelection: {
      residentKey: "required",
      userVerification: "preferred",
    },
  });

  await saveChallenge("register", options.challenge, userId);
  return Response.json(options, { headers: { "Cache-Control": "no-store" } });
}
