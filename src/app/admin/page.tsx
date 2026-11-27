import { Suspense } from "react";
import { isAdmin, isAdminConfigured } from "@/lib/auth";
import { getStorageMode, readContent } from "@/lib/store";
import { Dashboard } from "@/components/admin/dashboard";
import { LoginForm } from "@/components/admin/login-form";

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminGate />
    </Suspense>
  );
}

async function AdminGate() {
  const authed = await isAdmin();
  if (!authed) return <LoginForm configured={isAdminConfigured()} />;

  // Always read fresh (uncached) content for editing.
  const content = await readContent();
  const uploads = process.env.BLOB_READ_WRITE_TOKEN ? "blob" : process.env.VERCEL ? "none" : "local";
  return <Dashboard initial={content} storage={getStorageMode()} uploads={uploads} />;
}

function AdminLoading() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <div className="size-8 animate-spin rounded-full border-2 border-white/10 border-t-accent" />
    </div>
  );
}
