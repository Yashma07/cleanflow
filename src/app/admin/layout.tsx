import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AdminNav } from "@/components/layout/AdminNav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/login");
  }
  if (currentUser.role !== "ADMIN") {
    redirect("/profile");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block rounded-full bg-forest-800 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-limeflow-300">
            Coordinator Command Center
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-forest-950">
            CLEANFLOW Administration
          </h1>
        </div>
        <p className="text-xs text-forest-600">
          Signed in as <strong>{currentUser.name}</strong> ({currentUser.email})
        </p>
      </div>

      <AdminNav />
      {children}
    </div>
  );
}
