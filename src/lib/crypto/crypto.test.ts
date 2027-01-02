import { describe, expect, it } from "vitest";
import { importAesKey, open, seal } from "./aes";
import {
  buildCardUrl,
  decryptFull,
  decryptSummary,
  encryptFull,
  encryptSummary,
  newCardId,
  newCardKey,
  parseCardUrl,
  unwrapCardKey,
  wrapCardKey,
} from "./card";
import { fromBase64Url, randomBytes, toBase64Url, utf8 } from "./encoding";
import { generateRecoveryKey, unwrapMasterKey, wrapMasterKey } from "./keys";

const FAST = 1000; // fewer PBKDF2 iterations to keep tests quick
const profile = {
  name: "Clara Lindqvist",
  bloodType: "O-",
  allergies: ["Penicillin"],
};

describe("encoding", () => {
  it("round-trips every byte value through base64url", () => {
    const all = new Uint8Array(256).map((_, i) => i);
    const text = toBase64Url(all);
    expect(text).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(fromBase64Url(text)).toEqual(all);
  });
});

describe("AES-GCM", () => {
  it("decrypts what it encrypted", async () => {
    const key = await importAesKey(randomBytes(32));
    const sealed = await seal(key, utf8("hello"), utf8("aad"));
    expect(await open(key, sealed, utf8("aad"))).toEqual(utf8("hello"));
  });

  it("fails with the wrong key", async () => {
    const sealed = await seal(
      await importAesKey(randomBytes(32)),
      utf8("x"),
      utf8("a"),
    );
    await expect(
      open(await importAesKey(randomBytes(32)), sealed, utf8("a")),
    ).rejects.toThrow();
  });

  it("fails with the wrong AAD", async () => {
    const key = await importAesKey(randomBytes(32));
    const sealed = await seal(key, utf8("x"), utf8("a"));
    await expect(open(key, sealed, utf8("b"))).rejects.toThrow();
  });

  it("detects tampered ciphertext", async () => {
    const key = await importAesKey(randomBytes(32));
    const sealed = await seal(key, utf8("secret"), utf8("a"));
    const bad = new Uint8Array(sealed.ciphertext);
    bad[0] ^= 1;
    await expect(
      open(key, { ...sealed, ciphertext: bad }, utf8("a")),
    ).rejects.toThrow();
  });

  it("uses a fresh IV every time", async () => {
    const key = await importAesKey(randomBytes(32));
    const ivs = new Set<string>();
    for (let i = 0; i < 200; i++) {
      ivs.add(toBase64Url((await seal(key, utf8("x"), utf8("a"))).iv));
    }
    expect(ivs.size).toBe(200);
  });
});

describe("card summary", () => {
  it("round-trips the profile", async () => {
    const id = newCardId();
    const key = newCardKey();
    const sealed = await encryptSummary(key, id, profile);
    expect(await decryptSummary(key, id, sealed)).toEqual(profile);
  });

  it("does not contain plaintext", async () => {
    const sealed = await encryptSummary(newCardKey(), newCardId(), profile);
    expect(JSON.stringify(sealed)).not.toContain("Clara");
  });

  it("cannot be moved to another card ID", async () => {
    const key = newCardKey();
    const sealed = await encryptSummary(key, newCardId(), profile);
    await expect(decryptSummary(key, newCardId(), sealed)).rejects.toThrow();
  });
});

describe("full notes (PIN level)", () => {
  it("opens with the right PIN", async () => {
    const id = newCardId();
    const key = newCardKey();
    const sealed = await encryptFull(key, id, "4829", { notes: "x" }, FAST);
    expect(await decryptFull(key, id, "4829", sealed, FAST)).toEqual({
      notes: "x",
    });
  });

  it("fails with the wrong PIN", async () => {
    const id = newCardId();
    const key = newCardKey();
    const sealed = await encryptFull(key, id, "4829", { notes: "x" }, FAST);
    await expect(decryptFull(key, id, "0000", sealed, FAST)).rejects.toThrow();
  });

  it("fails with the right PIN but the wrong card key", async () => {
    const id = newCardId();
    const sealed = await encryptFull(
      newCardKey(),
      id,
      "4829",
      { notes: "x" },
      FAST,
    );
    await expect(
      decryptFull(newCardKey(), id, "4829", sealed, FAST),
    ).rejects.toThrow();
  });

  it("rejects a badly formatted PIN", async () => {
    await expect(
      encryptFull(newCardKey(), newCardId(), "12", {}, FAST),
    ).rejects.toThrow();
  });
});

describe("card URL", () => {
  it("round-trips and keeps the key in the fragment", () => {
    const id = newCardId();
    const key = newCardKey();
    const url = buildCardUrl("https://lifecard.example", id, key);
    expect(new URL(url).search).toBe("");
    expect(new URL(url).hash).toBe(`#${toBase64Url(key)}`);
    expect(parseCardUrl(url)).toEqual({ cardId: id, cardKey: key });
  });

  it("rejects URLs without a valid key", () => {
    expect(() => parseCardUrl("https://x.example/e/abc")).toThrow();
    expect(() => parseCardUrl("https://x.example/e/abc#AAAA")).toThrow();
  });
});

describe("recovery key", () => {
  it("has 6 groups of 4 characters", () => {
    expect(generateRecoveryKey()).toMatch(
      /^([0-9A-HJKMNP-TV-Z]{4}-){5}[0-9A-HJKMNP-TV-Z]{4}$/,
    );
  });

  it("restores the master key, tolerating typing differences", async () => {
    const master = randomBytes(32);
    const recovery = generateRecoveryKey();
    const wrapped = await wrapMasterKey(master, recovery);
    const typed = recovery.toLowerCase().replaceAll("-", " ");
    expect(await unwrapMasterKey(wrapped, typed)).toEqual(master);
  });

  it("fails with a different recovery key", async () => {
    const wrapped = await wrapMasterKey(randomBytes(32), generateRecoveryKey());
    await expect(
      unwrapMasterKey(wrapped, generateRecoveryKey()),
    ).rejects.toThrow();
  });
});

describe("card key wrapping", () => {
  it("restores the card key with the master key", async () => {
    const master = await importAesKey(randomBytes(32));
    const id = newCardId();
    const cardKey = newCardKey();
    const wrapped = await wrapCardKey(master, id, cardKey);
    expect(await unwrapCardKey(master, id, wrapped)).toEqual(cardKey);
  });

  it("fails with another master key or another card ID", async () => {
    const master = await importAesKey(randomBytes(32));
    const id = newCardId();
    const wrapped = await wrapCardKey(master, id, newCardKey());
    await expect(
      unwrapCardKey(await importAesKey(randomBytes(32)), id, wrapped),
    ).rejects.toThrow();
    await expect(unwrapCardKey(master, newCardId(), wrapped)).rejects.toThrow();
  });
});
