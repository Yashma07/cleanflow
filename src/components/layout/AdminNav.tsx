"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarPlus,
  FileWarning,
  LayoutDashboard,
  Users,
} from "lucide-react";

const ADMIN_TABS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/reports", label: "Pollution Reports", icon: FileWarning },
  { href: "/admin/events", label: "Events & Gallery", icon: CalendarPlus },
  { href: "/admin/volunteers", label: "Volunteers", icon: Users },
  { href: "/admin/analytics", label: "Progress Analytics", icon: BarChart3 },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <div className="mb-8 flex flex-wrap gap-2 rounded-2xl border border-forest-100 bg-white p-2 shadow-card">
      {ADMIN_TABS.map((tab) => {
        const Icon = tab.icon;
        const active = tab.exact
          ? pathname === tab.href
          : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              active
                ? "bg-forest-800 text-limeflow-300 shadow-sm"
                : "text-forest-700 hover:bg-forest-50 hover:text-forest-950"
            }`}
          >
            <Icon className="h-4 w-4" />
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
