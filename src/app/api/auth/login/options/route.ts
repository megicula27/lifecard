import { generateAuthenticationOptions } from "@simplewebauthn/server";
import { getWebAuthnConfig } from "@/lib/auth/config";
import { saveChallenge } from "@/lib/auth/session";

export async function POST() {
  const { rpID } = getWebAuthnConfig();
  const options = await generateAuthenticationOptions({
    rpID,
    userVerification: "preferred",
  });
  await saveChallenge("login", options.challenge);
  return Response.json(options, { headers: { "Cache-Control": "no-store" } });
}
