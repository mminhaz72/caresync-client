"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  DollarSign,
  Users,
  Plus,
  Trash2,
  Loader2,
  CheckCircle,
  XCircle,
  Clock,
  Activity,
} from "lucide-react";
import { apiRequest, getStoredToken } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";

interface UserProfile {
  _id: string;
  name: string;
  email: string;
  role: "patient" | "operator" | "admin";
  specialty?: string;
  clinic?: string;
}

interface Appointment {
  _id: string;
  doctorName: string;
  patientName: string;
  patientEmail: string;
  specialty: string;
  clinic: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: string;
  status: string;
  symptoms?: string;
}

interface Slot {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: string;
  isBooked: boolean;
}

interface OperatorAnalytics {
  summary: {
    totalAppointments: number;
    totalRevenue: number;
    completedCount: number;
    confirmedCount: number;
    cancelledCount: number;
  };
  slots: {
    totalSlots: number;
    availableSlots: number;
  };
}

interface AdminAnalytics {
  roleCounts: { _id: string; count: number }[];
  bookingStats: {
    totalAppointments: number;
    totalRevenue: number;
    completedCount: number;
  };
  revenueBySpecialty: { _id: string; bookings: number; revenue: number }[];
}

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [opAnalytics, setOpAnalytics] = useState<OperatorAnalytics | null>(null);
  const [adminAnalytics, setAdminAnalytics] = useState<AdminAnalytics | null>(null);

  // Create Slot form state (Operator)
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("10:30");
  const [fee, setFee] = useState("500");
  const [mode, setMode] = useState("Online");
  const [creatingSlot, setCreatingSlot] = useState(false);

  const loadDashboardData = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      router.push("/login");
      return;
    }

    setLoading(true);
    try {
      const meRes = await apiRequest("/auth/me");
      const currentUser: UserProfile = meRes.user;
      setUser(currentUser);

      if (currentUser.role === "patient") {
        const apptRes = await apiRequest("/appointments/my");
        setAppointments(apptRes.data || []);
      } else if (currentUser.role === "operator") {
        const [apptRes, slotRes, analyticsRes] = await Promise.all([
          apiRequest("/appointments/doctor"),
          apiRequest("/slots/my-slots"),
          apiRequest("/analytics/operator"),
        ]);
        setAppointments(apptRes.data || []);
        setSlots(slotRes.data || []);
        setOpAnalytics(analyticsRes.data);
      } else if (currentUser.role === "admin") {
        const analyticsRes = await apiRequest("/analytics/admin");
        setAdminAnalytics(analyticsRes.data);
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to load dashboard";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!isPending) {
      if (!session?.user) {
        router.push("/login");
      } else {
        loadDashboardData();
      }
    }
  }, [isPending, session, router, loadDashboardData]);

  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingSlot(true);
    try {
      await apiRequest("/slots", {
        method: "POST",
        body: JSON.stringify({ date, startTime, endTime, fee: Number(fee), mode }),
      });
      toast.success("Consultation slot created!");
      setDate("");
      loadDashboardData();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to create slot";
      toast.error(message);
    } finally {
      setCreatingSlot(false);
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    try {
      await apiRequest(`/slots/${slotId}`, { method: "DELETE" });
      toast.success("Slot deleted");
      loadDashboardData();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to delete slot";
      toast.error(message);
    }
  };

  const handleStatusUpdate = async (appointmentId: string, status: string) => {
    try {
      await apiRequest(`/appointments/${appointmentId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(`Appointment marked as ${status}`);
      loadDashboardData();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to update status";
      toast.error(message);
    }
  };

  if (isPending || loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-teal-700">
            {user.role} Dashboard
          </span>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Welcome, {user.name}
          </h1>
          <p className="text-sm text-slate-600">{user.email}</p>
        </div>

        {user.role === "patient" && (
          <Link
            href="/doctors"
            className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
          >
            Book New Appointment
          </Link>
        )}
      </div>

      {/* PATIENT VIEW */}
      {user.role === "patient" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">My Appointments</h2>
          {appointments.length === 0 ? (
            <p className="mt-6 rounded-xl bg-slate-50 py-10 text-center text-sm text-slate-500">
              You have no appointments yet.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-3 pr-4">Doctor</th>
                    <th className="py-3 pr-4">Date & Time</th>
                    <th className="py-3 pr-4">Mode</th>
                    <th className="py-3 pr-4">Fee</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {appointments.map((appt) => (
                    <tr key={appt._id}>
                      <td className="py-3.5 pr-4 font-medium text-slate-900">
                        {appt.doctorName}
                        <div className="text-xs font-normal text-slate-500">
                          {appt.specialty}
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 text-slate-600">
                        {appt.date} • {appt.startTime}
                      </td>
                      <td className="py-3.5 pr-4 text-slate-600">{appt.mode}</td>
                      <td className="py-3.5 pr-4 font-semibold text-slate-900">
                        ৳{appt.fee}
                      </td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                            appt.status === "completed"
                              ? "bg-emerald-50 text-emerald-700"
                              : appt.status === "cancelled"
                              ? "bg-red-50 text-red-700"
                              : "bg-teal-50 text-teal-700"
                          }`}
                        >
                          {appt.status}
                        </span>
                      </td>
                      <td className="py-3.5">
                        {appt.status === "confirmed" && (
                          <button
                            onClick={() => handleStatusUpdate(appt._id, "cancelled")}
                            className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-100"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* OPERATOR (DOCTOR) VIEW */}
      {user.role === "operator" && (
        <div className="space-y-8">
          {/* Stats Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-medium uppercase">Total Revenue</span>
                <DollarSign className="h-4 w-4 text-teal-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                ৳{opAnalytics?.summary.totalRevenue || 0}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-medium uppercase">Appointments</span>
                <Calendar className="h-4 w-4 text-teal-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {opAnalytics?.summary.totalAppointments || 0}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-medium uppercase">Completed</span>
                <CheckCircle className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {opAnalytics?.summary.completedCount || 0}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-medium uppercase">Open Slots</span>
                <Clock className="h-4 w-4 text-amber-500" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {opAnalytics?.slots.availableSlots || 0}
              </p>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            {/* Create Slot Form */}
            <form
              onSubmit={handleCreateSlot}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <Plus className="h-5 w-5 text-teal-600" /> Create Slot
              </h2>
              <div className="mt-4 space-y-3">
                <div>
                  <label className="text-xs font-medium text-slate-600">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-slate-600">
                      Start Time
                    </label>
                    <input
                      type="time"
                      required
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600">
                      End Time
                    </label>
                    <input
                      type="time"
                      required
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-slate-600">
                      Fee (৳)
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={fee}
                      onChange={(e) => setFee(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600">Mode</label>
                    <select
                      value={mode}
                      onChange={(e) => setMode(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    >
                      <option value="Online">Online</option>
                      <option value="In-Person">In-Person</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={creatingSlot}
                  className="mt-2 w-full rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
                >
                  {creatingSlot ? "Creating..." : "Add Slot"}
                </button>
              </div>
            </form>

            {/* My Slots List */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
              <h2 className="text-lg font-bold text-slate-900">My Slots</h2>
              {slots.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">No slots created yet.</p>
              ) : (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {slots.map((slot) => (
                    <div
                      key={slot._id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {slot.date} • {slot.startTime}–{slot.endTime}
                        </p>
                        <p className="text-xs text-slate-500">
                          {slot.mode} • ৳{slot.fee} •{" "}
                          <span
                            className={
                              slot.isBooked ? "text-amber-600 font-medium" : "text-emerald-600 font-medium"
                            }
                          >
                            {slot.isBooked ? "Booked" : "Open"}
                          </span>
                        </p>
                      </div>
                      {!slot.isBooked && (
                        <button
                          onClick={() => handleDeleteSlot(slot._id)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Patient Appointments Table */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Patient Appointments
            </h2>
            {appointments.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">No bookings yet.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="py-3 pr-4">Patient</th>
                      <th className="py-3 pr-4">Date & Time</th>
                      <th className="py-3 pr-4">Fee</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {appointments.map((appt) => (
                      <tr key={appt._id}>
                        <td className="py-3 pr-4 font-medium text-slate-900">
                          {appt.patientName}
                          <div className="text-xs font-normal text-slate-500">
                            {appt.patientEmail}
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-slate-600">
                          {appt.date} • {appt.startTime}
                        </td>
                        <td className="py-3 pr-4 font-semibold">৳{appt.fee}</td>
                        <td className="py-3 pr-4 capitalize">{appt.status}</td>
                        <td className="py-3">
                          {appt.status === "confirmed" && (
                            <button
                              onClick={() =>
                                handleStatusUpdate(appt._id, "completed")
                              }
                              className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                            >
                              Mark Completed
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ADMIN VIEW */}
      {user.role === "admin" && adminAnalytics && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-medium uppercase">
                  Platform Revenue
                </span>
                <DollarSign className="h-4 w-4 text-teal-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                ৳{adminAnalytics.bookingStats.totalRevenue}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-medium uppercase">
                  Total Appointments
                </span>
                <Activity className="h-4 w-4 text-teal-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {adminAnalytics.bookingStats.totalAppointments}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-medium uppercase">Total Users</span>
                <Users className="h-4 w-4 text-teal-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {adminAnalytics.roleCounts.reduce((acc, r) => acc + r.count, 0)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Revenue by Specialty
            </h2>
            <div className="mt-4 divide-y divide-slate-100">
              {adminAnalytics.revenueBySpecialty.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <span className="font-medium text-slate-800">{item._id}</span>
                  <span className="text-slate-600">
                    {item.bookings} bookings •{" "}
                    <strong className="text-slate-900">৳{item.revenue}</strong>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}