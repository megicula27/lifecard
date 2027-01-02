import {
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
export const cardStatus = pgEnum("card_status", ["active", "revoked"]);

export const cards = pgTable("cards", {
  id: text("id").primaryKey(), // 128-bit random ID, base64url
  profileId: uuid("profile_id").references(() => profiles.id, {
    onDelete: "cascade",
  }),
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
export const users = pgTable("users", {
  id: uuid("id").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const passkeys = pgTable("passkeys", {
  id: text("id").primaryKey(), // credential ID, base64url
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  publicKey: text("public_key").notNull(), // base64url
  counter: integer("counter").notNull().default(0),
  transports: text("transports").array(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(), // SHA-256 of the cookie token, never the token itself
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const challenges = pgTable("challenges", {
  id: text("id").primaryKey(), // SHA-256 of the cookie token
  purpose: text("purpose").notNull(), // "register" | "login"
  challenge: text("challenge").notNull(),
  pendingUserId: uuid("pending_user_id"),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});
export const keyMaterial = pgTable("key_material", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  // Master key, wrapped by the recovery key in the browser
  recoverySalt: text("recovery_salt").notNull(),
  recoveryIv: text("recovery_iv").notNull(),
  recoveryCt: text("recovery_ct").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  // Card key, wrapped by the master key in the browser
  wrappedCardKeyIv: text("wrapped_card_key_iv").notNull(),
  wrappedCardKeyCt: text("wrapped_card_key_ct").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
