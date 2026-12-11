import { Suspense } from "react";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { readBookings, readCmsFresh } from "@/lib/cms/data";
import { blobEnabled, blobHasRwToken } from "@/lib/cms/store";
import { readIgAuth, refreshIgTokenIfDue } from "@/lib/instagram";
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
  await refreshIgTokenIfDue();
  const [cms, bookings, ig] = await Promise.all([readCmsFresh(), readBookings(), readIgAuth()]);
  const blob = blobEnabled();
  return (
    <AdminApp
      items={cms.items}
      hidden={cms.hidden}
      settings={cms.settings}
      bookings={bookings}
      uploadMode={blobHasRwToken() ? "blob" : blob ? "presigned" : "local"}
      readOnly={!blob && !!process.env.VERCEL}
      instagram={{
        connected: !!(ig?.token || process.env.INSTAGRAM_ACCESS_TOKEN),
        username: ig?.username ?? null,
        expiresAt: ig?.expiresAt ?? null,
        fromEnv: !!process.env.INSTAGRAM_ACCESS_TOKEN,
      }}
    />
  );
}
