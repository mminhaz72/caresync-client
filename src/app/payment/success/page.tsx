"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Download,
  LayoutDashboard,
  Loader2,
} from "lucide-react";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();

  const tranId = searchParams.get("tranId") || "CS-VERIFIED";
  const amount = searchParams.get("amount") || "1000";
  const doctor = searchParams.get("doctor") || "CareSync Specialist";
  const schedule = searchParams.get("schedule") || "Confirmed Schedule";

  const handleDownloadPdf = () => {
    window.print();
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center bg-slate-50/70 px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <span className="mt-3 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
            Payment Verified &amp; Slot Confirmed
          </span>

          <h1 className="mt-2.5 text-2xl font-bold text-slate-900">
            Appointment Confirmed!
          </h1>

          <p className="mt-1 text-xs text-slate-500">
            Your consultation booking has been paid and locked against
            double-booking.
          </p>
        </div>

        {/* Receipt Details */}
        <div className="mt-6 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Transaction ID</span>
            <span className="font-mono font-semibold text-slate-900">
              {tranId}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Amount Paid</span>
            <span className="font-bold text-emerald-700">
              ৳{Number(amount).toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Specialist</span>
            <span className="font-semibold text-slate-900">{doctor}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Schedule</span>
            <span className="font-semibold text-slate-900">{schedule}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 print:hidden">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:border-teal-500 hover:text-teal-700 transition-colors"
          >
            <Download className="h-4 w-4" />
            Download PDF Receipt
          </button>

          <Link
            href="/dashboard"
            className="flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-700 transition-colors"
          >
            <LayoutDashboard className="h-4 w-4" />
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}