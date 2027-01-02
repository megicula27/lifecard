import { Suspense } from "react";
import { AuthGate } from "@/components/auth/auth-gate";
import { ProfileWizard } from "@/components/wizard/profile-wizard";

export default function SetupPage() {
  return (
    <div className="mx-auto w-full max-w-xl flex-1">
      <Suspense fallback={null}>
        <AuthGate>
          <ProfileWizard />
        </AuthGate>
      </Suspense>
    </div>
  );
}
