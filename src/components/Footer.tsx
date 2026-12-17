import Link from "next/link";
import { Stethoscope } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold text-white">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white">
              <Stethoscope className="h-5 w-5" />
            </div>
            CareSync
          </Link>
          <p className="mt-3 max-w-sm text-sm text-slate-400">
            Next-Gen Telehealth & Specialist Care Booking Platform. Book verified doctors, manage real-time consultation slots, and get instant AI health guidance.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Platform
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/doctors" className="hover:text-teal-400 transition-colors">
                Find Specialists
              </Link>
            </li>
            <li>
              <Link href="/ai-assistant" className="hover:text-teal-400 transition-colors">
                AI Health Assistant
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="hover:text-teal-400 transition-colors">
                Dashboard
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
              <Link href="/login" className="hover:text-teal-400 transition-colors">
                Log in
              </Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-teal-400 transition-colors">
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