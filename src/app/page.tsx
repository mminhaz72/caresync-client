import Link from "next/link";
import {
  Search,
  CalendarCheck,
  ShieldCheck,
  Bot,
  Stethoscope,
  Clock,
  ArrowRight,
  Star,
} from "lucide-react";

const specialties = [
  { name: "Cardiology", count: "24+ Doctors" },
  { name: "Dermatology", count: "18+ Doctors" },
  { name: "Pediatrics", count: "30+ Doctors" },
  { name: "Neurology", count: "15+ Doctors" },
  { name: "Orthopedics", count: "22+ Doctors" },
  { name: "Gynecology", count: "20+ Doctors" },
  { name: "General Medicine", count: "45+ Doctors" },
  { name: "ENT", count: "12+ Doctors" },
];

const features = [
  {
    icon: ShieldCheck,
    title: "Verified Specialists",
    description:
      "Every doctor on CareSync is verified by our admin team to ensure trusted and licensed telehealth care.",
  },
  {
    icon: CalendarCheck,
    title: "Real-Time Slot Locking",
    description:
      "Atomic double-booking prevention ensures your chosen consultation time is exclusively yours.",
  },
  {
    icon: Bot,
    title: "AI Health Assistant",
    description:
      "Describe your symptoms in Bengali or English to get instant guidance and specialist recommendations.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-900 via-teal-800 to-slate-900 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-3.5 py-1 text-xs font-medium text-teal-200">
              <Star className="h-3.5 w-3.5 fill-teal-300 text-teal-300" />
              Next-Gen Telehealth Platform in Bangladesh
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Book Verified Doctors & Get{" "}
              <span className="text-teal-300">Instant AI Care</span>
            </h1>
            <p className="mt-5 max-w-xl text-base text-teal-100/80 sm:text-lg">
              Connect with top specialists through online video or in-person consultations. Real-time slot booking with zero double-booking hassles.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/doctors"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-teal-900/30 hover:bg-teal-400 transition-colors"
              >
                <Search className="h-4 w-4" />
                Find a Specialist
              </Link>
              <Link
                href="/ai-assistant"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/20 transition-colors"
              >
                <Bot className="h-4 w-4" />
                Try AI Assistant
              </Link>
            </div>
          </div>

          {/* Hero Stat Card */}
          <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md lg:p-8">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-white/10 p-5">
                <p className="text-3xl font-bold text-teal-300">150+</p>
                <p className="mt-1 text-sm text-teal-100/80">Verified Doctors</p>
              </div>
              <div className="rounded-xl bg-white/10 p-5">
                <p className="text-3xl font-bold text-teal-300">24/7</p>
                <p className="mt-1 text-sm text-teal-100/80">AI Triage Support</p>
              </div>
              <div className="rounded-xl bg-white/10 p-5">
                <p className="text-3xl font-bold text-teal-300">10k+</p>
                <p className="mt-1 text-sm text-teal-100/80">Consultations</p>
              </div>
              <div className="rounded-xl bg-white/10 p-5">
                <p className="text-3xl font-bold text-teal-300">4.9/5</p>
                <p className="mt-1 text-sm text-teal-100/80">Patient Rating</p>
              </div>
            </div>
            <div className="mt-5 flex items-center gap-3 rounded-xl bg-teal-950/50 p-4 text-sm text-teal-100">
              <Clock className="h-5 w-5 shrink-0 text-teal-400" />
              <span>Average booking confirmation time is under 30 seconds.</span>
            </div>
          </div>
        </div>
      </section>

      {/* Specialties Section */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Browse by Specialty
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Find the right specialist based on your health needs.
            </p>
          </div>
          <Link
            href="/doctors"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-600"
          >
            View all doctors <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {specialties.map((item) => (
            <Link
              key={item.name}
              href={`/doctors?department=${encodeURIComponent(item.name)}`}
              className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-teal-400 hover:shadow-md transition-all"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                <Stethoscope className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  {item.name}
                </h3>
                <p className="text-xs text-slate-500">{item.count}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Why Choose CareSync */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Why Patients & Doctors Trust CareSync
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
              Built with modern security, atomic slot management, and AI-powered assistance.
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-6"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-2xl bg-teal-700 px-6 py-12 text-center text-white sm:px-12 md:flex-row md:text-left">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">
              Ready to book your consultation?
            </h2>
            <p className="mt-2 text-sm text-teal-100">
              Create a free account as a Patient or join as a Verified Doctor (Operator).
            </p>
          </div>
          <Link
            href="/register"
            className="shrink-0 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-teal-800 shadow-sm hover:bg-teal-50 transition-colors"
          >
            Get Started Free
          </Link>
        </div>
      </section>
    </div>
  );
}