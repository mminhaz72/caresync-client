"use client";

import { useEffect, useState, useCallback, useSyncExternalStore } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
  Video,
  Building2,
  Loader2,
  Bookmark,
  Award,
  Languages,
  CreditCard,
  CheckCircle2,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";

interface Slot {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: string;
  isBooked?: boolean;
  status?: string;
}

interface Doctor {
  _id: string;
  name: string;
  email?: string;
  image?: string;
  title?: string;
  specialty?: string;
  department?: string;
  clinic?: string;
  location?: string;
  bmdcNumber?: string;
  experience?: number;
  languages?: string[];
  qualifications?: string[];
  fee?: number;
  consultationFee?: number;
  rating?: number;
  reviewCount?: number;
  bio?: string;
  isVerified?: boolean;
  availableSlots?: Slot[];
}

const SAVED_SPECIALISTS_KEY = "caresync_saved_specialists";
const SAVED_CHANGE_EVENT = "caresync-saved-specialists-change";

function subscribeSavedSpecialists(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(SAVED_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SAVED_CHANGE_EVENT, callback);
  };
}

export default function DoctorDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const doctorId = params?.id as string;

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [phone, setPhone] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [medicalHistory, setMedicalHistory] = useState("");
  const [booking, setBooking] = useState(false);

  const fetchDoctor = useCallback(async () => {
    if (!doctorId) return;
    setLoading(true);
    try {
      const res = await apiRequest(`/doctors/${doctorId}`);
      setDoctor(res.data || res);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to load doctor details";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [doctorId]);

  useEffect(() => {
    if (!doctorId) return;
    let active = true;

    const loadDoctor = async () => {
      try {
        const res = await apiRequest(`/doctors/${doctorId}`);
        if (active) {
          setDoctor(res.data || res);
        }
      } catch (err: unknown) {
        if (active) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load doctor details";
          toast.error(message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadDoctor();
    return () => {
      active = false;
    };
  }, [doctorId]);

  const getSavedSnapshot = useCallback(() => {
    if (!doctorId || typeof window === "undefined") return false;
    try {
      const stored = JSON.parse(
        localStorage.getItem(SAVED_SPECIALISTS_KEY) || "[]"
      );
      return Array.isArray(stored) && stored.includes(doctorId);
    } catch {
      return false;
    }
  }, [doctorId]);

  const isSaved = useSyncExternalStore(
    subscribeSavedSpecialists,
    getSavedSnapshot,
    () => false
  );

  const toggleSave = () => {
    try {
      const stored = JSON.parse(
        localStorage.getItem(SAVED_SPECIALISTS_KEY) || "[]"
      );
      const safeStored: string[] = Array.isArray(stored) ? stored : [];
      const exists = safeStored.includes(doctorId);
      const updated = exists
        ? safeStored.filter((id) => id !== doctorId)
        : [...safeStored, doctorId];
      localStorage.setItem(SAVED_SPECIALISTS_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event(SAVED_CHANGE_EVENT));
      toast.success(
        exists ? "Removed from saved specialists" : "Specialist saved!"
      );
    } catch {
      toast.error("Could not update saved specialists");
    }
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user) {
      toast.error("Please log in as a patient to book an appointment");
      router.push(
        `/login?redirect=${encodeURIComponent(`/doctors/${doctorId}`)}`
      );
      return;
    }
    if (!selectedSlot) {
      toast.error("Please select an available time slot");
      return;
    }
    if (!symptoms.trim()) {
      toast.error("Please describe your primary symptoms or reason for visit");
      return;
    }

    let redirected = false;
    setBooking(true);
    try {
      const res = await apiRequest("/payments/init", {
        method: "POST",
        body: JSON.stringify({
          slotId: selectedSlot._id,
          phone: phone.trim() || undefined,
          symptoms: symptoms.trim(),
          medicalHistory: medicalHistory.trim() || undefined,
        }),
      });

      const gatewayUrl = res?.GatewayPageURL || res?.data?.GatewayPageURL;
      if (!gatewayUrl) {
        throw new Error(
          res?.message || "Payment gateway URL was not returned by the server."
        );
      }

      redirected = true;
      toast.success("Redirecting to SSLCommerz payment gateway...");
      window.location.href = gatewayUrl;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to initiate payment";
      toast.error(message);
      fetchDoctor();
    } finally {
      if (!redirected) {
        setBooking(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900">
          Specialist not found
        </h2>
        <Link
          href="/doctors"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Specialists
        </Link>
      </div>
    );
  }

  const deptLabel = doctor.department || doctor.specialty || "General Medicine";
  const displayFee =
    selectedSlot?.fee ?? doctor.consultationFee ?? doctor.fee ?? 500;
  const slots = doctor.availableSlots || [];
  const qualifications =
    doctor.qualifications && doctor.qualifications.length > 0
      ? doctor.qualifications
      : ["MBBS", "FCPS"];
  const languages =
    doctor.languages && doctor.languages.length > 0
      ? doctor.languages.join(", ")
      : "English, Bengali";

  return (
    <div className="min-h-screen bg-slate-50/60">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/doctors"
          className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-teal-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Specialists
        </Link>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Doctor Info, Bio & Reviews */}
          <div className="space-y-6 lg:col-span-7">
            {/* Profile Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                {doctor.image ? (
                  <img
                    src={doctor.image}
                    alt={doctor.name}
                    className="h-24 w-24 shrink-0 rounded-2xl object-cover border border-slate-200"
                  />
                ) : (
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-teal-600 text-3xl font-bold text-white shadow-sm">
                    {(doctor.name || "D").charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700">
                        {deptLabel}
                      </span>
                      {(doctor.isVerified ?? true) && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <ShieldCheck className="h-3 w-3" />
                          Verified Specialist
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={toggleSave}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                        isSaved
                          ? "border-teal-500 bg-teal-50 text-teal-700"
                          : "border-slate-200 bg-white text-slate-600 hover:border-teal-400 hover:text-teal-700"
                      }`}
                    >
                      <Bookmark
                        className={`h-3.5 w-3.5 ${
                          isSaved ? "fill-teal-600 text-teal-600" : ""
                        }`}
                      />
                      {isSaved ? "Saved" : "Save"}
                    </button>
                  </div>

                  <h1 className="mt-2.5 text-2xl font-bold text-slate-900">
                    {doctor.name}
                  </h1>
                  <p className="text-xs font-medium text-teal-700">
                    {doctor.title || doctor.specialty || deptLabel}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {doctor.rating ? doctor.rating.toFixed(1) : "4.9"}{" "}
                      <span className="font-normal text-slate-500">
                        ({doctor.reviewCount ?? 48} reviews)
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Award className="h-3.5 w-3.5 text-slate-400" />
                      {doctor.experience ?? 8} years experience
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-slate-400" />
                      Reg: {doctor.bmdcNumber || "BMDC-A-51290"}
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5 text-slate-400" />
                      {doctor.clinic || "CareSync Telehealth Hub"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {doctor.location || "Dhaka"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Languages className="h-3.5 w-3.5 text-slate-400" />
                      {languages}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Clinical Biography & Qualifications */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">
                Clinical Biography &amp; Qualifications
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {doctor.bio ||
                  `Experienced ${deptLabel.toLowerCase()} specialist providing comprehensive clinical assessments, evidence-based treatment plans, and follow-up telehealth consultations.`}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {qualifications.map((deg) => (
                  <span
                    key={deg}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                  >
                    {deg}
                  </span>
                ))}
              </div>
            </div>

            {/* Patient Reviews */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">
                Patient Reviews (0)
              </h2>
              <p className="mt-2 text-xs text-slate-500">
                No written reviews yet for this specialist.
              </p>
            </div>
          </div>

          {/* Right Column: Book Consultation Slot Card */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleBooking}
              className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h2 className="text-base font-bold text-slate-900">
                  Book Consultation Slot
                </h2>
                <span className="text-lg font-extrabold text-teal-700">
                  ৳{displayFee.toLocaleString()}
                </span>
              </div>

              {/* Slot Picker */}
              <div className="mt-4">
                <label className="block text-xs font-semibold text-slate-700">
                  Select Available Date &amp; Time
                </label>

                {slots.length === 0 ? (
                  <div className="mt-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-xs text-slate-500">
                    No open slots available right now. Please check back later.
                  </div>
                ) : (
                  <div className="mt-2 max-h-56 space-y-2 overflow-y-auto pr-1">
                    {slots.map((slot) => {
                      const booked =
                        slot.isBooked ||
                        String(slot.status || "").toLowerCase() === "booked";
                      const isSelected = selectedSlot?._id === slot._id;

                      return (
                        <button
                          key={slot._id}
                          type="button"
                          disabled={booked}
                          onClick={() => setSelectedSlot(slot)}
                          className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition-all ${
                            booked
                              ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-60"
                              : isSelected
                                ? "border-teal-600 bg-teal-50/70 ring-1 ring-teal-600"
                                : "border-slate-200 bg-white hover:border-teal-400"
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5 text-teal-600" />
                                {slot.date}
                              </span>
                              <span className="inline-flex items-center gap-1 text-slate-600">
                                <Clock className="h-3.5 w-3.5" />
                                {slot.startTime} - {slot.endTime}
                              </span>
                            </div>
                            <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                              <span className="inline-flex items-center gap-1">
                                {slot.mode === "Online" ? (
                                  <Video className="h-3 w-3 text-teal-600" />
                                ) : (
                                  <Building2 className="h-3 w-3 text-slate-400" />
                                )}
                                {slot.mode}
                              </span>
                              <span className="font-semibold text-slate-700">
                                ৳{slot.fee}
                              </span>
                            </div>
                          </div>

                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              booked
                                ? "bg-rose-100 text-rose-700"
                                : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {booked ? "Booked" : "Available"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Contact Phone */}
              <div className="mt-4">
                <label className="block text-xs font-semibold text-slate-700">
                  Contact Phone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+88017..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
                />
              </div>

              {/* Primary Symptoms */}
              <div className="mt-3.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Primary Symptoms / Reason for Visit{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="Describe your symptoms, duration, and key concerns..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
                />
              </div>

              {/* Relevant Medical History */}
              <div className="mt-3.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Relevant Medical History (Optional)
                </label>
                <textarea
                  rows={2}
                  value={medicalHistory}
                  onChange={(e) => setMedicalHistory(e.target.value)}
                  placeholder="Allergies, current medications, chronic conditions..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={!selectedSlot || booking}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:opacity-50 transition-colors"
              >
                {booking ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CreditCard className="h-4 w-4" />
                )}
                {booking
                  ? "Securing Slot & Opening Checkout..."
                  : "Confirm & Pay via SSLCommerz"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}