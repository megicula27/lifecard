import { buildCardUrl, unwrapCardKey } from "@/lib/crypto/card";
import { loadMasterKey } from "./device-store";

export type MyCard = { cardId: string; url: string };

/** Returns null when this device has no master key yet. */
export async function loadMyCards(): Promise<MyCard[] | null> {
  const master = await loadMasterKey();
  if (!master) return null;

  const response = await fetch("/api/cards", { cache: "no-store" });
  if (!response.ok) throw new Error(String(response.status));
  const { cards } = (await response.json()) as {
    cards: { cardId: string; wrappedCardKey: { iv: string; ct: string } }[];
  };

  return Promise.all(
    cards.map(async (c) => {
      const cardKey = await unwrapCardKey(master, c.cardId, c.wrappedCardKey);
      return {
        cardId: c.cardId,
        url: buildCardUrl(window.location.origin, c.cardId, cardKey),
      };
    }),
  );
}
