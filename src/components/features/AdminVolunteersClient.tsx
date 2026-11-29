"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search, Shield, UserCheck, UserX } from "lucide-react";
import { formatDate, formatKg } from "@/lib/formatters";

export interface VolunteerRow {
  id: string;
  name: string;
  email: string;
  role: "PUBLIC_USER" | "VOLUNTEER" | "ADMIN";
  isActive: boolean;
  createdAt: string;
  volunteerProfile: {
    city: string;
    availability: string;
    eventsAttended: number;
    totalHours: number;
    totalWasteKg: number;
  } | null;
  _count: {
    registrations: number;
    reports: number;
  };
}

export function AdminVolunteersClient({
  initialVolunteers,
  currentAdminId,
}: {
  initialVolunteers: VolunteerRow[];
  currentAdminId: string;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<"newest" | "attended" | "hours">("newest");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const q = search.trim().toLowerCase();
  const filtered = initialVolunteers
    .filter((v) => (roleFilter === "ALL" ? true : v.role === roleFilter))
    .filter((v) =>
      statusFilter === "ALL"
        ? true
        : statusFilter === "ACTIVE"
          ? v.isActive
          : !v.isActive
    )
    .filter((v) =>
      q
        ? v.name.toLowerCase().includes(q) ||
          v.email.toLowerCase().includes(q) ||
          (v.volunteerProfile?.city ?? "").toLowerCase().includes(q)
        : true
    )
    .sort((a, b) => {
      if (sortBy === "attended") {
        return (
          (b.volunteerProfile?.eventsAttended ?? 0) -
          (a.volunteerProfile?.eventsAttended ?? 0)
        );
      }
      if (sortBy === "hours") {
        return (
          (b.volunteerProfile?.totalHours ?? 0) -
          (a.volunteerProfile?.totalHours ?? 0)
        );
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  async function updateUser(
    id: string,
    payload: { isActive?: boolean; role?: string }
  ) {
    setBusyId(id);
    setFeedback("");
    setError("");
    try {
      const res = await fetch(`/api/volunteers/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Update failed.");
        return;
      }
      setFeedback("Volunteer permissions updated.");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="surface-card grid gap-3 p-4 md:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-forest-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, city..."
            className="input-field pl-10"
          />
        </div>
        <select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="input-field"
        >
          <option value="ALL">All Roles</option>
          <option value="VOLUNTEER">Volunteers</option>
          <option value="PUBLIC_USER">Public Users</option>
          <option value="ADMIN">Administrators</option>
        </select>
        <select
          aria-label="Filter by account status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field"
        >
          <option value="ALL">All Account Statuses</option>
          <option value="ACTIVE">Active Only</option>
          <option value="SUSPENDED">Suspended Only</option>
        </select>
        <select
          aria-label="Sort members"
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as "newest" | "attended" | "hours")
          }
          className="input-field"
        >
          <option value="newest">Sort: Newest Members</option>
          <option value="attended">Sort: Most Attended</option>
          <option value="hours">Sort: Most Field Hours</option>
        </select>
      </div>

      {(feedback || error) && (
        <div className="flex flex-wrap gap-2">
          {feedback && (
            <span className="rounded-lg bg-limeflow-100 px-3 py-1.5 text-xs font-semibold text-forest-900">
              {feedback}
            </span>
          )}
          {error && (
            <span className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800">
              {error}
            </span>
          )}
        </div>
      )}

      <div className="surface-card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-forest-100 bg-forest-50/60 text-xs uppercase tracking-wider text-forest-700">
            <tr>
              <th className="px-5 py-3.5">Member</th>
              <th className="px-5 py-3.5">Role</th>
              <th className="px-5 py-3.5">Location</th>
              <th className="px-5 py-3.5">Verified Impact</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-forest-100">
            {filtered.map((user) => (
              <tr key={user.id} className="hover:bg-forest-50/40">
                <td className="px-5 py-4">
                  <p className="font-semibold text-forest-950">{user.name}</p>
                  <p className="text-xs text-forest-600">{user.email}</p>
                  <p className="text-[11px] text-forest-500">
                    Joined {formatDate(user.createdAt)}
                  </p>
                </td>
                <td className="px-5 py-4">
                  <span className="inline-flex items-center gap-1 rounded-full border border-forest-200 bg-forest-50 px-2.5 py-0.5 text-xs font-semibold text-forest-900">
                    {user.role === "ADMIN" && <Shield className="h-3 w-3" />}
                    {user.role}
                  </span>
                </td>
                <td className="px-5 py-4 text-xs text-forest-700">
                  {user.volunteerProfile ? (
                    <>
                      <p className="font-semibold">{user.volunteerProfile.city}</p>
                      <p>{user.volunteerProfile.availability}</p>
                    </>
                  ) : (
                    <span className="text-forest-400">No volunteer profile</span>
                  )}
                </td>
                <td className="px-5 py-4 text-xs text-forest-700">
                  <p>
                    {user.volunteerProfile?.eventsAttended ?? 0} attended ·{" "}
                    {user.volunteerProfile?.totalHours ?? 0} hrs
                  </p>
                  <p className="text-forest-500">
                    {formatKg(user.volunteerProfile?.totalWasteKg ?? 0)} ·{" "}
                    {user._count.reports} reports
                  </p>
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      user.isActive
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-rose-200 bg-rose-50 text-rose-700"
                    }`}
                  >
                    {user.isActive ? "Active" : "Suspended"}
                  </span>
                </td>
                <td className="px-5 py-4 text-right">
                  {user.id === currentAdminId ? (
                    <span className="text-xs text-forest-400">Current Admin</span>
                  ) : (
                    <div className="inline-flex gap-2">
                      <select
                        aria-label={`Change role for ${user.name}`}
                        disabled={busyId === user.id}
                        value={user.role}
                        onChange={(e) =>
                          updateUser(user.id, { role: e.target.value })
                        }
                        className="rounded-lg border border-forest-200 bg-white px-2 py-1 text-xs font-medium text-forest-800"
                      >
                        <option value="PUBLIC_USER">PUBLIC_USER</option>
                        <option value="VOLUNTEER">VOLUNTEER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>

                      <button
                        type="button"
                        disabled={busyId === user.id}
                        onClick={() =>
                          updateUser(user.id, { isActive: !user.isActive })
                        }
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                          user.isActive
                            ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                            : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                        }`}
                      >
                        {user.isActive ? (
                          <>
                            <UserX className="h-3.5 w-3.5" />
                            Suspend
                          </>
                        ) : (
                          <>
                            <UserCheck className="h-3.5 w-3.5" />
                            Activate
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
