import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSessionUserId } from "@/lib/auth/session";

export async function AuthGate({ children }: { children: ReactNode }) {
  const userId = await getSessionUserId();
  if (!userId) redirect("/signin");
  return <>{children}</>;
}
