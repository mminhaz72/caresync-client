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
  ArrowRight,
  Star,
  CreditCard,
  Video,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Loader2,
  HeartPulse,
  Brain,
  Baby,
  Sparkles,
  Bone,
  Activity,
  Building2,
  CheckCircle2,
  HeartHandshake,
  Clock,
} from "lucide-react";

interface Doctor {
  _id: string;
  name: string;
  specialty?: string;
  title?: string;
  department?: string;
  clinic?: string;
  location?: string;
  consultationFee?: number;
  fee?: number;
  experience?: number;
  rating?: number;
  image?: string;
  isVerified?: boolean;
}

const departments = [
  {
    name: "Cardiology",
    count: "1+ Doctors",
    icon: HeartPulse,
    description:
      "Comprehensive cardiovascular care covering hypertension, arrhythmia, ECG evaluation, and preventive heart health.",
  },
  {
    name: "Dermatology",
    count: "1+ Doctors",
    icon: Sparkles,
    description:
      "Clinical dermatology for skin allergies, eczema, acne management, and hair & scalp disorders.",
  },
  {
    name: "General Medicine",
    count: "1+ Doctors",
    icon: Stethoscope,
    description:
      "Primary adult healthcare, acute illness triage, chronic disease management, and preventive screenings.",
  },
  {
    name: "Neurology",
    count: "1+ Doctors",
    icon: Brain,
    description:
      "Specialized neurological diagnostics and treatment for migraines, nerve disorders, epilepsy, and stroke recovery.",
  },
  {
    name: "Orthopedics",
    count: "1+ Doctors",
    icon: Bone,
    description:
      "Joint, spine, sports injury, and musculoskeletal rehabilitation consultations.",
  },
  {
    name: "Pediatrics",
    count: "2+ Doctors",
    icon: Baby,
    description:
      "Dedicated medical care for infants, children, and adolescents including growth tracking and immunizations.",
  },
];

const workflowSteps = [
  {
    step: "01",
    icon: Search,
    title: "Find Doctor",
    description:
      "Search verified specialists by medical department, consultation fee, location, or AI symptom triage.",
  },
  {
    step: "02",
    icon: CalendarCheck,
    title: "Pick Slot",
    description:
      "Inspect real-time guaranteed availability for In-Person clinic visits or Online video consultations.",
  },
  {
    step: "03",
    icon: CreditCard,
    title: "Instant Payment",
    description:
      "Confirm your appointment seamlessly via SSLCommerz Sandbox with automated double-booking protection.",
  },
  {
    step: "04",
    icon: Video,
    title: "Get Consultation",
    description:
      "Connect with your doctor, receive digital prescriptions, consultation notes, and PDF invoices.",
  },
];

const testimonials = [
  {
    name: "Nafisa Karim",
    department: "Cardiology Consultation",
    quote:
      "Booked a Cardiology slot in under two minutes. The AI triage pointed me to the exact department, and my digital prescription was ready right after the call.",
    rating: 5,
  },
  {
    name: "Tariqul Islam",
    department: "Pediatrics Telehealth",
    quote:
      "Booking a late-evening pediatric slot for my son was effortless. The transparent fee and instant confirmation receipt gave our family complete peace of mind.",
    rating: 5,
  },
  {
    name: "Farhana Rahman",
    department: "Dermatology Follow-up",
    quote:
      "CareSync keeps all my past appointments and consultation notes in one place. The slot-locking system guarantees my exact appointment time every single visit.",
    rating: 5,
  },
];

const popularDepartments = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
];
const popularCities = ["Dhaka", "Chattogram", "Sylhet"];
const quickSymptoms = ["Chest tightness", "Migraine", "Skin rash", "Child fever"];

function getTriageRecommendation(symptomText: string): string {
  const q = symptomText.toLowerCase();
  if (
    q.includes("chest") ||
    q.includes("heart") ||
    q.includes("pressure") ||
    q.includes("palpitation")
  ) {
    return "Cardiology";
  }
  if (
    q.includes("migraine") ||
    q.includes("headache") ||
    q.includes("nerve") ||
    q.includes("dizzy") ||
    q.includes("seizure")
  ) {
    return "Neurology";
  }
  if (
    q.includes("rash") ||
    q.includes("skin") ||
    q.includes("acne") ||
    q.includes("itch") ||
    q.includes("eczema")
  ) {
    return "Dermatology";
  }
  if (
    q.includes("child") ||
    q.includes("baby") ||
    q.includes("infant") ||
    q.includes("pediatric")
  ) {
    return "Pediatrics";
  }
  if (
    q.includes("bone") ||
    q.includes("joint") ||
    q.includes("knee") ||
    q.includes("back pain") ||
    q.includes("fracture")
  ) {
    return "Orthopedics";
  }
  return "General Medicine";
}

