import { MediaLibrary } from "@/components/admin/MediaLibrary";
import { AdminHeader } from "@/components/admin/Shell";
import { listMedia } from "@/lib/admin/actions";
import { requirePage } from "@/lib/admin/auth";
import { adminTitle, getTr } from "@/lib/admin/lang";

export const generateMetadata = () => adminTitle("Media");

export default async function MediaPage() {
  await requirePage("editor");
  const { tr } = await getTr();
  const media = await listMedia();
  return (
    <>
      <AdminHeader crumbs={[{ label: tr("Website") }, { label: tr("Media") }]} title={tr("Media")} description={tr("Eigen foto's van projecten en producten. Elke foto heeft een beschrijving (alt-tekst) nodig.")} />
      <MediaLibrary initial={media} />
    </>
  );
}
