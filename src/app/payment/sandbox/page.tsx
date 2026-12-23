"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  XCircle,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

function SandboxPaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const tranId = searchParams.get("tranId") || `CS-${Date.now()}`;
  const amount = searchParams.get("amount") || "1000";
  const doctor = searchParams.get("doctor") || "CareSync Specialist";
  const appointmentId = searchParams.get("appointmentId") || "";
  const schedule = searchParams.get("schedule") || "Upcoming Consultation";

  const [processing, setProcessing] = useState(false);

  const handleAuthorize = async () => {
    setProcessing(true);
    try {
      await new Promise((r) => setTimeout(r, 700));
      toast.success("Sandbox payment verified!");
      const qs = new URLSearchParams({
        tranId,
        amount,
        doctor,
        appointmentId,
        schedule,
      });
      router.push(`/payment/success?${qs.toString()}`);
    } finally {
      setProcessing(false);
    }
  };

  const handleSimulateFailure = () => {
    toast.error("Payment failed in sandbox mode. Your slot remains unpaid.");
    router.push("/dashboard");
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center bg-slate-50/70 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-[11px] font-semibold text-teal-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            SSLCommerz Sandbox Mode
          </span>

          <h1 className="mt-3 flex items-center gap-2 text-lg font-bold text-slate-900">
            <CreditCard className="h-5 w-5 text-teal-600" />
            CareSync Payment Gateway
          </h1>

          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            Complete your consultation payment securely using CareSync Sandbox
            Checkout to verify booking &amp; generate your PDF receipt.
          </p>
        </div>

        {/* Payment Summary */}
        <div className="mt-6 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Specialist</span>
            <span className="font-semibold text-slate-900">{doctor}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Transaction ID</span>
            <span className="font-mono font-semibold text-slate-700">
              {tranId}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 pt-2.5">
            <span className="font-semibold text-slate-700">Payable Amount</span>
            <span className="text-base font-extrabold text-teal-700">
              ৳{Number(amount).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 space-y-2.5">
          <button
            type="button"
            disabled={processing}
            onClick={handleAuthorize}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 transition-colors"
          >
            {processing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            {processing
              ? "Verifying Payment..."
              : "Authorize & Complete Sandbox Payment"}
          </button>

          <button
            type="button"
            disabled={processing}
            onClick={handleSimulateFailure}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-60 transition-colors"
          >
            <XCircle className="h-4 w-4" />
            Simulate Payment Failure
          </button>

          <Link
            href="/doctors"
            className="block w-full py-2 text-center text-xs font-semibold text-slate-500 hover:text-slate-800"
          >
            Cancel &amp; Return
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function SandboxPaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
        </div>
      }
    >
      <SandboxPaymentContent />
    </Suspense>
  );
}