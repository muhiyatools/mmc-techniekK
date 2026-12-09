import Link from "next/link";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/admin/SignOutButton";
import { LangSwitch } from "@/components/admin/Lang";
import { getAdminUser } from "@/lib/admin/auth";
import { adminTitle, getTr } from "@/lib/admin/lang";

export const generateMetadata = () => adminTitle("Geen toegang");

export default async function NoAccessPage() {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");
  const { tr } = await getTr();
  return (
    <main className="relative grid min-h-dvh place-items-center bg-paper p-4">
      <LangSwitch tone="light" className="absolute right-4 top-4 !bg-white" />
      <div className="flex w-full max-w-[440px] flex-col gap-4 rounded-[20px] border border-line bg-white p-8">
        <h1 className="text-[22px] font-bold">{tr("Geen toegang tot dit onderdeel")}</h1>
        <p className="text-slate">
          {user.active
            ? tr("Uw rol geeft geen toegang tot deze pagina. Vraag de eigenaar om uw rechten aan te passen.")
            : tr("Uw account is nog niet geactiveerd. De eigenaar van MMC Techniek moet u eerst toegang geven.")}
        </p>
        <p className="t-mono text-graphite">{user.email}</p>
        <div className="flex flex-wrap gap-3 pt-2">
          {user.active && (
            <Link href="/admin" className="btn btn-secondary btn-sm btn-plain">
              {tr("Naar het dashboard")}
            </Link>
          )}
          <SignOutButton className="btn btn-secondary btn-sm btn-plain" />
        </div>
      </div>
    </main>
  );
}
