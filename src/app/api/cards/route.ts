import { and, asc, count, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { cards, profiles } from "@/db/schema";
import { createCardSchema } from "@/lib/api/card-payload";
import { getSessionUserId } from "@/lib/auth/session";

const MAX_PROFILES = 5;

export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId)
    return Response.json({ error: "Not signed in" }, { status: 401 });

  const parsed = createCardSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return Response.json({ error: "Invalid payload" }, { status: 400 });
  const { id, summary, full, wrappedCardKey } = parsed.data;

  const db = getDb();
  const [{ total }] = await db
    .select({ total: count() })
    .from(profiles)
    .where(eq(profiles.userId, userId));
  if (total >= MAX_PROFILES) {
    return Response.json({ error: "Profile limit reached" }, { status: 403 });
  }

  const profileId = crypto.randomUUID();
  try {
    await db.batch([
      db.insert(profiles).values({
        id: profileId,
        userId,
        wrappedCardKeyIv: wrappedCardKey.iv,
        wrappedCardKeyCt: wrappedCardKey.ct,
      }),
      db.insert(cards).values({
        id,
        profileId,
        summaryIv: summary.iv,
        summaryCt: summary.ct,
        fullSalt: full?.salt,
        fullIv: full?.iv,
        fullCt: full?.ct,
      }),
    ]);
  } catch {
    return Response.json({ error: "Card already exists" }, { status: 409 });
  }
  return Response.json({ id }, { status: 201 });
}
export async function GET() {
  const userId = await getSessionUserId();
  if (!userId)
    return Response.json({ error: "Not signed in" }, { status: 401 });

  const rows = await getDb()
    .select({
      cardId: cards.id,
      wrappedIv: profiles.wrappedCardKeyIv,
      wrappedCt: profiles.wrappedCardKeyCt,
    })
    .from(profiles)
    .innerJoin(cards, eq(cards.profileId, profiles.id))
    .where(and(eq(profiles.userId, userId), eq(cards.status, "active")))
    .orderBy(asc(profiles.createdAt));

  return Response.json(
    {
      cards: rows.map((r) => ({
        cardId: r.cardId,
        wrappedCardKey: { iv: r.wrappedIv, ct: r.wrappedCt },
      })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
