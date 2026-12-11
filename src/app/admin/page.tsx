import { Suspense } from "react";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { readBookings, readCmsFresh } from "@/lib/cms/data";
import { blobEnabled } from "@/lib/cms/store";
import { AdminApp } from "./AdminApp";

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="p-10 text-[10px] tracking-[0.35em] text-mute uppercase">Loading…</p>}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  if (!(await isAdmin())) redirect("/admin/login");
  const [cms, bookings] = await Promise.all([readCmsFresh(), readBookings()]);
  const blob = blobEnabled();
  return (
    <AdminApp
      items={cms.items}
      settings={cms.settings}
      bookings={bookings}
      uploadMode={blob ? "blob" : "local"}
      readOnly={!blob && !!process.env.VERCEL}
    />
  );
}
