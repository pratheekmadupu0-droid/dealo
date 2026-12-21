"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bell,
  Database,
  DollarSign,
  FileText,
  FolderTree,
  Globe,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  MousePointerClick,
  Package,
  Settings,
  Store,
  Users,
  X,
  Handshake,
} from "lucide-react";
import { DealoLogo } from "@/components/brand/DealoLogo";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Merchants & Connect", href: "/admin/merchants", icon: Handshake },
  { label: "Product Manager", href: "/admin/products", icon: Package },
  { label: "Categories & Brands", href: "/admin/categories", icon: FolderTree },
  { label: "Retailer Manager", href: "/admin/retailers", icon: Store },
  { label: "Affiliate Center", href: "/admin/affiliates", icon: Link2 },
  { label: "Data Feed Manager", href: "/admin/feeds", icon: Database },
  { label: "Price Monitor", href: "/admin/price-monitor", icon: Activity },
  { label: "Revenue Dashboard", href: "/admin/revenue", icon: DollarSign },
  { label: "Click Analytics", href: "/admin/clicks", icon: MousePointerClick },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Notifications", href: "/admin/notifications", icon: Bell },
  { label: "Content Manager", href: "/admin/content", icon: FileText },
  { label: "SEO Manager", href: "/admin/seo", icon: Globe },
  { label: "System Logs", href: "/admin/logs", icon: BarChart3 },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export function AdminShell({
  admin,
  children,
}: {
  admin: { uid: string; email: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  }

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2 pt-1">
          <Link href="/admin" onClick={() => setMobileOpen(false)}>
            <DealoLogo variant="light" size="sm" />
          </Link>
          <span className="rounded-md bg-violet/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-lavender">
            Owner
          </span>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-violet text-pure"
                    : "text-ivory/75 hover:bg-pure/10 hover:text-pure"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-pure/10 pt-4">
        <div className="px-2">
          <p className="truncate text-xs font-semibold text-pure">{admin.email}</p>
          <p className="truncate font-mono text-[10px] text-ivory/50">UID: {admin.uid}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-pure/15 px-3 py-2 text-xs font-semibold text-ivory hover:bg-pure/10 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out &amp; Revoke
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory flex">
      {/* Desktop Dark Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-obsidian text-ivory sticky top-0 h-screen overflow-y-auto">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-68 bg-obsidian text-ivory h-full overflow-y-auto">
            <div className="flex justify-end p-3">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close sidebar"
                className="text-ivory p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {navContent}
          </div>
          <div
            className="flex-1 bg-obsidian/50"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-pure px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden rounded-lg border border-border p-1.5 text-obsidian"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-xs font-semibold text-muted">
              Dealo Operations Console
            </span>
          </div>
          <Link
            href="/"
            className="text-xs font-semibold text-emerald hover:underline"
          >
            View Live Storefront →
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
