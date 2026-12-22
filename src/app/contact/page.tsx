"use client";

import { useState } from "react";
import {
  PhoneCall,
  Mail,
  MapPin,
  Clock,
  AlertTriangle,
  Send,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [ticketId, setTicketId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      toast.error("Please fill out all required fields.");
      return;
    }

    setSubmitting(true);
    try {
      // Simulate support ticket creation
      await new Promise((resolve) => setTimeout(resolve, 600));
      const generatedId = `CS-${Math.floor(100000 + Math.random() * 900000)}`;
      setTicketId(generatedId);
      toast.success(`Support ticket ${generatedId} submitted successfully!`);
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch {
      toast.error("Failed to submit your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            Contact & Patient Support
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Have questions about appointments, payments, or doctor verification?
            Reach out to our 24/7 support team or submit a ticket below.
          </p>
        </div>

        {/* Emergency Helpline Banner */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-red-600" />
            <div>
              <h2 className="text-sm font-bold text-red-900">
                Medical Emergency Helpline
              </h2>
              <p className="mt-0.5 text-xs text-red-700">
                For life-threatening medical emergencies, please call National
                Emergency Service (999) or visit the nearest hospital ER
                immediately.
              </p>
            </div>
          </div>
          <a
            href="tel:999"
            className="shrink-0 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
          >
            Call 999
          </a>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-3">
          {/* Contact Info Cards */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <PhoneCall className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Support Hotline
                  </h3>
                  <p className="text-xs text-slate-600">+880 9612-345678</p>
                  <p className="text-xs text-slate-500">+880 1711-000111</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Email Support
                  </h3>
                  <p className="text-xs text-slate-600">support@caresync.com</p>
                  <p className="text-xs text-slate-500">doctors@caresync.com</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Headquarters
                  </h3>
                  <p className="text-xs text-slate-600">
                    House 24, Road 11, Banani, Dhaka 1213, Bangladesh
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Support Hours
                  </h3>
                  <p className="text-xs text-slate-600">
                    Saturday – Thursday: 8:00 AM – 10:00 PM
                  </p>
                  <p className="text-xs text-slate-500">
                    AI Assistant & Online Booking: 24/7
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Support Ticket Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2 sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">
              Submit a Support Ticket
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Our care coordination team typically responds within 2 hours.
            </p>

            {ticketId && (
              <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-teal-200 bg-teal-50 p-3.5 text-sm text-teal-800">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-600" />
                <span>
                  Your ticket <strong>{ticketId}</strong> has been logged. We
                  will reply to your email shortly.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="e.g., MD. Minhaz"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) =>
                    setFormData({ ...formData, subject: e.target.value })
                  }
                  placeholder="Appointment issue, payment receipt, or doctor onboarding"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Message
                </label>
                <textarea
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  placeholder="Describe how we can help you..."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:opacity-60 transition-colors"
              >
                <Send className="h-4 w-4" />
                {submitting ? "Submitting..." : "Submit Support Ticket"}
              </button>
            </form>
          </div>
        </div>

        {/* Interactive Map */}
        <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-bold text-slate-900">
              Find Our Dhaka Care Center
            </h2>
          </div>
          <iframe
            title="CareSync Dhaka Location"
            src="https://www.google.com/maps?q=Banani,Dhaka,Bangladesh&output=embed"
            className="h-72 w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}