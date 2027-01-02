import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { keyMaterial } from "@/db/schema";
import { wrappedMasterSchema } from "@/lib/api/card-payload";
import { getSessionUserId } from "@/lib/auth/session";

const noStore = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId)
    return Response.json({ error: "Not signed in" }, { status: 401 });

  const parsed = wrappedMasterSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return Response.json({ error: "Invalid payload" }, { status: 400 });

  const inserted = await getDb()
    .insert(keyMaterial)
    .values({
      userId,
      recoverySalt: parsed.data.salt,
      recoveryIv: parsed.data.iv,
      recoveryCt: parsed.data.ct,
    })
    .onConflictDoNothing()
    .returning({ userId: keyMaterial.userId });

  if (inserted.length === 0) {
    return Response.json({ error: "Keys already exist" }, { status: 409 });
  }
  return Response.json({ ok: true }, { status: 201 });
}

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId)
    return Response.json({ error: "Not signed in" }, { status: 401 });

  const [row] = await getDb()
    .select()
    .from(keyMaterial)
    .where(eq(keyMaterial.userId, userId))
    .limit(1);
  if (!row)
    return Response.json(
      { error: "Not found" },
      { status: 404, headers: noStore },
    );

  return Response.json(
    { salt: row.recoverySalt, iv: row.recoveryIv, ct: row.recoveryCt },
    { headers: noStore },
  );
}
