import Link from "next/link";
import { FlaskConical, ShieldCheck, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { BeforeAfterSlider } from "@/components/features/BeforeAfterSlider";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const items = await prisma.galleryTransformation.findMany({
    orderBy: { cleanedDate: "desc" },
  });

  const realCount = items.filter((i) => !i.isSample).length;
  const sampleCount = items.filter((i) => i.isSample).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <span className="inline-block rounded-full bg-limeflow-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-forest-900">
            Visual Proof of Restoration
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
            Before &amp; After Cleaning Gallery
          </h1>
          <p className="mt-2 text-base text-forest-700">
            Drag the slider across each riverbank card to compare pollution before
            cleanup with the restored shoreline after volunteer action.
          </p>
        </div>

        <Link href="/events" className="btn-primary">
          Join Next Cleanup
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Transparency Strip */}
      <div className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-forest-200 bg-white p-4 text-xs text-forest-800">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <ShieldCheck className="h-4 w-4 text-forest-600" />
          Actual Documented Transformations: <strong>{realCount}</strong>
        </span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-amber-800">
          <FlaskConical className="h-4 w-4 text-amber-600" />
          Sample Demo Previews: <strong>{sampleCount}</strong> (always labeled clearly)
        </span>
      </div>

      {items.length === 0 ? (
        <div className="surface-card mt-8 p-10 text-center">
          <p className="font-semibold text-forest-900">
            No transformations published yet.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-7 md:grid-cols-2">
          {items.map((item) => (
            <BeforeAfterSlider
              key={item.id}
              item={{
                ...item,
                cleanedDate: item.cleanedDate.toISOString(),
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
