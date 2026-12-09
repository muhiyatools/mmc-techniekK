import { notFound } from "next/navigation";
import { ContentEditor, type MediaLite, type Option } from "@/components/admin/ContentEditor";
import { AdminHeader } from "@/components/admin/Shell";
import { requirePage } from "@/lib/admin/auth";
import { CONTENT_TYPES, isContentKey } from "@/lib/admin/content-types";
import { adminTitle, getTr } from "@/lib/admin/lang";
import { t } from "@/lib/i18n/config";
import { createClient } from "@/lib/supabase/server";

export const generateMetadata = () => adminTitle("Bewerken");

/** Defaults for a new row: draft, Dutch empty. */
function blank(fields: (typeof CONTENT_TYPES)[string]["fields"]) {
  const row: Record<string, unknown> = { status: "draft" };
  for (const f of fields) {
    if (f.kind === "select" && f.key !== "status" && !f.nullable) row[f.key] = f.options[0]?.value;
    if (f.kind === "number" && f.key === "rating") row[f.key] = 5;
    if (f.kind === "relationMulti" || f.kind === "gallery" || f.kind === "steps" || f.kind === "variants") row[f.key] = [];
  }
  return row;
}

export default async function EditPage({ params }: PageProps<"/admin/inhoud/[type]/[id]">) {
  await requirePage("editor");
  const { tr } = await getTr();
  const { type: key, id } = await params;
  if (!isContentKey(key)) notFound();
  const type = CONTENT_TYPES[key];
  const isNew = id === "nieuw";
  if (!isNew && !/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = await createClient();

  // The row, its link tables and the option lists load in parallel, not one after another.
  const needServices = type.fields.some((f) => (f.kind === "relation" || f.kind === "relationMulti") && f.source === "services");
  const needBrands = type.fields.some((f) => f.kind === "relationMulti" && f.source === "brands");
  const linkFields = isNew ? [] : type.fields.filter((f) => f.kind === "relationMulti" || f.kind === "gallery");
  const [rowRes, linkRes, servicesRes, brandsRes] = await Promise.all([
    isNew ? Promise.resolve(null) : db.from(type.table as "pages").select("*").eq("id", id).maybeSingle(),
    Promise.all(
      linkFields.map((f) =>
        f.kind === "relationMulti"
          ? db.from(f.table as "product_brands").select("*").eq(f.fk as "product_id", id)
          : f.kind === "gallery"
            ? db.from(f.table as "product_images").select("media_id, sort_order").eq(f.fk as "product_id", id).order("sort_order")
            : Promise.resolve({ data: [] }),
      ),
    ),
    needServices ? db.from("services").select("id, title").order("sort_order") : Promise.resolve({ data: null }),
    needBrands ? db.from("brands").select("id, name").eq("kind", "supplier").order("name") : Promise.resolve({ data: null }),
  ]);

  let row: Record<string, unknown> = blank(type.fields);
  if (!isNew) {
    if (!rowRes?.data) notFound();
    row = rowRes.data as unknown as Record<string, unknown>;
    linkFields.forEach((f, i) => {
      const links = (linkRes[i].data ?? []) as Record<string, string>[];
      if (f.kind === "relationMulti") row[f.key] = links.map((l) => l[f.other]);
      if (f.kind === "gallery") row[f.key] = links.map((l) => l.media_id);
    });
  }

  // Options for relation fields
  const options: Record<string, Option[]> = {};
  if (servicesRes.data) options.services = servicesRes.data.map((s) => ({ value: s.id, label: t(s.title, "nl") as string }));
  if (brandsRes.data) options.brands = brandsRes.data.map((b) => ({ value: b.id, label: b.name }));

  // Media referenced by this row
  const mediaIds = type.fields.flatMap((f) => (f.kind === "media" && row[f.key] ? [row[f.key] as string] : f.kind === "gallery" ? ((row[f.key] as string[]) ?? []) : []));
  const media: Record<string, MediaLite> = {};
  if (mediaIds.length) {
    const { data } = await db.from("media").select("id, bucket, path, alt, dominant_color").in("id", mediaIds);
    for (const m of data ?? []) media[m.id] = m as unknown as MediaLite;
  }

  const titleValue = row[type.titleKey];
  const singular = tr(type.singular);
  const title = isNew ? tr("Nieuw {singular}", { singular }) : (typeof titleValue === "object" ? (t(titleValue, "nl") as string) : String(titleValue ?? "")) || singular;

  return (
    <>
      <AdminHeader crumbs={[{ label: tr(type.label), href: `/admin/inhoud/${key}` }, { label: isNew ? tr("Nieuw") : title }]} title={title} />
      <ContentEditor
        typeKey={key}
        typeLabel={tr(type.label)}
        singular={singular}
        id={isNew ? null : id}
        fields={type.fields}
        initial={row}
        options={options}
        media={media}
        publicPath={type.publicPath && !isNew ? type.publicPath(row) : null}
      />
    </>
  );
}
