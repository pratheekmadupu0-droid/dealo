import React from "react";
import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/auth/admin-guard";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminSession();

  if (!session.ok) {
    redirect("/admin/login");
  }

  return <AdminShell admin={session.admin}>{children}</AdminShell>;
}
