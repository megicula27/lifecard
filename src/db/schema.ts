import { pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const cardStatus = pgEnum("card_status", ["active", "revoked"]);

export const cards = pgTable("cards", {
  id: text("id").primaryKey(), // 128-bit random ID, base64url
  status: cardStatus("status").notNull().default("active"),
  summaryIv: text("summary_iv").notNull(),
  summaryCt: text("summary_ct").notNull(),
  fullSalt: text("full_salt"),
  fullIv: text("full_iv"),
  fullCt: text("full_ct"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
});