export default function HomePage() {
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [cityQuery, setCityQuery] = useState("");

  const [featuredDoctors, setFeaturedDoctors] = useState<Doctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  const [heroTab, setHeroTab] = useState<"doctors" | "triage" | "metrics">(
    "doctors"
  );
  const [liveDocIndex, setLiveDocIndex] = useState(0);
  const [symptomInput, setSymptomInput] = useState("");
  const [recommendedDept, setRecommendedDept] = useState<string | null>(null);

  const [activeTestimonial, setActiveTestimonial] = useState(0);

  useEffect(() => {
    const fetchFeaturedDoctors = async () => {
      try {
        const apiUrl =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
        const res = await fetch(`${apiUrl}/doctors?limit=6&sort=rating`);
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data)
            ? data
            : data.doctors || data.data || [];
          setFeaturedDoctors(list.slice(0, 6));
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
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    if (cityQuery.trim()) params.set("location", cityQuery.trim());
    const qs = params.toString();
    router.push(qs ? `/doctors?${qs}` : "/doctors");
  };

  const handleQuickTriage = (input?: string) => {
    const text = (input ?? symptomInput).trim();
    if (!text) return;
    setSymptomInput(text);
    setRecommendedDept(getTriageRecommendation(text));
  };

  const activeLiveDoctor =
    featuredDoctors.length > 0
      ? featuredDoctors[liveDocIndex % featuredDoctors.length]
      : null;

  const nextLiveDoctor = () => {
    if (featuredDoctors.length === 0) return;
    setLiveDocIndex((prev) => (prev + 1) % featuredDoctors.length);
  };

  const prevLiveDoctor = () => {
    if (featuredDoctors.length === 0) return;
    setLiveDocIndex(
      (prev) => (prev - 1 + featuredDoctors.length) % featuredDoctors.length
    );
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
    <div className="flex flex-col bg-slate-50/60">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-teal-50/70 via-white to-slate-50/40">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          {/* Left Column */}
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-700">
              <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
              Verified Specialists • Real-Time Guaranteed Slots
            </span>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.12]">
              Intelligent Healthcare &amp;{" "}
              <span className="text-teal-700">Specialist Booking</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Explore verified medical specialists, inspect guaranteed In-Person
              or Online video slots, get instant AI triage guidance, and pay
              securely with transparent clinical pricing.
            </p>

            {/* Dual Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-7 flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search specialty, condition, or doctor..."
                  className="w-full rounded-xl bg-transparent py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              <div className="hidden h-6 w-px bg-slate-200 sm:block" />

              <div className="relative sm:w-44">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder="City (e.g. Dhaka)"
                  className="w-full rounded-xl bg-transparent py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 transition-colors"
              >
                Find Specialist
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Popular Filter Chips */}
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-slate-500">Popular:</span>
              {popularDepartments.map((dept) => (
                <Link
                  key={dept}
                  href={`/doctors?department=${encodeURIComponent(dept)}`}
                  className="rounded-full border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-600 hover:border-teal-300 hover:text-teal-700 transition-colors"
                >
                  {dept}
                </Link>
              ))}
              {popularCities.map((city) => (
                <Link
                  key={city}
                  href={`/doctors?location=${encodeURIComponent(city)}`}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-600 hover:border-teal-300 hover:text-teal-700 transition-colors"
                >
                  <MapPin className="h-3 w-3 text-slate-400" />
                  {city}
                </Link>
              ))}
            </div>

            {/* Bottom Utility Links */}
            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <Link
                href="/ai-assistant"
                className="inline-flex items-center gap-1.5 font-medium text-teal-700 hover:underline"
              >
                <Bot className="h-3.5 w-3.5" />
                Unsure which specialist? Try AI Health Assistant
              </Link>
              <span className="hidden text-slate-300 sm:inline">•</span>
              <span className="inline-flex items-center gap-1.5 text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
                SSLCommerz Verified Checkout
              </span>
            </div>
          </div>

          {/* Right Column: Instant Care Coordination Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
              <div className="flex items-start justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-teal-700">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Live Telehealth Ecosystem
                  </span>
                  <h2 className="mt-1 text-lg font-bold text-slate-900">
                    Instant Care Coordination
                  </h2>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <HeartHandshake className="h-5 w-5" />
                </div>
              </div>

              {/* Tabs */}
              <div className="mt-4 grid grid-cols-3 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setHeroTab("doctors")}
                  className={`rounded-lg py-1.5 transition-colors ${
                    heroTab === "doctors"
                      ? "bg-white text-teal-700 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Live Doctors
                </button>
                <button
                  type="button"
                  onClick={() => setHeroTab("triage")}
                  className={`rounded-lg py-1.5 transition-colors ${
                    heroTab === "triage"
                      ? "bg-white text-teal-700 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Quick AI Triage
                </button>
                <button
                  type="button"
                  onClick={() => setHeroTab("metrics")}
                  className={`rounded-lg py-1.5 transition-colors ${
                    heroTab === "metrics"
                      ? "bg-white text-teal-700 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Trust Metrics
                </button>
              </div>

              {/* Tab Content */}
              <div className="mt-4 min-h-[140px]">
                {heroTab === "doctors" && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    {loadingDoctors ? (
                      <div className="flex h-24 items-center justify-center">
                        <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
                      </div>
                    ) : activeLiveDoctor ? (
                      <>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            {activeLiveDoctor.image ? (
                              <img
                                src={activeLiveDoctor.image}
                                alt={activeLiveDoctor.name}
                                className="h-11 w-11 rounded-full object-cover border border-slate-200"
                              />
                            ) : (
                              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-600 text-sm font-bold text-white">
                                {activeLiveDoctor.name.charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <p className="text-sm font-bold text-slate-900">
                                {activeLiveDoctor.name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {activeLiveDoctor.department ||
                                  activeLiveDoctor.specialty ||
                                  "General Medicine"}{" "}
                                • {activeLiveDoctor.location || "Dhaka"}
                              </p>
                              <p className="mt-0.5 text-xs font-semibold text-teal-700">
                                ৳
                                {activeLiveDoctor.consultationFee ??
                                  activeLiveDoctor.fee ??
                                  500}{" "}
                                / visit
                              </p>
                            </div>
                          </div>

                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            {activeLiveDoctor.rating
                              ? activeLiveDoctor.rating.toFixed(1)
                              : "4.9"}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={prevLiveDoctor}
                              aria-label="Previous doctor"
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-teal-400 hover:text-teal-700"
                            >
                              <ChevronLeft className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={nextLiveDoctor}
                              aria-label="Next doctor"
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-teal-400 hover:text-teal-700"
                            >
                              <ChevronRight className="h-4 w-4" />
                            </button>
                          </div>

                          <Link
                            href={`/doctors/${activeLiveDoctor._id}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-700 transition-colors"
                          >
                            Book Slot <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </>
                    ) : (
                      <div className="flex h-24 flex-col items-center justify-center text-center">
                        <p className="text-xs text-slate-600">
                          Browse verified specialists with live slots.
                        </p>
                        <Link
                          href="/doctors"
                          className="mt-2 inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                        >
                          Find Specialists <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {heroTab === "triage" && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={symptomInput}
                        onChange={(e) => setSymptomInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleQuickTriage();
                          }
                        }}
                        placeholder="Describe symptom (e.g. chest pain)..."
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleQuickTriage()}
                        className="rounded-lg bg-teal-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-700 transition-colors"
                      >
                        Check
                      </button>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {quickSymptoms.map((sym) => (
                        <button
                          key={sym}
                          type="button"
                          onClick={() => handleQuickTriage(sym)}
                          className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600 hover:border-teal-400 hover:text-teal-700"
                        >
                          {sym}
                        </button>
                      ))}
                    </div>

                    {recommendedDept && (
                      <div className="mt-3 flex items-center justify-between rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs">
                        <span className="text-slate-700">
                          Recommended:{" "}
                          <strong className="text-teal-800">
                            {recommendedDept}
                          </strong>
                        </span>
                        <Link
                          href={`/doctors?department=${encodeURIComponent(
                            recommendedDept
                          )}`}
                          className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
                        >
                          View Doctors <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {heroTab === "metrics" && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                      <p className="text-lg font-bold text-teal-700">10,000+</p>
                      <p className="text-[11px] text-slate-500">
                        Consultations Delivered
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                      <p className="text-lg font-bold text-teal-700">98.4%</p>
                      <p className="text-[11px] text-slate-500">
                        Patient Satisfaction
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                      <p className="text-lg font-bold text-teal-700">150+</p>
                      <p className="text-[11px] text-slate-500">
                        Verified Specialists
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                      <p className="flex items-center gap-1 text-lg font-bold text-teal-700">
                        <Clock className="h-4 w-4" /> &lt;30s
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Slot Confirmation
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Specialist Join CTA inside Card */}
              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-teal-100 bg-teal-50/50 px-3.5 py-3">
                <div>
                  <p className="text-xs font-semibold text-slate-800">
                    Are you a licensed specialist?
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Manage daily slots, patient queues &amp; digital
                    prescriptions.
                  </p>
                </div>
                <Link
                  href="/register"
                  className="shrink-0 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700 transition-colors"
                >
                  Join Now
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Browse by Department */}
      <section
        id="departments"
        className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-[11px] font-semibold text-teal-700">
              Medical Specialties
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              Browse by Department
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Select a clinical department to explore verified specialists and
              open slots.
            </p>
          </div>
          <Link
            href="/doctors"
            className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:text-teal-600"
          >
            All Departments <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {departments.map((dept) => {
            const Icon = dept.icon;
            return (
              <Link
                key={dept.name}
                href={`/doctors?department=${encodeURIComponent(dept.name)}`}
                className="group flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-teal-400 hover:shadow-md transition-all"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      {dept.name}
                    </h3>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                      {dept.count}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                    {dept.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Medical Specialists */}
      <section className="border-y border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Featured Medical Specialists
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Dynamically curated verified doctors with high patient
                satisfaction scores.
              </p>
            </div>
            <Link
              href="/doctors"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-teal-400 hover:text-teal-700 transition-colors"
            >
              View All Specialists <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loadingDoctors ? (
            <div className="mt-10 flex items-center justify-center py-12">
              <Loader2 className="h-7 w-7 animate-spin text-teal-600" />
            </div>
          ) : featuredDoctors.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredDoctors.map((doc) => {
                const deptLabel =
                  doc.department || doc.specialty || "General Medicine";
                const feeAmount = doc.consultationFee ?? doc.fee ?? 500;

                return (
                  <div
                    key={doc._id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:border-teal-300 hover:shadow-md transition-all"
                  >
                    <div className="relative h-44 w-full bg-gradient-to-br from-teal-50 to-slate-100">
                      {doc.image ? (
                        <img
                          src={doc.image}
                          alt={doc.name}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-teal-600 text-2xl font-bold text-white shadow-sm">
                            {(doc.name || "D").charAt(0).toUpperCase()}
                          </div>
                        </div>
                      )}

                      <div className="absolute left-3 top-3 flex items-center gap-1.5">
                        <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 shadow-sm">
                          {deptLabel}
                        </span>
                        {(doc.isVerified ?? true) && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
                            <CheckCircle2 className="h-3 w-3" />
                            Verified
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-base font-bold text-slate-900">
                              {doc.name}
                            </h3>
                            <p className="text-xs font-medium text-teal-700">
                              {doc.title || doc.specialty || deptLabel}
                            </p>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            {doc.rating ? doc.rating.toFixed(1) : "4.9"}
                          </span>
                        </div>

                        <div className="mt-3 space-y-1 text-xs text-slate-500">
                          <p className="flex items-center gap-1.5">
                            <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span className="truncate">
                              {doc.clinic || "CareSync Telehealth Hub"}
                            </span>
                          </p>
                          <p className="flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span>
                              {doc.location || "Dhaka"}
                              {doc.experience
                                ? ` • ${doc.experience} yrs exp`
                                : ""}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                        <div>
                          <p className="text-[11px] text-slate-400">
                            Consultation Fee
                          </p>
                          <p className="text-sm font-bold text-slate-900">
                            ৳{feeAmount.toLocaleString()}
                          </p>
                        </div>
                        <Link
                          href={`/doctors/${doc._id}`}
                          className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 transition-colors"
                        >
                          View &amp; Book
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <p className="text-sm text-slate-600">
                Explore our full catalog of verified medical specialists.
              </p>
              <Link
                href="/doctors"
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
              >
                Find Specialists
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* How CareSync Works (4-Step Workflow) */}
      <section
        id="how-it-works"
        className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="text-center">
          <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-[11px] font-semibold text-teal-700">
            4-Step Clinical Workflow
          </span>
          <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            How CareSync Works
          </h2>
          <p className="mx-auto mt-1.5 max-w-2xl text-sm text-slate-600">
            From symptom triage to confirmed specialist consultation in four
            transparent steps.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {workflowSteps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-lg font-extrabold text-slate-200">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Measurable Care Quality & Verified Feedback */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-[11px] font-semibold text-teal-700">
              Trusted Clinical Network
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              Measurable Care Quality &amp; Verified Feedback
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              Every specialist on CareSync undergoes credential and registration
              verification before accepting patient appointments.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-2xl font-extrabold text-teal-700">10,000+</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Consultations Delivered
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-2xl font-extrabold text-teal-700">98.4%</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Patient Satisfaction
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-7 lg:col-span-7">
            <div className="flex items-center justify-between">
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
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={prevTestimonial}
                  aria-label="Previous feedback"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-teal-400 hover:text-teal-700"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={nextTestimonial}
                  aria-label="Next feedback"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-teal-400 hover:text-teal-700"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-700 sm:text-base">
              &ldquo;{testimonials[activeTestimonial].quote}&rdquo;
            </p>

            <div className="mt-6 flex items-center justify-between border-t border-slate-200/80 pt-4">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {testimonials[activeTestimonial].name}
                </p>
                <p className="text-xs text-slate-500">
                  {testimonials[activeTestimonial].department}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                <Activity className="h-3 w-3" />
                Verified Patient
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}