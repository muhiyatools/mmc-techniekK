import { AccountForm } from "@/components/admin/AccountForm";
import { AdminHeader } from "@/components/admin/Shell";
import { requirePage, ROLE_LABEL } from "@/lib/admin/auth";
import { adminTitle, getTr } from "@/lib/admin/lang";

export const generateMetadata = () => adminTitle("Mijn account");

export default async function AccountAdmin({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requirePage("editor");
  const sp = await searchParams;
  const { tr } = await getTr();
  return (
    <>
      <AdminHeader crumbs={[{ label: tr("Beheer") }, { label: tr("Mijn account") }]} title={tr("Mijn account")} description={`${user.email} · ${tr(ROLE_LABEL[user.role])}`} />
      <AccountForm name={user.name} welcome={sp.welkom === "1"} />
    </>
  );
}
