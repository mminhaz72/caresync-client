import Link from "next/link";
import {
  ShieldCheck,
  HeartPulse,
  Award,
  Building2,
  Stethoscope,
  Users,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

const advisoryTeam = [
  {
    name: "Prof. Dr. Mahmudul Hasan",
    role: "Chief Medical Advisor — Cardiology",
    credentials: "MBBS, FCPS (Medicine), MD (Cardiology)",
    hospital: "National Heart Foundation, Dhaka",
  },
  {
    name: "Dr. Farzana Yasmin",
    role: "Clinical Quality Director — Pediatrics",
    credentials: "MBBS, DCH, FCPS (Pediatrics)",
    hospital: "Dhaka Shishu Hospital",
  },
  {
    name: "Dr. Tanvir Ahmed",
    role: "Telehealth Systems Lead — Internal Medicine",
    credentials: "MBBS, MRCP (UK)",
    hospital: "Evercare Hospital Dhaka",
  },
];

const partnerCenters = [
  { name: "United Medical Center", location: "Gulshan, Dhaka", specialty: "Multi-Specialty & Diagnostics" },
  { name: "Popular Diagnostic & Clinic", location: "Dhanmondi, Dhaka", specialty: "Pathology & Imaging" },
  { name: "Labaid Cardiac & Care", location: "Green Road, Dhaka", specialty: "Cardiology & Emergency" },
  { name: "Square Telehealth Partner", location: "Panthapath, Dhaka", specialty: "24/7 Specialist Care" },
];

const clinicalStandards = [
  "100% BMDC-verified specialist profiles before activation",
  "Atomic slot locking to guarantee zero double-booking",
  "Encrypted patient records and digital prescription storage",
  "Transparent consultation fees with instant payment receipts",
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Banner */}
      <section className="bg-teal-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-800/80 px-3 py-1 text-xs font-medium text-teal-200">
              <Stethoscope className="h-3.5 w-3.5" />
              About CareSync
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Making Verified Specialist Healthcare Accessible to Everyone
            </h1>
            <p className="mt-4 text-base leading-relaxed text-teal-100 sm:text-lg">
              CareSync bridges the gap between patients and verified medical
              specialists through real-time slot scheduling, transparent
              pricing, and AI-guided health triage.
            </p>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <HeartPulse className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-slate-900">Our Mission</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              To eliminate long waiting lines and uncertainty in healthcare
              booking by providing a reliable digital ecosystem where every
              appointment slot is guaranteed, every specialist is verified, and
              patients get instant guidance before their consultation.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Award className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-slate-900">Our Vision</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              To become Bangladesh’s most trusted telehealth and specialist care
              platform—empowering clinics, doctors, and patients with seamless
              online and in-person healthcare workflows.
            </p>
          </div>
        </div>
      </section>

      {/* Core Clinical Standards */}
      <section className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                Clinical Governance
              </span>
              <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                Our Core Clinical Standards
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Patient safety and clinical accuracy are at the heart of every
                feature we build—from manual doctor credential reviews to
                responsible AI triage disclaimers.
              </p>
              <ul className="mt-6 space-y-3">
                {clinicalStandards.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <ShieldCheck className="h-7 w-7 text-teal-600" />
                <p className="mt-3 text-2xl font-bold text-slate-900">100%</p>
                <p className="text-xs text-slate-600">Verified Specialists</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <Users className="h-7 w-7 text-teal-600" />
                <p className="mt-3 text-2xl font-bold text-slate-900">10,000+</p>
                <p className="text-xs text-slate-600">Consultations Completed</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <Building2 className="h-7 w-7 text-teal-600" />
                <p className="mt-3 text-2xl font-bold text-slate-900">25+</p>
                <p className="text-xs text-slate-600">Partner Clinics</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <HeartPulse className="h-7 w-7 text-teal-600" />
                <p className="mt-3 text-2xl font-bold text-slate-900">98.4%</p>
                <p className="text-xs text-slate-600">Patient Satisfaction</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Healthcare Advisory Team */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Healthcare Advisory Team
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Senior medical professionals guiding CareSync’s clinical quality and
            triage protocols.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {advisoryTeam.map((member) => (
            <div
              key={member.name}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-100 text-lg font-bold text-teal-700">
                {member.name
                  .split(" ")
                  .slice(-1)[0]
                  .charAt(0)}
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">
                {member.name}
              </h3>
              <p className="text-xs font-semibold text-teal-700">
                {member.role}
              </p>
              <p className="mt-2 text-xs text-slate-600">{member.credentials}</p>
              <p className="mt-1 text-xs text-slate-500">{member.hospital}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Partner Medical Centers */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Partner Medical Centers
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Trusted clinics and diagnostic partners integrated with CareSync.
              </p>
            </div>
            <Link
              href="/doctors"
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 transition-colors"
            >
              Browse Specialists
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {partnerCenters.map((center) => (
              <div
                key={center.name}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <Building2 className="h-5 w-5 text-teal-600" />
                <h3 className="mt-2 text-sm font-bold text-slate-900">
                  {center.name}
                </h3>
                <p className="mt-1 text-xs text-slate-600">{center.specialty}</p>
                <p className="mt-1 text-xs text-slate-500">{center.location}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}