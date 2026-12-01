import type { Metadata } from "next";
import { isAdmin, isAuthConfigured } from "@/lib/auth";
import { getContentForEditing, getLastSavedAt, isStoreConfigured } from "@/lib/store";
import { LoginForm } from "./LoginForm";
import { AdminEditor } from "./AdminEditor";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!isAuthConfigured()) {
    return (
      <Notice title="Admin is not set up">
        Set an <code className="text-cyan">ADMIN_PASSWORD</code> environment variable (in{" "}
        <code className="text-cyan">.env.local</code> locally, or in your Vercel project settings) and restart.
      </Notice>
    );
  }

  if (!(await isAdmin())) return <LoginForm />;

  let content;
  let lastSavedAt: string | null = null;
  let loadError: string | null = null;
  try {
    [content, lastSavedAt] = await Promise.all([getContentForEditing(), getLastSavedAt()]);
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Could not load content.";
  }

  if (!content) {
    return <Notice title="Could not load content">{loadError}</Notice>;
  }

  return (
    <AdminEditor
      initial={content}
      initialSavedAt={lastSavedAt}
      storeConfigured={isStoreConfigured()}
      blobConfigured={Boolean(process.env.BLOB_READ_WRITE_TOKEN)}
    />
  );
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-bg p-6">
      <div className="w-full max-w-md rounded-md border border-line bg-surface p-6">
        <h1 className="mb-2 font-display text-2xl text-fg">{title}</h1>
        <p className="text-sm leading-relaxed text-muted">{children}</p>
      </div>
    </main>
  );
}
