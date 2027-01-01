CREATE TYPE "public"."card_status" AS ENUM('active', 'revoked');--> statement-breakpoint
CREATE TABLE "cards" (
	"id" text PRIMARY KEY NOT NULL,
	"status" "card_status" DEFAULT 'active' NOT NULL,
	"summary_iv" text NOT NULL,
	"summary_ct" text NOT NULL,
	"full_salt" text,
	"full_iv" text,
	"full_ct" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"revoked_at" timestamp with time zone
);
