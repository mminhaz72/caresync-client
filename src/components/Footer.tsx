import Link from "next/link";
import { Stethoscope, Facebook, Linkedin, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-bold text-white"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white">
              <Stethoscope className="h-5 w-5" />
            </div>
            CareSync
          </Link>
          <p className="mt-3 max-w-md text-sm text-slate-400">
            Next-Gen Telehealth & Specialist Care Booking Platform. Book verified
            doctors, manage real-time consultation slots, and get instant AI
            health guidance.
          </p>

          {/* Health Disclaimer */}
          <p className="mt-4 max-w-md rounded-lg border border-slate-800 bg-slate-900/70 p-3 text-xs leading-relaxed text-slate-400">
            <strong className="text-slate-200">Medical Disclaimer:</strong>{" "}
            CareSync AI Health Assistant provides general informational triage
            only and does not replace professional medical advice, diagnosis, or
            emergency treatment.
          </p>

          {/* Social Links with Modern X Logo */}
          <div className="mt-5 flex items-center gap-3">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:border-teal-500 hover:text-white transition-colors"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="h-4 w-4 fill-current"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:border-teal-500 hover:text-white transition-colors"
            >
              <Facebook className="h-4 w-4" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:border-teal-500 hover:text-white transition-colors"
            >
              <Linkedin className="h-4 w-4" />
            </a>
            <Link
              href="/contact"
              aria-label="Contact Email"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:border-teal-500 hover:text-white transition-colors"
            >
              <Mail className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Platform
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link
                href="/doctors"
                className="hover:text-teal-400 transition-colors"
              >
                Find Specialists
              </Link>
            </li>
            <li>
              <Link
                href="/ai-assistant"
                className="hover:text-teal-400 transition-colors"
              >
                AI Health Assistant
              </Link>
            </li>
            <li>
              <Link
                href="/about"
                className="hover:text-teal-400 transition-colors"
              >
                About Us
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="hover:text-teal-400 transition-colors"
              >
                Contact Support
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Account
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link
                href="/dashboard"
                className="hover:text-teal-400 transition-colors"
              >
                Dashboard
              </Link>
            </li>
            <li>
              <Link
                href="/profile"
                className="hover:text-teal-400 transition-colors"
              >
                My Profile
              </Link>
            </li>
            <li>
              <Link
                href="/login"
                className="hover:text-teal-400 transition-colors"
              >
                Log in
              </Link>
            </li>
            <li>
              <Link
                href="/register"
                className="hover:text-teal-400 transition-colors"
              >
                Create Account
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} CareSync Telehealth. All rights reserved.
      </div>
    </footer>
  );
}