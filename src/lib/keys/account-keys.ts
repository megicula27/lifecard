import { importAesKey } from "@/lib/crypto/aes";
import { randomBytes } from "@/lib/crypto/encoding";
import {
  generateRecoveryKey,
  unwrapMasterKey,
  wrapMasterKey,
} from "@/lib/crypto/keys";
import { loadMasterKey, saveMasterKey } from "./device-store";
import {
  wrappedFromText,
  wrappedToText,
  type WrappedMasterText,
} from "./wrapped";

/** At signup: new master key, wrapped by a new recovery key. Returns the recovery key to show once. */
export async function createAccountKeys(): Promise<{ recoveryKey: string }> {
  const master = randomBytes(32);
  const recoveryKey = generateRecoveryKey();
  const wrapped = wrappedToText(await wrapMasterKey(master, recoveryKey));

  const response = await fetch("/api/keys", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(wrapped),
  });
  if (!response.ok) throw new Error("Could not save key material");

  await saveMasterKey(await importAesKey(master, false));
  return { recoveryKey };
}

/** On a new device: unwrap the master key with the recovery key. Throws if the key is wrong. */
export async function restoreAccountKeys(recoveryKey: string): Promise<void> {
  const response = await fetch("/api/keys");
  if (!response.ok) throw new Error("No key material");
  const wrapped = wrappedFromText((await response.json()) as WrappedMasterText);
  const master = await unwrapMasterKey(wrapped, recoveryKey);
  await saveMasterKey(await importAesKey(master, false));
}

export async function hasDeviceKey(): Promise<boolean> {
  return (await loadMasterKey()) !== null;
}
