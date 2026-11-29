"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  Droplets,
  Menu,
  X,
  Shield,
  UserCheck,
  LogOut,
  PlusCircle,
} from "lucide-react";

export interface NavUser {
  id: string;
  name: string;
  email: string;
  role: "PUBLIC_USER" | "VOLUNTEER" | "ADMIN";
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  linkUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/awareness", label: "Awareness" },
  { href: "/events", label: "Events" },
  { href: "/gallery", label: "Gallery" },
  { href: "/report", label: "Report" },
  { href: "/track", label: "Track Report" },
];

export function Navbar({ initialUser }: { initialUser: NavUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    setNotifOpen(false);
    setMobileOpen(false);
    if (!initialUser) return;
    let active = true;

    fetch("/api/notifications")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setNotifications(data.notifications ?? []);
          setUnreadCount(data.unreadCount ?? 0);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [initialUser, pathname]);

  async function markAllRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
      setMobileOpen(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-forest-100/90 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-800 text-limeflow-300 shadow-sm transition-transform duration-200 group-hover:scale-105">
            <Droplets className="h-5 w-5" />
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-forest-950">
              CLEAN<span className="text-forest-600">FLOW</span>
            </span>
            <p className="hidden text-[10px] font-medium uppercase tracking-widest text-forest-500 sm:block">
              River Restoration Platform
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-0.5 lg:flex">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-forest-50 text-forest-900 font-semibold"
                    : "text-forest-700 hover:bg-forest-50/70 hover:text-forest-950"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth / Role Actions */}
        <div className="hidden items-center gap-2 lg:flex">
          {initialUser ? (
            <>
              {/* In-App Notifications Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-forest-200 bg-white text-forest-800 transition hover:bg-forest-50"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-limeflow-400 px-1 text-[10px] font-extrabold text-forest-950">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-forest-200 bg-white p-3 shadow-xl">
                    <div className="mb-2 flex items-center justify-between border-b border-forest-100 pb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-forest-800">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-forest-700 hover:underline"
                        >
                          <CheckCheck className="h-3 w-3" />
                          Mark all read
                        </button>
                      )}
                    </div>
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-forest-500">
                        No notifications yet.
                      </p>
                    ) : (
                      <div className="max-h-72 space-y-2 overflow-y-auto">
                        {notifications.map((n) => (
                          <Link
                            key={n.id}
                            href={n.linkUrl || "/profile"}
                            onClick={() => setNotifOpen(false)}
                            className={`block rounded-xl border p-2.5 text-xs transition ${
                              n.isRead
                                ? "border-forest-100 bg-white text-forest-700"
                                : "border-limeflow-300 bg-limeflow-50/70 text-forest-950"
                            }`}
                          >
                            <p className="font-bold">{n.title}</p>
                            <p className="mt-0.5 text-[11px] text-forest-600">
                              {n.message}
                            </p>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {initialUser.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                    pathname.startsWith("/admin")
                      ? "border-forest-800 bg-forest-800 text-limeflow-300"
                      : "border-forest-200 bg-forest-50 text-forest-900 hover:bg-forest-100"
                  }`}
                >
                  <Shield className="h-3.5 w-3.5" />
                  Admin
                </Link>
              )}
              <Link
                href="/profile"
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  pathname.startsWith("/profile")
                    ? "border-limeflow-400 bg-limeflow-100 text-forest-950"
                    : "border-forest-200 bg-white text-forest-800 hover:bg-forest-50"
                }`}
              >
                <UserCheck className="h-3.5 w-3.5 text-forest-600" />
                {initialUser.name.split(" ")[0]}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium text-forest-600 transition hover:bg-rose-50 hover:text-rose-700"
                title="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
                Exit
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-xl px-3.5 py-2 text-sm font-semibold text-forest-800 transition hover:bg-forest-50"
              >
                Sign In
              </Link>
              <Link href="/register" className="btn-lime !py-2 !px-4 !text-xs">
                <PlusCircle className="h-3.5 w-3.5" />
                Join Cleanup
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-xl border border-forest-200 p-2 text-forest-800 lg:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-forest-100 bg-white px-4 pb-5 pt-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-forest-100 text-forest-950 font-semibold"
                      : "text-forest-800 hover:bg-forest-50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-forest-100 pt-4">
            {initialUser ? (
              <>
                {initialUser.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full"
                  >
                    <Shield className="h-4 w-4" />
                    Admin Dashboard
                  </Link>
                )}
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary w-full"
                >
                  <UserCheck className="h-4 w-4" />
                  Profile ({initialUser.name}) {unreadCount > 0 ? `· ${unreadCount} alerts` : ""}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-lime"
                >
                  Join Cleanup
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
