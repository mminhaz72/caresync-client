"use client";

import { useEffect, useState, useCallback } from "react";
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
  isBooked: boolean;
}

interface Doctor {
  _id: string;
  name: string;
  email: string;
  specialty: string;
  clinic: string;
  location: string;
  fee: number;
  rating: number;
  bio?: string;
  isVerified: boolean;
  availableSlots: Slot[];
}

export default function DoctorDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const doctorId = params?.id as string;

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [symptoms, setSymptoms] = useState("");
  const [booking, setBooking] = useState(false);

  const fetchDoctor = useCallback(async () => {
    if (!doctorId) return;
    setLoading(true);
    try {
      const res = await apiRequest(`/doctors/${doctorId}`);
      setDoctor(res.data);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to load doctor details";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [doctorId]);

  useEffect(() => {
    fetchDoctor();
  }, [fetchDoctor]);

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user) {
      toast.error("Please log in as a patient to book an appointment");
      router.push("/login");
      return;
    }
    if (!selectedSlot) {
      toast.error("Please select an available time slot");
      return;
    }

    setBooking(true);
    try {
      await apiRequest("/appointments", {
        method: "POST",
        body: JSON.stringify({
          slotId: selectedSlot._id,
          symptoms,
          paymentMethod: "stripe",
        }),
      });

      toast.success("Appointment booked successfully!");
      router.push("/dashboard");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to book appointment";
      toast.error(message);
      fetchDoctor(); // স্লট লিস্ট রিফ্রেশ করা
    } finally {
      setBooking(false);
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
        <h2 className="text-2xl font-bold text-slate-900">Specialist not found</h2>
        <Link
          href="/doctors"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Doctors
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/doctors"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-teal-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Specialists
      </Link>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Doctor Profile Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-teal-600 text-3xl font-bold text-white shadow-sm">
                {doctor.name?.charAt(0) || "D"}
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold text-slate-900">
                    {doctor.name}
                  </h1>
                  {doctor.isVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-700">
                      <ShieldCheck className="h-3.5 w-3.5" /> Verified
                    </span>
                  )}
                </div>
                <p className="mt-1 text-base font-medium text-teal-700">
                  {doctor.specialty}
                </p>

                <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    {doctor.clinic}, {doctor.location}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    {doctor.rating ? doctor.rating.toFixed(1) : "New"} Rating
                  </span>
                </div>
              </div>
              <div className="sm:text-right">
                <p className="text-xs text-slate-500">Consultation Fee</p>
                <p className="text-2xl font-bold text-slate-900">৳{doctor.fee}</p>
              </div>
            </div>

            {doctor.bio && (
              <div className="mt-6 border-t border-slate-100 pt-5">
                <h2 className="text-sm font-semibold text-slate-900">About</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {doctor.bio}
                </p>
              </div>
            )}
          </div>

          {/* Available Slots */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-lg font-bold text-slate-900">
              Available Consultation Slots
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Select a convenient date and time slot below.
            </p>

            {doctor.availableSlots.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 py-10 text-center text-sm text-slate-500">
                No open slots available right now. Please check back later.
              </div>
            ) : (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {doctor.availableSlots.map((slot) => {
                  const isSelected = selectedSlot?._id === slot._id;
                  return (
                    <button
                      key={slot._id}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`flex flex-col rounded-xl border p-4 text-left transition-all ${
                        isSelected
                          ? "border-teal-600 bg-teal-50 ring-2 ring-teal-600/20"
                          : "border-slate-200 hover:border-teal-400 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                          <Calendar className="h-4 w-4 text-teal-600" />
                          {slot.date}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-700 border border-slate-200">
                          {slot.mode === "Online" ? (
                            <Video className="h-3 w-3 text-teal-600" />
                          ) : (
                            <Building2 className="h-3 w-3 text-slate-500" />
                          )}
                          {slot.mode}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs text-slate-600">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {slot.startTime} – {slot.endTime}
                        </span>
                        <span className="font-bold text-slate-900">৳{slot.fee}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Booking Summary Form */}
        <div>
          <form
            onSubmit={handleBooking}
            className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-bold text-slate-900">Booking Summary</h2>

            {selectedSlot ? (
              <div className="mt-4 rounded-xl bg-teal-50 p-4 text-sm text-teal-900">
                <p className="font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-600" />
                  Slot Selected
                </p>
                <p className="mt-2 text-xs">
                  <strong>Date:</strong> {selectedSlot.date}
                </p>
                <p className="mt-1 text-xs">
                  <strong>Time:</strong> {selectedSlot.startTime} –{" "}
                  {selectedSlot.endTime}
                </p>
                <p className="mt-1 text-xs">
                  <strong>Mode:</strong> {selectedSlot.mode}
                </p>
                <p className="mt-2 border-t border-teal-200/70 pt-2 text-sm font-bold">
                  Total Fee: ৳{selectedSlot.fee}
                </p>
              </div>
            ) : (
              <p className="mt-4 rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
                Select a consultation slot from the left to continue.
              </p>
            )}

            <div className="mt-5">
              <label className="block text-sm font-medium text-slate-700">
                Symptoms / Notes (Optional)
              </label>
              <textarea
                rows={4}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Briefly describe your symptoms or questions for the doctor..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <button
              type="submit"
              disabled={!selectedSlot || booking}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50 transition-colors"
            >
              {booking && <Loader2 className="h-4 w-4 animate-spin" />}
              {booking ? "Confirming Booking..." : "Confirm Appointment"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}