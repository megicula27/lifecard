"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Copy, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { loadMyCards, type MyCard } from "@/lib/keys/my-cards";
import { CardQr } from "./card-qr";

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "no-key" }
  | { status: "ready"; cards: MyCard[] };

export function MyCards() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadMyCards()
      .then((cards) => {
        if (cancelled) return;
        setState(
          cards === null ? { status: "no-key" } : { status: "ready", cards },
        );
      })
      .catch(() => !cancelled && setState({ status: "error" }));
    return () => {
      cancelled = true;
    };
  }, []);

  if (state.status === "loading") {
    return <p className="text-on-surface-variant">Loading…</p>;
  }
  if (state.status === "error") {
    return (
      <p role="alert" className="text-error">
        Could not load your card. Please reload.
      </p>
    );
  }
  if (state.status === "no-key") {
    return (
      <Card className="space-y-2">
        <p className="font-semibold">This device has no encryption key yet</p>
        <p className="text-[15px] text-on-surface-variant">
          Sign out and sign in again, then enter your recovery key.
        </p>
      </Card>
    );
  }
  if (state.cards.length === 0) {
    return (
      <Card className="space-y-4">
        <p className="text-[15px] text-on-surface-variant">
          You don&apos;t have a LifeCard yet.
        </p>
        <Link
          href="/setup"
          className="inline-flex h-12 items-center rounded-lg bg-primary px-5 font-semibold text-on-primary"
        >
          Create my LifeCard
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My LifeCard</h1>
      {state.cards.map((card) => (
        <Card key={card.cardId} elevated className="space-y-4">
          <CardQr url={card.url} />
          <p className="text-center text-[13px] text-on-surface-variant">
            First responders scan this code. No app or login needed.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="secondary"
              onClick={async () => {
                await navigator.clipboard.writeText(card.url);
                setCopied(card.cardId);
              }}
            >
              <Copy className="size-4" aria-hidden />
              {copied === card.cardId ? "Copied" : "Copy link"}
            </Button>
            <a
              href={card.url}
              target="_blank"
              rel="noopener"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface-container-lowest px-4 text-[15px] font-semibold"
            >
              <ExternalLink className="size-4" aria-hidden />
              Preview
            </a>
          </div>
        </Card>
      ))}
    </div>
  );
}
