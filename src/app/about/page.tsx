import Link from "next/link";
import { Droplets, ShieldCheck, Users, Wrench, ArrowRight } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <span className="inline-block rounded-full bg-limeflow-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-forest-900">
        About CLEANFLOW
      </span>
      <h1 className="mt-3 font-display text-3xl font-extrabold text-forest-950 sm:text-4xl">
        Physical River Cleaning First. Digital Platform in Support.
      </h1>
      <p className="mt-4 text-base leading-relaxed text-forest-700 sm:text-lg">
        CLEANFLOW was created around one non-negotiable truth:{" "}
        <strong className="text-forest-950">
          websites do not clean rivers—people in boots with gloves and sorting bags do.
        </strong>{" "}
        Our digital platform exists solely to make physical river cleaning faster,
        safer, better coordinated, and measurably transparent.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <div className="surface-card p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-100 text-forest-800">
            <Droplets className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-forest-950">
            1. Pinpoint Real Hotspots
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-forest-700">
            Public community members document river waste with photos and exact GPS
            coordinates so teams arrive at the right access point with the right tools.
          </p>
        </div>

        <div className="surface-card p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-limeflow-200 text-forest-900">
            <Users className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-forest-950">
            2. Mobilize Volunteers
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-forest-700">
            Coordinators convert verified reports into organized cleanup events with
            headcount limits, safety notes, and equipment checklists.
          </p>
        </div>

        <div className="surface-card p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-100 text-forest-800">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-forest-950">
            3. Honest Impact Tracking
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-forest-700">
            After each physical cleanup, organizers log actual kilograms weighed and
            verified attendance. Sample demo records are always badged and separated.
          </p>
        </div>
      </div>

      <div className="surface-card mt-10 p-8">
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-forest-950">
          <Wrench className="h-5 w-5 text-forest-600" />
          Three Roles Working Together
        </h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <div className="rounded-xl border border-forest-100 bg-forest-50/50 p-4">
            <p className="font-bold text-forest-950">Public Users</p>
            <p className="mt-1 text-xs leading-relaxed text-forest-700">
              Report river pollution anytime, inspect verified hotspots, learn safety
              practices, and browse restoration progress.
            </p>
          </div>
          <div className="rounded-xl border border-forest-100 bg-forest-50/50 p-4">
            <p className="font-bold text-forest-950">Volunteers</p>
            <p className="mt-1 text-xs leading-relaxed text-forest-700">
              Maintain a field profile (city, skills, availability), join cleanup
              events, and earn verified field attendance hours.
            </p>
          </div>
          <div className="rounded-xl border border-forest-100 bg-forest-50/50 p-4">
            <p className="font-bold text-forest-950">Administrators</p>
            <p className="mt-1 text-xs leading-relaxed text-forest-700">
              Verify pollution reports, schedule cleanup drives, confirm attendance and
              waste weight, and publish before-and-after proof.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/report" className="btn-primary">
            Report a Polluted Site
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/events" className="btn-lime">
            Browse Upcoming Cleanups
          </Link>
        </div>
      </div>
    </div>
  );
}
