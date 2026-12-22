"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Search,
  CalendarCheck,
  ShieldCheck,
  Bot,
  Stethoscope,
  Clock,
  ArrowRight,
  Star,
  CreditCard,
  Video,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Quote,
  Loader2,
} from "lucide-react";

interface Doctor {
  _id: string;
  name: string;
  specialty?: string;
  department?: string;
  clinic?: string;
  location?: string;
  consultationFee?: number;
  fee?: number;
  rating?: number;
  isVerified?: boolean;
}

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

const workflowSteps = [
  {
    step: "01",
    icon: Search,
    title: "Find Doctor",
    description:
      "Search verified specialists by department, location, or consultation fee.",
  },
  {
    step: "02",
    icon: CalendarCheck,
    title: "Pick Slot",
    description:
      "Choose a convenient online or in-person time slot with real-time locking.",
  },
  {
    step: "03",
    icon: CreditCard,
    title: "Instant Payment",
    description:
      "Confirm your booking securely with instant digital payment verification.",
  },
  {
    step: "04",
    icon: Video,
    title: "Get Consultation",
    description:
      "Consult your specialist and receive digital prescriptions in your dashboard.",
  },
];

const testimonials = [
  {
    name: "Nusrat Jahan",
    location: "Dhanmondi, Dhaka",
    department: "Cardiology Consultation",
    quote:
      "I used the AI Health Assistant first to understand which department to visit, then booked a verified cardiologist within two minutes. No waiting in long hospital queues!",
    rating: 5,
  },
  {
    name: "Tariqul Islam",
    location: "Uttara, Dhaka",
    department: "Pediatrics Telehealth",
    quote:
      "Booking a late-evening pediatric slot for my son was effortless. The transparent fee and instant confirmation receipt gave our family complete peace of mind.",
    rating: 5,
  },
  {
    name: "Farhana Rahman",
    location: "Chattogram",
    department: "Dermatology Follow-up",
    quote:
      "CareSync keeps all my past appointments and consultation notes in one place. The slot-locking system guarantees my exact appointment time every single visit.",
    rating: 5,
  },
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
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [featuredDoctors, setFeaturedDoctors] = useState<Doctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  useEffect(() => {
    const fetchFeaturedDoctors = async () => {
      try {
        const apiUrl =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
        const res = await fetch(`${apiUrl}/doctors?limit=4&sort=rating`);
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data)
            ? data
            : data.doctors || data.data || [];
          setFeaturedDoctors(list.slice(0, 4));
        }
      } catch {
        // Silently handle offline backend
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchFeaturedDoctors();
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      router.push(`/doctors?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/doctors");
    }
  };

  const nextTestimonial = () => {
    setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setActiveTestimonial(
      (prev) => (prev - 1 + testimonials.length) % testimonials.length
    );
  };

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-900 via-teal-800 to-slate-900 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-3.5 py-1 text-xs font-medium text-teal-200">
              <Star className="h-3.5 w-3.5 fill-teal-300 text-teal-300" />
              Next-Gen Telehealth Platform in Bangladesh
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Book Verified Doctors & Get{" "}
              <span className="text-teal-300">Instant AI Care</span>
            </h1>
            <p className="mt-4 max-w-xl text-base text-teal-100/85 sm:text-lg">
              Connect with top specialists through online video or in-person
              consultations. Real-time slot booking with zero double-booking
              hassles.
            </p>

            {/* Quick Specialist Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-7 flex max-w-xl flex-col gap-2 rounded-2xl bg-white/10 p-2 backdrop-blur-md sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search specialty, doctor name, or city (e.g., Dhaka)..."
                  className="w-full rounded-xl bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-400"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-5 py-3 text-sm font-semibold text-white shadow-md hover:bg-teal-400 transition-colors"
              >
                Search
              </button>
            </form>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/doctors"
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/25 transition-colors"
              >
                <Stethoscope className="h-4 w-4" />
                Browse All Specialists
              </Link>
              <Link
                href="/ai-assistant"
                className="inline-flex items-center gap-2 rounded-xl border border-teal-400/40 bg-teal-500/20 px-5 py-2.5 text-sm font-semibold text-teal-100 hover:bg-teal-500/30 transition-colors"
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
                <p className="text-3xl font-bold text-teal-300">10,000+</p>
                <p className="mt-1 text-sm text-teal-100/80">Consultations</p>
              </div>
              <div className="rounded-xl bg-white/10 p-5">
                <p className="text-3xl font-bold text-teal-300">98.4%</p>
                <p className="mt-1 text-sm text-teal-100/80">Satisfaction</p>
              </div>
              <div className="rounded-xl bg-white/10 p-5">
                <p className="text-3xl font-bold text-teal-300">24/7</p>
                <p className="mt-1 text-sm text-teal-100/80">AI Triage Support</p>
              </div>
            </div>
            <div className="mt-5 flex items-center gap-3 rounded-xl bg-teal-950/50 p-4 text-sm text-teal-100">
              <Clock className="h-5 w-5 shrink-0 text-teal-400" />
              <span>Average booking confirmation time is under 30 seconds.</span>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Section 1: Featured Medical Specialists */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Top Rated
            </span>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              Featured Medical Specialists
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Verified doctors ready for instant online or clinic consultations.
            </p>
          </div>
          <Link
            href="/doctors"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-600"
          >
            View all specialists <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loadingDoctors ? (
          <div className="mt-8 flex items-center justify-center py-12">
            <Loader2 className="h-7 w-7 animate-spin text-teal-600" />
          </div>
        ) : featuredDoctors.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredDoctors.map((doc) => (
              <div
                key={doc._id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-teal-300 hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-lg font-bold text-teal-700">
                      {(doc.name || "D").charAt(0).toUpperCase()}
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {doc.rating ? doc.rating.toFixed(1) : "5.0"}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">
                    {doc.name}
                  </h3>
                  <p className="text-xs font-medium text-teal-700">
                    {doc.specialty || doc.department || "General Medicine"}
                  </p>
                  <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">
                      {doc.clinic || doc.location || "CareSync Partner Clinic, Dhaka"}
                    </span>
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-[11px] text-slate-500">Fee</p>
                    <p className="text-sm font-bold text-slate-900">
                      ৳{doc.consultationFee ?? doc.fee ?? 500}
                    </p>
                  </div>
                  <Link
                    href={`/doctors/${doc._id}`}
                    className="rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700 transition-colors"
                  >
                    View Slots
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm text-slate-600">
              Explore our full catalog of verified specialists.
            </p>
            <Link
              href="/doctors"
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
            >
              Find Specialists
            </Link>
          </div>
        )}
      </section>

      {/* Dynamic Section 2: Browse by Department / Specialty */}
      <section
        id="departments"
        className="border-y border-slate-200 bg-white py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Browse by Department & Specialty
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
                className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 shadow-sm hover:border-teal-400 hover:bg-white hover:shadow-md transition-all"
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
        </div>
      </section>

      {/* Extra Section 1: How CareSync Works (4-Step Workflow) */}
      <section
        id="how-it-works"
        className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Simple 4-Step Process
          </span>
          <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            How CareSync Works
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
            From finding the right specialist to receiving your digital
            prescription—everything takes minutes.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {workflowSteps.map((item) => (
            <div
              key={item.step}
              className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <span className="text-xs font-bold tracking-widest text-teal-600">
                STEP {item.step}
              </span>
              <div className="mt-3 flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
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
              Built with modern security, atomic slot management, and AI-powered
              assistance.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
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

      {/* Extra Section 2: Trust Metrics & Patient Feedback Slider */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm lg:grid-cols-5">
          <div className="lg:col-span-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Patient Feedback
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              Trusted by 10,000+ Patients Across Bangladesh
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              98.4% of patients rate their CareSync booking and telehealth
              experience as fast, transparent, and reliable.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <button
                onClick={prevTestimonial}
                aria-label="Previous testimonial"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-700 hover:border-teal-500 hover:text-teal-700 transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={nextTestimonial}
                aria-label="Next testimonial"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-700 hover:border-teal-500 hover:text-teal-700 transition-colors"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <span className="text-xs text-slate-500">
                {activeTestimonial + 1} / {testimonials.length}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-teal-100 bg-teal-50/50 p-6 sm:p-8 lg:col-span-3">
            <Quote className="h-8 w-8 text-teal-600/40" />
            <p className="mt-3 text-base leading-relaxed text-slate-800">
              &ldquo;{testimonials[activeTestimonial].quote}&rdquo;
            </p>
            <div className="mt-6 flex items-center justify-between border-t border-teal-200/60 pt-4">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {testimonials[activeTestimonial].name}
                </p>
                <p className="text-xs text-slate-600">
                  {testimonials[activeTestimonial].department} •{" "}
                  {testimonials[activeTestimonial].location}
                </p>
              </div>
              <div className="flex gap-0.5">
                {Array.from({
                  length: testimonials[activeTestimonial].rating,
                }).map((_, idx) => (
                  <Star
                    key={idx}
                    className="h-4 w-4 fill-amber-400 text-amber-400"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-2xl bg-teal-700 px-6 py-12 text-center text-white sm:px-12 md:flex-row md:text-left">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">
              Ready to book your consultation?
            </h2>
            <p className="mt-2 text-sm text-teal-100">
              Create a free account as a Patient or join as a Verified Doctor
              (Operator).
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