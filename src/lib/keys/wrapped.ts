import { fromBase64Url, toBase64Url } from "@/lib/crypto/encoding";
import type { WrappedMaster } from "@/lib/crypto/keys";

export type WrappedMasterText = { salt: string; iv: string; ct: string };

export function wrappedToText(w: WrappedMaster): WrappedMasterText {
  return {
    salt: toBase64Url(w.salt),
    iv: toBase64Url(w.iv),
    ct: toBase64Url(w.ciphertext),
  };
}

export function wrappedFromText(t: WrappedMasterText): WrappedMaster {
  return {
    salt: fromBase64Url(t.salt),
    iv: fromBase64Url(t.iv),
    ciphertext: fromBase64Url(t.ct),
  };
}
