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
  CheckCircle2,
  XCircle,
  Clock,
  Activity,
  CreditCard,
  Bookmark,
  FileText,
  Stethoscope,
  ShieldCheck,
  Building2,
  ClipboardList,
  Receipt,
  Search,
  Video,
  Download,
  Home,
  Bot,
  UserCog,
  X,
  Edit3,
  BarChart3,
} from "lucide-react";
import { apiRequest, getStoredToken } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";

type UserRole = "patient" | "operator" | "admin";

interface UserProfile {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  status?: string;
  phone?: string;
  specialty?: string;
  department?: string;
  clinic?: string;
  location?: string;
  bmdcNumber?: string;
  fee?: number;
  bio?: string;
  isVerified?: boolean;
  createdAt?: string;
}

interface Appointment {
  _id: string;
  doctorName?: string;
  patientName?: string;
  patientEmail?: string;
  specialty?: string;
  clinic?: string;
  date: string;
  startTime: string;
  endTime?: string;
  fee: number;
  mode: string;
  status: string;
  paymentStatus?: string;
  transactionId?: string;
  symptoms?: string;
  medicalHistory?: string;
  createdAt?: string;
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

interface DepartmentItem {
  id: string;
  name: string;
  description: string;
  doctorsCount: number;
  status: "ACTIVE" | "INACTIVE";
}

const DEFAULT_DEPARTMENTS: DepartmentItem[] = [
  {
    id: "cardiology",
    name: "Cardiology",
    description:
      "Comprehensive cardiovascular care covering hypertension, arrhythmia, and ECG evaluation.",
    doctorsCount: 1,
    status: "ACTIVE",
  },
  {
    id: "dermatology",
    name: "Dermatology",
    description:
      "Clinical dermatology for skin allergies, eczema, acne management, and scalp disorders.",
    doctorsCount: 1,
    status: "ACTIVE",
  },
  {
    id: "general-medicine",
    name: "General Medicine",
    description:
      "Primary adult healthcare, acute illness triage, and chronic disease management.",
    doctorsCount: 1,
    status: "ACTIVE",
  },
  {
    id: "neurology",
    name: "Neurology",
    description:
      "Specialized neurological diagnostics for migraines, nerve disorders, and epilepsy.",
    doctorsCount: 1,
    status: "ACTIVE",
  },
  {
    id: "orthopedics",
    name: "Orthopedics",
    description:
      "Joint, spine, sports injury, and musculoskeletal rehabilitation consultations.",
    doctorsCount: 1,
    status: "ACTIVE",
  },
  {
    id: "pediatrics",
    name: "Pediatrics",
    description:
      "Dedicated medical care for infants, children, and adolescents including growth tracking.",
    doctorsCount: 2,
    status: "ACTIVE",
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");

  // Shared / Role Data
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [savedDoctorIds, setSavedDoctorIds] = useState<string[]>([]);
  const [opAnalytics, setOpAnalytics] = useState<OperatorAnalytics | null>(null);
  const [adminAnalytics, setAdminAnalytics] = useState<AdminAnalytics | null>(
    null
  );
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [departments, setDepartments] =
    useState<DepartmentItem[]>(DEFAULT_DEPARTMENTS);

  // Operator: Add Slot Modal
  const [showSlotModal, setShowSlotModal] = useState(false);
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("10:30");
  const [fee, setFee] = useState("1000");
  const [mode, setMode] = useState("Online");
  const [creatingSlot, setCreatingSlot] = useState(false);

  // Operator: Consultation & Rx Modal
  const [consultTarget, setConsultTarget] = useState<Appointment | null>(null);
  const [rxStatus, setRxStatus] = useState("completed");
  const [rxAttendance, setRxAttendance] = useState(true);
  const [rxDiagnosis, setRxDiagnosis] = useState("");
  const [rxMedicine, setRxMedicine] = useState("");
  const [rxDosage, setRxDosage] = useState("1 tab");
  const [rxFrequency, setRxFrequency] = useState("1+0+1");
  const [rxDuration, setRxDuration] = useState("7 days");
  const [rxNotes, setRxNotes] = useState("");
  const [savingRx, setSavingRx] = useState(false);

  // Admin: Update User Modal
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [editRole, setEditRole] = useState<UserRole>("patient");
  const [editStatus, setEditStatus] = useState("ACTIVE");

  // Admin: Add Department Modal
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [newDeptName, setNewDeptName] = useState("");
  const [newDeptDesc, setNewDeptDesc] = useState("");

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

      // Set default tab based on role if not yet set
      setActiveTab((prev) => {
        if (prev) return prev;
        if (currentUser.role === "patient") return "appointments";
        if (currentUser.role === "operator") return "slots";
        return "analytics";
      });

      if (currentUser.role === "patient") {
        const apptRes = await apiRequest("/appointments/my");
        setAppointments(apptRes.data || []);
        try {
          const saved = JSON.parse(
            localStorage.getItem("caresync_saved_specialists") || "[]"
          );
          setSavedDoctorIds(Array.isArray(saved) ? saved : []);
        } catch {
          setSavedDoctorIds([]);
        }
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

        // Try loading users & doctors if backend routes exist
        try {
          const docRes = await apiRequest("/doctors?limit=50");
          const docList: UserProfile[] = (docRes.data || []).map(
            (d: UserProfile) => ({
              ...d,
              role: "operator" as UserRole,
              status: d.status || "ACTIVE",
            })
          );
          setAllUsers([
            { ...currentUser, status: "ACTIVE" },
            ...docList.filter((d) => d.email !== currentUser.email),
          ]);
        } catch {
          setAllUsers([{ ...currentUser, status: "ACTIVE" }]);
        }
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

  // Operator Actions
  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingSlot(true);
    try {
      await apiRequest("/slots", {
        method: "POST",
        body: JSON.stringify({
          date,
          startTime,
          endTime,
          fee: Number(fee),
          mode,
        }),
      });
      toast.success("Consultation slot published!");
      setDate("");
      setShowSlotModal(false);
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

  const handleSaveRx = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consultTarget) return;
    setSavingRx(true);
    try {
      await apiRequest(`/appointments/${consultTarget._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status: rxStatus,
          attendance: rxAttendance,
          prescription: {
            diagnosis: rxDiagnosis,
            medicine: rxMedicine,
            dosage: rxDosage,
            frequency: rxFrequency,
            duration: rxDuration,
            notes: rxNotes,
          },
        }),
      });
      toast.success("Patient consultation & prescription saved!");
      setConsultTarget(null);
      setRxDiagnosis("");
      setRxMedicine("");
      setRxNotes("");
      loadDashboardData();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to save prescription";
      toast.error(message);
    } finally {
      setSavingRx(false);
    }
  };

  // Admin Actions
  const handleSaveUserUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setAllUsers((prev) =>
      prev.map((u) =>
        u._id === editingUser._id
          ? { ...u, role: editRole, status: editStatus }
          : u
      )
    );
    toast.success(`Updated ${editingUser.name} (${editRole.toUpperCase()})`);
    setEditingUser(null);
  };

  const handleToggleDoctorStatus = (docId: string) => {
    setAllUsers((prev) =>
      prev.map((u) => {
        if (u._id !== docId) return u;
        const nextStatus = u.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";
        toast.success(
          nextStatus === "SUSPENDED"
            ? "Specialist suspended"
            : "Specialist reactivated"
        );
        return { ...u, status: nextStatus };
      })
    );
  };

  const handleAddDepartment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeptName.trim()) return;
    const item: DepartmentItem = {
      id: newDeptName.toLowerCase().replace(/\s+/g, "-"),
      name: newDeptName.trim(),
      description:
        newDeptDesc.trim() ||
        "Specialized clinical department and consultation services.",
      doctorsCount: 0,
      status: "ACTIVE",
    };
    setDepartments((prev) => [item, ...prev]);
    toast.success(`Department "${item.name}" created`);
    setNewDeptName("");
    setNewDeptDesc("");
    setShowDeptModal(false);
  };

  if (isPending || loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (!user) return null;

  // Sidebar items by role
  const navItems =
    user.role === "patient"
      ? [
          { id: "appointments", label: "My Appointments", icon: Calendar },
          { id: "payments", label: "Payment History", icon: CreditCard },
          { id: "saved", label: "Saved Specialists", icon: Bookmark },
        ]
      : user.role === "operator"
        ? [
            { id: "analytics", label: "Analytics & Earnings", icon: BarChart3 },
            { id: "slots", label: "Schedule & Slots", icon: Clock },
            { id: "queue", label: "My Patients Queue", icon: ClipboardList },
            { id: "credentials", label: "Credentials & Docs", icon: ShieldCheck },
          ]
        : [
            { id: "analytics", label: "Analytics", icon: BarChart3 },
            { id: "users", label: "All Users", icon: Users },
            { id: "doctors", label: "Doctor Verification", icon: ShieldCheck },
            { id: "departments", label: "Departments", icon: Building2 },
            { id: "bookings", label: "All Bookings", icon: Calendar },
            { id: "transactions", label: "Transaction Audit", icon: Receipt },
          ];

  const roleBadgeLabel =
    user.role === "admin"
      ? "ADMIN"
      : user.role === "operator"
        ? "SPECIALIST"
        : "PATIENT";

  const filteredAppointments = appointments.filter((a) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (a.doctorName || "").toLowerCase().includes(q) ||
      (a.patientName || "").toLowerCase().includes(q) ||
      (a.status || "").toLowerCase().includes(q)
    );
  });

  const doctorsList = allUsers.filter((u) => u.role === "operator");
  const totalUsersCount =
    adminAnalytics?.roleCounts.reduce((acc, r) => acc + r.count, 0) ||
    allUsers.length;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50/70">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        {/* Left Sidebar */}
        <aside className="w-full shrink-0 lg:w-64">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            {/* User Identity */}
            <div className="border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-sm font-bold text-white">
                  {(user.name || "U").charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {user.name}
                  </p>
                  <span
                    className={`mt-0.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      user.role === "admin"
                        ? "bg-purple-100 text-purple-700"
                        : user.role === "operator"
                          ? "bg-teal-100 text-teal-700"
                          : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {roleBadgeLabel}
                  </span>
                </div>
              </div>
            </div>

            {/* Workspace Navigation */}
            <div className="mt-4 space-y-1">
              <p className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Workspace
              </p>
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setSearchQuery("");
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-teal-600 text-white shadow-sm"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Quick Navigation */}
            <div className="mt-5 space-y-1 border-t border-slate-100 pt-4">
              <p className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Quick Navigation
              </p>
              <Link
                href="/"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <Home className="h-4 w-4 text-slate-400" />
                Back to Home
              </Link>
              <Link
                href="/doctors"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <Stethoscope className="h-4 w-4 text-slate-400" />
                Find Specialists
              </Link>
              <Link
                href="/ai-assistant"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <Bot className="h-4 w-4 text-slate-400" />
                AI Health Assistant
              </Link>
              <Link
                href="/profile"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <UserCog className="h-4 w-4 text-slate-400" />
                Profile Settings
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Workspace Content */}
        <main className="min-w-0 flex-1 space-y-6">
          {/* ================= PATIENT TABS ================= */}
          {user.role === "patient" && activeTab === "appointments" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">
                    My Appointments
                  </h1>
                  <p className="text-xs text-slate-500">
                    Track consultations, complete pending payments, and view
                    digital prescriptions.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search specialist or status..."
                      className="rounded-lg border border-slate-300 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-teal-600"
                    />
                  </div>
                  <Link
                    href="/doctors"
                    className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                  >
                    <Plus className="h-3.5 w-3.5" /> Book Consultation
                  </Link>
                </div>
              </div>

              {filteredAppointments.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 py-12 text-center text-xs text-slate-500">
                  No appointments found.
                </div>
              ) : (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-400">
                      <tr>
                        <th className="py-3 pr-4">Specialist</th>
                        <th className="py-3 pr-4">Schedule &amp; Mode</th>
                        <th className="py-3 pr-4">Fee</th>
                        <th className="py-3 pr-4">Payment</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredAppointments.map((appt) => {
                        const isPaid =
                          appt.paymentStatus === "paid" ||
                          appt.status === "confirmed" ||
                          appt.status === "completed";
                        return (
                          <tr key={appt._id}>
                            <td className="py-3.5 pr-4">
                              <p className="font-semibold text-slate-900">
                                {appt.doctorName || "Specialist"}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {appt.specialty || "Consultation"}
                              </p>
                            </td>
                            <td className="py-3.5 pr-4 text-slate-600">
                              <p className="font-medium text-slate-800">
                                {appt.date} • {appt.startTime}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {appt.mode}
                              </p>
                            </td>
                            <td className="py-3.5 pr-4 font-bold text-slate-900">
                              ৳{appt.fee}
                            </td>
                            <td className="py-3.5 pr-4">
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  isPaid
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-amber-50 text-amber-700"
                                }`}
                              >
                                {isPaid ? "Paid" : "Unpaid"}
                              </span>
                            </td>
                            <td className="py-3.5 pr-4">
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${
                                  appt.status === "completed"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : appt.status === "cancelled"
                                      ? "bg-rose-50 text-rose-700"
                                      : "bg-teal-50 text-teal-700"
                                }`}
                              >
                                {appt.status}
                              </span>
                            </td>
                            <td className="py-3.5 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                {appt.status === "confirmed" &&
                                  appt.mode === "Online" && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        toast.info(
                                          "Video consultation room opening..."
                                        )
                                      }
                                      className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-teal-700"
                                    >
                                      <Video className="h-3 w-3" /> Join
                                    </button>
                                  )}
                                {appt.status === "confirmed" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleStatusUpdate(appt._id, "cancelled")
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-100"
                                  >
                                    <XCircle className="h-3 w-3" /> Cancel
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {user.role === "patient" && activeTab === "payments" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h1 className="text-xl font-bold text-slate-900">
                Payment History
              </h1>
              <p className="text-xs text-slate-500">
                Review SSLCommerz transactions and download official PDF
                consultation receipts.
              </p>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-400">
                    <tr>
                      <th className="py-3 pr-4">Transaction ID</th>
                      <th className="py-3 pr-4">Gateway</th>
                      <th className="py-3 pr-4">Amount</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {appointments.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 text-center text-slate-500"
                        >
                          No payment records yet.
                        </td>
                      </tr>
                    ) : (
                      appointments.map((appt) => (
                        <tr key={appt._id}>
                          <td className="py-3.5 pr-4 font-mono text-slate-700">
                            {appt.transactionId || `CS-${appt._id.slice(-8)}`}
                          </td>
                          <td className="py-3.5 pr-4 text-slate-600">
                            SSLCommerz
                          </td>
                          <td className="py-3.5 pr-4 font-bold text-slate-900">
                            ৳{appt.fee}
                          </td>
                          <td className="py-3.5 pr-4">
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                              Paid
                            </span>
                          </td>
                          <td className="py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => window.print()}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-teal-500 hover:text-teal-700"
                            >
                              <Download className="h-3 w-3" /> PDF Invoice
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {user.role === "patient" && activeTab === "saved" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">
                    Saved Specialists
                  </h1>
                  <p className="text-xs text-slate-500">
                    Your bookmarked medical specialists for fast slot booking.
                  </p>
                </div>
                <Link
                  href="/doctors"
                  className="rounded-lg bg-teal-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                >
                  + Explore More Specialists
                </Link>
              </div>

              {savedDoctorIds.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 py-14 text-center">
                  <p className="text-xs text-slate-500">
                    You have no bookmarked specialists yet.
                  </p>
                  <Link
                    href="/doctors"
                    className="mt-3 inline-block rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:border-teal-500 hover:text-teal-700"
                  >
                    Browse Specialists
                  </Link>
                </div>
              ) : (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {savedDoctorIds.map((id) => (
                    <div
                      key={id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 p-4"
                    >
                      <span className="text-xs font-semibold text-slate-800">
                        Specialist ID: {id.slice(-8)}
                      </span>
                      <Link
                        href={`/doctors/${id}`}
                        className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                      >
                        View &amp; Book
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= OPERATOR (DOCTOR) TABS ================= */}
          {user.role === "operator" && activeTab === "analytics" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  Specialist Analytics &amp; Earnings
                </h1>
                <p className="text-xs text-slate-500">
                  Real-time consultation performance and revenue overview.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[11px] font-semibold uppercase">
                      Total Revenue
                    </span>
                    <DollarSign className="h-4 w-4 text-emerald-600" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900">
                    ৳{(opAnalytics?.summary.totalRevenue || 0).toLocaleString()}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[11px] font-semibold uppercase">
                      Total Appointments
                    </span>
                    <Calendar className="h-4 w-4 text-teal-600" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900">
                    {opAnalytics?.summary.totalAppointments || 0}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[11px] font-semibold uppercase">
                      Completed
                    </span>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900">
                    {opAnalytics?.summary.completedCount || 0}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[11px] font-semibold uppercase">
                      Open Slots
                    </span>
                    <Clock className="h-4 w-4 text-amber-500" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900">
                    {opAnalytics?.slots.availableSlots || 0}
                  </p>
                </div>
              </div>
            </div>
          )}

          {user.role === "operator" && activeTab === "slots" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">
                    Schedule &amp; Time Slots
                  </h1>
                  <p className="text-xs text-slate-500">
                    Create and manage consultation availability with overlap
                    protection.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSlotModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                >
                  <Plus className="h-4 w-4" /> Add Slot
                </button>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-400">
                    <tr>
                      <th className="py-3 pr-4">Date</th>
                      <th className="py-3 pr-4">Time Window</th>
                      <th className="py-3 pr-4">Mode</th>
                      <th className="py-3 pr-4">Fee</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {slots.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-10 text-center text-slate-500"
                        >
                          No slots created yet. Click &ldquo;Add Slot&rdquo; to
                          publish availability.
                        </td>
                      </tr>
                    ) : (
                      slots.map((slot) => (
                        <tr key={slot._id}>
                          <td className="py-3 pr-4 font-semibold text-slate-900">
                            {slot.date}
                          </td>
                          <td className="py-3 pr-4 text-slate-600">
                            {slot.startTime} - {slot.endTime}
                          </td>
                          <td className="py-3 pr-4">
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                              {slot.mode}
                            </span>
                          </td>
                          <td className="py-3 pr-4 font-bold text-slate-900">
                            ৳{slot.fee}
                          </td>
                          <td className="py-3 pr-4">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                slot.isBooked
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-emerald-100 text-emerald-700"
                              }`}
                            >
                              {slot.isBooked ? "BOOKED" : "AVAILABLE"}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            {!slot.isBooked && (
                              <button
                                type="button"
                                onClick={() => handleDeleteSlot(slot._id)}
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {user.role === "operator" && activeTab === "queue" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h1 className="text-xl font-bold text-slate-900">
                My Patients Queue
              </h1>
              <p className="text-xs text-slate-500">
                Inspect patient symptoms, mark attendance, and issue digital
                prescriptions.
              </p>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-400">
                    <tr>
                      <th className="py-3 pr-4">Patient</th>
                      <th className="py-3 pr-4">Schedule &amp; Mode</th>
                      <th className="py-3 pr-4">Symptoms</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {appointments.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 text-center text-slate-500"
                        >
                          No patients scheduled in your consultation queue yet.
                        </td>
                      </tr>
                    ) : (
                      appointments.map((appt) => (
                        <tr key={appt._id}>
                          <td className="py-3.5 pr-4">
                            <p className="font-semibold text-slate-900">
                              {appt.patientName || "Patient"}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {appt.patientEmail}
                            </p>
                          </td>
                          <td className="py-3.5 pr-4 text-slate-600">
                            {appt.date} • {appt.startTime} ({appt.mode})
                          </td>
                          <td className="py-3.5 pr-4 max-w-xs truncate text-slate-600">
                            {appt.symptoms || "General consultation"}
                          </td>
                          <td className="py-3.5 pr-4 capitalize">
                            <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700">
                              {appt.status}
                            </span>
                          </td>
                          <td className="py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setConsultTarget(appt);
                                setRxStatus(
                                  appt.status === "completed"
                                    ? "completed"
                                    : "completed"
                                );
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-teal-700"
                            >
                              <FileText className="h-3.5 w-3.5" /> Consult &amp;
                              Rx
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {user.role === "operator" && activeTab === "credentials" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">
                    Specialist Credentials &amp; Verification
                  </h1>
                  <p className="text-xs text-slate-500">
                    Your BMDC registration and clinical profile details.
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  VERIFIED
                </span>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 text-xs">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-slate-400">Specialty / Department</p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {user.specialty || user.department || "General Medicine"}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-slate-400">Clinic Affiliation</p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {user.clinic || "CareSync Telehealth Hub"}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-slate-400">BMDC Registration</p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {user.bmdcNumber || "BMDC-A-42810"}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-slate-400">Consultation Fee</p>
                  <p className="mt-1 font-semibold text-slate-900">
                    ৳{user.fee || 1000}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ================= ADMIN TABS ================= */}
          {user.role === "admin" && activeTab === "analytics" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  CareSync Admin Dashboard
                </h1>
                <p className="text-xs text-slate-500">
                  Overview of platform clinical operations, bookings, and
                  financial analytics.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[11px] font-semibold uppercase">
                      Total Revenue
                    </span>
                    <DollarSign className="h-4 w-4 text-emerald-600" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900">
                    ৳
                    {(
                      adminAnalytics?.bookingStats.totalRevenue || 0
                    ).toLocaleString()}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[11px] font-semibold uppercase">
                      Total Bookings
                    </span>
                    <Activity className="h-4 w-4 text-teal-600" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900">
                    {adminAnalytics?.bookingStats.totalAppointments || 0}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[11px] font-semibold uppercase">
                      Active Users
                    </span>
                    <Users className="h-4 w-4 text-indigo-600" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900">
                    {totalUsersCount}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[11px] font-semibold uppercase">
                      Verified Specialists
                    </span>
                    <ShieldCheck className="h-4 w-4 text-amber-500" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900">
                    {doctorsList.length}
                  </p>
                </div>
              </div>

              {/* Revenue by Specialty Bars */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-base font-bold text-slate-900">
                  Consultations &amp; Revenue by Specialty
                </h2>
                <div className="mt-4 space-y-3">
                  {(adminAnalytics?.revenueBySpecialty || []).length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No specialty revenue data yet.
                    </p>
                  ) : (
                    adminAnalytics!.revenueBySpecialty.map((item) => (
                      <div key={item._id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800">
                            {item._id}
                          </span>
                          <span className="text-slate-600">
                            {item.bookings} bookings •{" "}
                            <strong className="text-slate-900">
                              ৳{item.revenue.toLocaleString()}
                            </strong>
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-teal-600"
                            style={{
                              width: `${Math.min(100, Math.max(15, item.bookings * 25))}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {user.role === "admin" && activeTab === "users" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h1 className="text-xl font-bold text-slate-900">All Users</h1>
              <p className="text-xs text-slate-500">
                Manage registered accounts, roles, and access status in
                CareSync.
              </p>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-400">
                    <tr>
                      <th className="py-3 pr-4">Name</th>
                      <th className="py-3 pr-4">Role</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {allUsers.map((u) => (
                      <tr key={u._id}>
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-slate-900">
                            {u.name}
                          </p>
                          <p className="text-[11px] text-slate-500">{u.email}</p>
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              u.role === "admin"
                                ? "bg-purple-100 text-purple-700"
                                : u.role === "operator"
                                  ? "bg-teal-100 text-teal-700"
                                  : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              u.status === "SUSPENDED"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {u.status || "ACTIVE"}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingUser(u);
                              setEditRole(u.role);
                              setEditStatus(u.status || "ACTIVE");
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-teal-500 hover:text-teal-700"
                          >
                            <Edit3 className="h-3 w-3" /> Update
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {user.role === "admin" && activeTab === "doctors" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h1 className="text-xl font-bold text-slate-900">
                Doctor Verification
              </h1>
              <p className="text-xs text-slate-500">
                Inspect submitted medical credentials, approve listings, or
                suspend accounts.
              </p>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-400">
                    <tr>
                      <th className="py-3 pr-4">Specialist</th>
                      <th className="py-3 pr-4">Department &amp; Clinic</th>
                      <th className="py-3 pr-4">Fee</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {doctorsList.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 text-center text-slate-500"
                        >
                          No specialists found.
                        </td>
                      </tr>
                    ) : (
                      doctorsList.map((doc) => {
                        const isSuspended = doc.status === "SUSPENDED";
                        return (
                          <tr key={doc._id}>
                            <td className="py-3 pr-4">
                              <p className="font-semibold text-slate-900">
                                {doc.name}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {doc.email}
                              </p>
                            </td>
                            <td className="py-3 pr-4 text-slate-600">
                              <p className="font-medium text-slate-800">
                                {doc.specialty || "General Medicine"}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {doc.clinic || "CareSync Hub"}
                              </p>
                            </td>
                            <td className="py-3 pr-4 font-bold text-slate-900">
                              ৳{doc.fee || 500}
                            </td>
                            <td className="py-3 pr-4">
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  isSuspended
                                    ? "bg-rose-100 text-rose-700"
                                    : "bg-emerald-100 text-emerald-700"
                                }`}
                              >
                                {isSuspended ? "SUSPENDED" : "VERIFIED"}
                              </span>
                            </td>
                            <td className="py-3 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleDoctorStatus(doc._id)
                                }
                                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                  isSuspended
                                    ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                    : "bg-rose-50 text-rose-600 hover:bg-rose-100"
                                }`}
                              >
                                {isSuspended ? "Reactivate" : "Suspend"}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {user.role === "admin" && activeTab === "departments" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">
                    Medical Departments
                  </h1>
                  <p className="text-xs text-slate-500">
                    Manage clinical specialties and platform categories.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDeptModal(true)}
                  className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                >
                  <Plus className="h-4 w-4" /> Add Department
                </button>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-400">
                    <tr>
                      <th className="py-3 pr-4">Department</th>
                      <th className="py-3 pr-4">Description</th>
                      <th className="py-3 pr-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {departments.map((dept) => (
                      <tr key={dept.id}>
                        <td className="py-3 pr-4 font-semibold text-slate-900">
                          {dept.name}
                        </td>
                        <td className="py-3 pr-4 text-slate-600">
                          {dept.description}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            {dept.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {user.role === "admin" &&
            (activeTab === "bookings" || activeTab === "transactions") && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h1 className="text-xl font-bold text-slate-900">
                  {activeTab === "bookings"
                    ? "All System Bookings"
                    : "Transaction Audit"}
                </h1>
                <p className="text-xs text-slate-500">
                  {activeTab === "bookings"
                    ? "Monitor every patient appointment across all clinics and specialists."
                    : "Monitor all SSLCommerz payment records and settlement statuses."}
                </p>

                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-600">
                  Total Recorded Appointments:{" "}
                  <strong className="text-slate-900">
                    {adminAnalytics?.bookingStats.totalAppointments || 0}
                  </strong>{" "}
                  • Settled Revenue:{" "}
                  <strong className="text-emerald-700">
                    ৳
                    {(
                      adminAnalytics?.bookingStats.totalRevenue || 0
                    ).toLocaleString()}
                  </strong>
                </div>
              </div>
            )}
        </main>
      </div>

      {/* ================= MODALS ================= */}

      {/* Operator: Add Slot Modal */}
      {showSlotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCreateSlot}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Add New Consultation Slot
              </h2>
              <button
                type="button"
                onClick={() => setShowSlotModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Date</label>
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
                  <label className="font-semibold text-slate-700">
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
                  <label className="font-semibold text-slate-700">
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
                  <label className="font-semibold text-slate-700">
                    Fee (BDT)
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
                  <label className="font-semibold text-slate-700">Mode</label>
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
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSlotModal(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creatingSlot}
                className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
              >
                {creatingSlot ? "Publishing..." : "Publish Time Slot"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Operator: Consultation Console & Rx Modal */}
      {consultTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSaveRx}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Consultation Console — {consultTarget.patientName}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {consultTarget.date} • {consultTarget.startTime} •{" "}
                  {consultTarget.mode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConsultTarget(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 text-slate-600">
                <strong>Symptoms:</strong>{" "}
                {consultTarget.symptoms || "Not specified"}
              </div>

              <div className="grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="font-semibold text-slate-700">
                    Consultation Progress
                  </label>
                  <select
                    value={rxStatus}
                    onChange={(e) => setRxStatus(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  >
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <label className="mt-4 flex items-center gap-2 font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={rxAttendance}
                    onChange={(e) => setRxAttendance(e.target.checked)}
                    className="rounded border-slate-300 text-teal-600"
                  />
                  Mark Patient Attendance Present
                </label>
              </div>

              <div>
                <label className="font-semibold text-slate-700">
                  Clinical Diagnosis
                </label>
                <input
                  type="text"
                  value={rxDiagnosis}
                  onChange={(e) => setRxDiagnosis(e.target.value)}
                  placeholder="Primary diagnosis for digital prescription"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">
                    Medicine
                  </label>
                  <input
                    type="text"
                    value={rxMedicine}
                    onChange={(e) => setRxMedicine(e.target.value)}
                    placeholder="e.g. Paracetamol 500mg"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Dosage</label>
                  <input
                    type="text"
                    value={rxDosage}
                    onChange={(e) => setRxDosage(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">
                    Frequency
                  </label>
                  <input
                    type="text"
                    value={rxFrequency}
                    onChange={(e) => setRxFrequency(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">
                    Duration
                  </label>
                  <input
                    type="text"
                    value={rxDuration}
                    onChange={(e) => setRxDuration(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700">
                  Consultation Notes &amp; Advice
                </label>
                <textarea
                  rows={2}
                  value={rxNotes}
                  onChange={(e) => setRxNotes(e.target.value)}
                  placeholder="Follow-up instructions, lab recommendations..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConsultTarget(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingRx}
                className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
              >
                {savingRx ? "Saving..." : "Save Progress & Issue Rx"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Admin: Update User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSaveUserUpdate}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Update User — {editingUser.name}
              </h2>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Role</label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as UserRole)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="patient">USER (Patient)</option>
                  <option value="operator">OPERATOR (Specialist)</option>
                  <option value="admin">ADMIN</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700">
                  Account Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="SUSPENDED">SUSPENDED</option>
                </select>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Admin: Add Department Modal */}
      {showDeptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleAddDepartment}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Add Medical Department
              </h2>
              <button
                type="button"
                onClick={() => setShowDeptModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700">
                  Department Name
                </label>
                <input
                  type="text"
                  required
                  value={newDeptName}
                  onChange={(e) => setNewDeptName(e.target.value)}
                  placeholder="e.g. Endocrinology"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={newDeptDesc}
                  onChange={(e) => setNewDeptDesc(e.target.value)}
                  placeholder="Scope of care and clinical conditions..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDeptModal(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
              >
                Create Department
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}