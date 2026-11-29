import { FlaskConical, ShieldCheck } from "lucide-react";

export function SampleDataBadge({
  isSample,
  compact = false,
}: {
  isSample: boolean;
  compact?: boolean;
}) {
  if (isSample) {
    return (
      <span
        title="Demonstration record — excluded from verified real-world impact statistics"
        className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800"
      >
        <FlaskConical className="h-3 w-3" />
        {compact ? "Sample" : "Sample Data"}
      </span>
    );
  }

  return (
    <span
      title="Submitted real community record"
      className="inline-flex items-center gap-1 rounded-full border border-forest-200 bg-forest-50 px-2.5 py-0.5 text-[11px] font-semibold text-forest-800"
    >
      <ShieldCheck className="h-3 w-3 text-forest-600" />
      {compact ? "Actual" : "Actual Data"}
    </span>
  );
}
