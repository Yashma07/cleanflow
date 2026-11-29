export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}

export function formatDateTime(date: string | Date): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(date));
}

export function formatKg(kg: number): string {
  return `${Number(kg || 0).toLocaleString("en-US", {
    maximumFractionDigits: 1,
  })} kg`;
}

export const WASTE_TYPE_LABELS: Record<string, string> = {
  PLASTIC: "Plastic & Packaging",
  INDUSTRIAL: "Industrial Runoff",
  SEWAGE: "Sewage / Organic",
  MIXED: "Mixed Solid Waste",
  OTHER: "Other Debris",
};

export const SEVERITY_STYLES: Record<string, { label: string; badge: string }> = {
  LOW: {
    label: "Low",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  MEDIUM: {
    label: "Medium",
    badge: "bg-amber-50 text-amber-800 border-amber-200",
  },
  HIGH: {
    label: "High",
    badge: "bg-orange-50 text-orange-800 border-orange-200",
  },
  CRITICAL: {
    label: "Critical",
    badge: "bg-rose-50 text-rose-800 border-rose-200",
  },
};

export const REPORT_STATUS_STYLES: Record<
  string,
  { label: string; badge: string; markerColor: "amber" | "teal" | "lime" | "forest" | "rose" }
> = {
  PENDING: {
    label: "Pending",
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    markerColor: "amber",
  },
  VERIFIED: {
    label: "Under Review",
    badge: "bg-river-50 text-river-700 border-river-100",
    markerColor: "teal",
  },
  SCHEDULED: {
    label: "Action Planned",
    badge: "bg-limeflow-100 text-limeflow-800 border-limeflow-300",
    markerColor: "lime",
  },
  CLEANED: {
    label: "Resolved",
    badge: "bg-forest-100 text-forest-800 border-forest-300",
    markerColor: "forest",
  },
  REJECTED: {
    label: "Rejected",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    markerColor: "rose",
  },
};

export const EVENT_STATUS_STYLES: Record<string, { label: string; badge: string }> = {
  UPCOMING: {
    label: "Upcoming",
    badge: "bg-limeflow-100 text-limeflow-800 border-limeflow-300",
  },
  ONGOING: {
    label: "In Progress",
    badge: "bg-amber-100 text-amber-800 border-amber-300",
  },
  COMPLETED: {
    label: "Completed",
    badge: "bg-forest-100 text-forest-800 border-forest-300",
  },
  CANCELLED: {
    label: "Cancelled",
    badge: "bg-slate-100 text-slate-600 border-slate-200",
  },
};
