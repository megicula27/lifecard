import { getDb } from "@/db";
import { cards } from "@/db/schema";
import { createCardSchema } from "@/lib/api/card-payload";

export async function POST(request: Request) {
  const parsed = createCardSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return Response.json({ error: "Invalid payload" }, { status: 400 });
  }
  const { id, summary, full } = parsed.data;

  const inserted = await getDb()
    .insert(cards)
    .values({
      id,
      summaryIv: summary.iv,
      summaryCt: summary.ct,
      fullSalt: full?.salt,
      fullIv: full?.iv,
      fullCt: full?.ct,
    })
    .onConflictDoNothing()
    .returning({ id: cards.id });

  if (inserted.length === 0) {
    return Response.json({ error: "Card already exists" }, { status: 409 });
  }
  return Response.json({ id }, { status: 201 });
}
