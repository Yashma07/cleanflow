import Link from "next/link";
import {
  AlertTriangle,
  Biohazard,
  CheckCircle2,
  Droplets,
  Fish,
  Home,
  Leaf,
  Recycle,
  ShieldAlert,
  Trash2,
  ArrowRight,
} from "lucide-react";

export default function AwarenessPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <span className="inline-block rounded-full bg-limeflow-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-forest-900">
          Environmental Awareness &amp; Field Safety
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-forest-950 sm:text-4xl">
          Understanding River Pollution &amp; Safe Physical Restoration
        </h1>
        <p className="mt-3 text-base leading-relaxed text-forest-700">
          Healthy rivers sustain wildlife, drinking water supplies, and local
          communities. Effective restoration combines{" "}
          <strong className="text-forest-950">prevention at the source</strong>{" "}
          with{" "}
          <strong className="text-forest-950">
            safe, organized physical river cleanups
          </strong>
          .
        </p>
      </div>

      {/* Major River Threats */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-forest-950">
          Primary Sources of River Pollution
        </h2>
        <div className="mt-5 grid gap-6 md:grid-cols-3">
          <article className="surface-card p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Recycle className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-forest-950">
              Plastics &amp; Microplastics
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-forest-700">
              Single-use bottles, bags, wrappers, and foam degrade under sunlight into
              microplastics. Removing plastic debris early from riverbanks prevents
              downstream fragmentation.
            </p>
          </article>

          <article className="surface-card p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
              <Biohazard className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-forest-950">
              Industrial &amp; Chemical Runoff
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-forest-700">
              Oil slicks, paint, solvents, and chemical drums require specialized
              containment. Volunteers must <strong>never touch unknown liquids</strong>
              —report them as Critical hazards immediately.
            </p>
          </article>

          <article className="surface-card p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-100 text-forest-800">
              <Droplets className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-forest-950">
              Organic &amp; Sewage Overloads
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-forest-700">
              Excess nutrients from untreated wastewater and fertilizer runoff trigger
              algal blooms that deplete dissolved oxygen, suffocating fish and river
              invertebrates.
            </p>
          </article>
        </div>
      </section>

      {/* Impact on Aquatic Life & Communities */}
      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="surface-card border-river-100 bg-river-50/40 p-7">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-river-500 text-white">
              <Fish className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-bold text-forest-950">
              Impact on Aquatic Life
            </h2>
          </div>
          <ul className="mt-4 space-y-2.5 text-sm text-forest-800">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-river-700" />
              Entanglement of birds, turtles, and fish in discarded fishing line and
              plastic rings.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-river-700" />
              Toxic chemical bioaccumulation across insects, fish, and river
              predators.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-river-700" />
              Smothered gravel spawning beds caused by heavy debris dams and siltation.
            </li>
          </ul>
        </div>

        <div className="surface-card border-forest-200 bg-forest-50/60 p-7">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-800 text-limeflow-300">
              <Home className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-bold text-forest-950">
              Impact on Local Communities
            </h2>
          </div>
          <ul className="mt-4 space-y-2.5 text-sm text-forest-800">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" />
              Higher water treatment costs and health risks for downstream drinking
              water intakes.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" />
              Blocked culverts and trash jams that worsen localized urban flooding
              during heavy rain.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" />
              Loss of safe recreational greenways, fishing access, and neighborhood
              pride.
            </li>
          </ul>
        </div>
      </section>

      {/* Responsible Waste Disposal & River Protection */}
      <section className="surface-card mt-10 p-7">
        <div className="flex items-center gap-2.5">
          <Trash2 className="h-5 w-5 text-limeflow-600" />
          <h2 className="font-display text-2xl font-bold text-forest-950">
            Responsible Waste Disposal &amp; River Protection Practices
          </h2>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-forest-100 bg-forest-50/40 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-forest-600">
              1. Keep Storm Drains Clean
            </p>
            <p className="mt-1.5 text-sm text-forest-700">
              Never pour cooking oil, paint, soap, or yard chemicals into street
              drains—most storm sewers empty straight into local creeks and rivers.
            </p>
          </div>
          <div className="rounded-2xl border border-forest-100 bg-forest-50/40 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-forest-600">
              2. Sort &amp; Secure Bins
            </p>
            <p className="mt-1.5 text-sm text-forest-700">
              Separate recyclables, secure trash bag tops before windy collection days,
              and take batteries, e-waste, and motor oil to hazardous drop-off depots.
            </p>
          </div>
          <div className="rounded-2xl border border-forest-100 bg-forest-50/40 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-forest-600">
              3. Protect Riparian Buffers
            </p>
            <p className="mt-1.5 text-sm text-forest-700">
              Leave native riverside plants and trees intact—their roots filter runoff
              and hold riverbanks steady during seasonal floods.
            </p>
          </div>
        </div>
      </section>

      {/* Physical Cleanup Safety & Sorting Checklist */}
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="surface-card p-7">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-forest-950">
            <ShieldAlert className="h-5 w-5 text-amber-600" />
            Mandatory Volunteer Safety Rules
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-forest-700">
            <li className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              Always wear closed-toe waterproof boots and cut-resistant gloves.
            </li>
            <li className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              Use litter grabbers for glass, sharp metal, or medical debris—never bare
              hands.
            </li>
            <li className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              Work in buddy pairs and stay off unstable, fast-moving floodbanks.
            </li>
            <li className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              Report hazardous chemical barrels or needles to your event lead
              immediately.
            </li>
          </ul>
        </div>

        <div className="surface-card bg-forest-900 p-7 text-white">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold">
            <Leaf className="h-5 w-5 text-limeflow-400" />
            On-Site Waste Sorting Protocol
          </h2>
          <div className="mt-4 space-y-3 text-sm text-forest-100">
            <p>
              <strong className="text-limeflow-300">
                Bag 1 — Recyclable Plastics &amp; Cans:
              </strong>{" "}
              Rinsed PET bottles, HDPE jugs, and aluminum cans weighed separately.
            </p>
            <p>
              <strong className="text-limeflow-300">
                Bag 2 — General Landfill Debris:
              </strong>{" "}
              Degraded foam, mixed wrappers, and textiles that cannot be recycled.
            </p>
            <p>
              <strong className="text-limeflow-300">
                Bag 3 — Bulky / Scrap Items:
              </strong>{" "}
              Tires, rusted metal, and abandoned fishing gear staged at pickup points.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/events" className="btn-lime">
              Join a Cleanup Team
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/report"
              className="inline-flex items-center gap-2 rounded-xl border border-forest-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-800"
            >
              Report a Site
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
