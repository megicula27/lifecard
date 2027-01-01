import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { cards } from "@/db/schema";
import { cardIdSchema } from "@/lib/api/card-payload";

const headers = { "Cache-Control": "no-store" };

export async function GET(
  _request: Request,
  ctx: { params: Promise<{ cardId: string }> },
) {
  const { cardId } = await ctx.params;
  const notFound = () =>
    Response.json({ error: "Not found" }, { status: 404, headers });

  if (!cardIdSchema.safeParse(cardId).success) return notFound();

  const [card] = await getDb()
    .select()
    .from(cards)
    .where(and(eq(cards.id, cardId), eq(cards.status, "active")))
    .limit(1);

  // Unknown and revoked cards get the same answer on purpose.
  if (!card) return notFound();

  return Response.json(
    {
      summary: { iv: card.summaryIv, ct: card.summaryCt },
      full:
        card.fullCt && card.fullIv && card.fullSalt
          ? { salt: card.fullSalt, iv: card.fullIv, ct: card.fullCt }
          : null,
    },
    { headers },
  );
}
