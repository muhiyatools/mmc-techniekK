"use client";

import { useTr } from "@/components/admin/Lang";

/** Shown at once on every admin navigation, so a click never feels frozen while the server loads data. */
export default function AdminLoading() {
  const { tr } = useTr();
  return (
    <div aria-busy="true" aria-live="polite" className="flex flex-col">
      <span className="sr-only">{tr("Laden…")}</span>
      <div className="flex flex-col gap-3 border-b border-line px-4 pb-5 pt-5 sm:px-6">
        <span className="admin-skel h-3 w-32" />
        <span className="admin-skel h-7 w-64" />
      </div>
      <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className="admin-skel h-28 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
