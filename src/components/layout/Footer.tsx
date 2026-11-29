import Link from "next/link";
import { Droplets, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-forest-100 bg-forest-950 text-forest-100">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 text-limeflow-300">
                <Droplets className="h-5 w-5" />
              </div>
              <span className="font-display text-lg font-bold text-white">
                CLEAN<span className="text-limeflow-400">FLOW</span>
              </span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-forest-200">
              Physical river cleaning is our primary mission. CLEANFLOW is the
              supporting digital platform built to coordinate pollution reports,
              mobilize local volunteers, and track verified restoration progress.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-forest-800 bg-forest-900/70 px-3 py-1.5 text-xs text-limeflow-200">
              <ShieldCheck className="h-3.5 w-3.5 text-limeflow-400" />
              Transparent Data Policy: Sample items are always separated from verified metrics.
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-limeflow-300">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-forest-200">
              <li>
                <Link href="/report" className="hover:text-white transition">
                  Report River Pollution
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-white transition">
                  Track Report Status
                </Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-white transition">
                  Cleaning Events
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-white transition">
                  Before &amp; After Gallery
                </Link>
              </li>
              <li>
                <Link href="/awareness" className="hover:text-white transition">
                  Environmental Awareness
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-limeflow-300">
              Community
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-forest-200">
              <li>
                <Link href="/about" className="hover:text-white transition">
                  About CLEANFLOW
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition">
                  Become a Volunteer
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-white transition">
                  Volunteer Profile
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition">
                  Coordinator Admin
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-forest-800/80 pt-6 text-xs text-forest-300 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} CLEANFLOW River Cleaning &amp; Restoration Platform.</p>
          <p>Action in the water first. Digital tools in support.</p>
        </div>
      </div>
    </footer>
  );
}
