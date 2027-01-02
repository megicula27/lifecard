export function getWebAuthnConfig() {
  const isProd = process.env.NODE_ENV === "production";
  const rpID = process.env.WEBAUTHN_RP_ID ?? (isProd ? undefined : "localhost");
  const origin =
    process.env.WEBAUTHN_ORIGIN ??
    (isProd ? undefined : "http://localhost:3000");
  if (!rpID || !origin) {
    throw new Error(
      "WEBAUTHN_RP_ID and WEBAUTHN_ORIGIN must be set in production",
    );
  }
  return { rpID, origin, rpName: "LifeCard" };
}
