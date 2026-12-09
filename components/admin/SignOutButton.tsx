"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";
import { useTr } from "./Lang";

export function SignOutButton({ className = "", children }: { className?: string; children?: React.ReactNode }) {
  const router = useRouter();
  const { tr } = useTr();
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        await createClient().auth.signOut();
        router.replace("/admin/login");
        router.refresh();
      }}
    >
      {children ?? tr("Uitloggen")}
    </button>
  );
}
