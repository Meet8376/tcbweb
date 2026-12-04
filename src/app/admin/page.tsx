import { redirect } from "next/navigation";
import { Suspense } from "react";
import Dashboard from "@/components/admin/Dashboard";
import { isAdmin } from "@/lib/auth";
import { readContent, storageConfigured } from "@/lib/content/store";

async function AdminHome() {
  if (!(await isAdmin())) redirect("/admin/login");
  const content = await readContent();
  return <Dashboard content={content} storageReady={storageConfigured()} />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="grid min-h-svh place-items-center font-mono text-xs text-subtle">loading admin…</div>}>
      <AdminHome />
    </Suspense>
  );
}
