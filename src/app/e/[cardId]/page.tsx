import type { Metadata } from "next";
import { ResponderView } from "@/components/responder/responder-view";

export const metadata: Metadata = {
  title: "Emergency medical information",
  robots: { index: false, follow: false },
};

export default function ResponderPage() {
  return (
    <main className="mx-auto w-full max-w-xl flex-1 p-4">
      <ResponderView />
    </main>
  );
}
