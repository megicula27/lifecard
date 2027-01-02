import { LogoutButton } from "@/components/auth/logout-button";

export default function Page() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Settings</h1>
      <LogoutButton />
    </div>
  );
}
