"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
} from "recharts";
import {
  DollarSign,
  Calendar,
  CheckCircle2,
  Clock,
  Activity,
  Users,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

interface OperatorAnalyticsProps {
  analytics: {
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
  } | null;
  appointments: {
    date: string;
    fee: number;
    status: string;
  }[];
  doctorName: string;
}

interface AdminAnalyticsProps {
  analytics: {
    roleCounts: { _id: string; count: number }[];
    bookingStats: {
      totalAppointments: number;
      totalRevenue: number;
      completedCount: number;
    };
    revenueBySpecialty: { _id: string; bookings: number; revenue: number }[];
  } | null;
  totalUsersCount: number;
  verifiedSpecialistsCount: number;
}

const DONUT_COLORS = ["#10b981", "#0ea5e9", "#f43f5e", "#f59e0b"];
const ROLE_COLORS = ["#0d9488", "#6366f1", "#f59e0b"];

/* =========================================================
   1. OPERATOR (DOCTOR) ANALYTICS VIEW
========================================================= */
export function OperatorAnalyticsView({
  analytics,
  appointments,
  doctorName,
}: OperatorAnalyticsProps) {
  const totalRevenue = analytics?.summary.totalRevenue || 0;
  const totalAppointments = analytics?.summary.totalAppointments || 0;
  const completedCount = analytics?.summary.completedCount || 0;
  const confirmedCount = analytics?.summary.confirmedCount || 0;
  const cancelledCount = analytics?.summary.cancelledCount || 0;
  const availableSlots = analytics?.slots.availableSlots || 0;

  // Donut data: Consultation Progress
  const progressData = [
    { name: "Completed", value: completedCount },
    { name: "Confirmed", value: confirmedCount },
    { name: "Cancelled", value: cancelledCount },
  ].filter((d) => d.value > 0);

  // Monthly Revenue Trend from appointments
  const monthlyMap: Record<string, { month: string; revenue: number; count: number }> = {};
  appointments.forEach((appt) => {
    const key = appt.date ? appt.date.slice(0, 7) : "Other";
    if (!monthlyMap[key]) {
      monthlyMap[key] = { month: key, revenue: 0, count: 0 };
    }
    if (appt.status !== "cancelled") {
      monthlyMap[key].revenue += Number(appt.fee) || 0;
    }
    monthlyMap[key].count += 1;
  });

  const monthlyData = Object.values(monthlyMap).sort((a, b) =>
    a.month.localeCompare(b.month)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Specialist Analytics &amp; Earnings
        </h1>
        <p className="text-xs text-slate-500">
          Real-time consultation performance and revenue overview for {doctorName}.
        </p>
      </div>

      {/* 4 Colorful KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <DollarSign className="h-4 w-4" />
            </div>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
              Verified
            </span>
          </div>
          <p className="mt-3 text-[11px] font-medium text-slate-500">Total Revenue</p>
          <p className="mt-0.5 text-2xl font-extrabold text-slate-900">
            ৳{totalRevenue.toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <Calendar className="h-4 w-4" />
            </div>
            <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-700">
              Total
            </span>
          </div>
          <p className="mt-3 text-[11px] font-medium text-slate-500">Total Appointments</p>
          <p className="mt-0.5 text-2xl font-extrabold text-slate-900">
            {totalAppointments}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
              Done
            </span>
          </div>
          <p className="mt-3 text-[11px] font-medium text-slate-500">Completed Consultations</p>
          <p className="mt-0.5 text-2xl font-extrabold text-slate-900">
            {completedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock className="h-4 w-4" />
            </div>
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
              Available
            </span>
          </div>
          <p className="mt-3 text-[11px] font-medium text-slate-500">Open Time Slots</p>
          <p className="mt-0.5 text-2xl font-extrabold text-slate-900">
            {availableSlots}
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Donut Chart: Consultation Progress */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Consultation Progress</h2>
            <Activity className="h-4 w-4 text-slate-400" />
          </div>

          {progressData.length === 0 ? (
            <div className="flex h-60 items-center justify-center text-xs text-slate-400">
              No consultation data yet.
            </div>
          ) : (
            <div className="relative mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={progressData}
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={88}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {progressData.map((_, idx) => (
                      <Cell key={idx} fill={DONUT_COLORS[idx % DONUT_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Center Stat */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-slate-900">
                  {totalAppointments}
                </span>
                <span className="text-[10px] font-medium uppercase text-slate-400">
                  Total
                </span>
              </div>
            </div>
          )}

          {/* Legend */}
          <div className="mt-2 flex flex-wrap justify-center gap-4 text-xs">
            {progressData.map((item, idx) => (
              <div key={item.name} className="flex items-center gap-1.5 text-slate-600">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length] }}
                />
                <span>
                  {item.name}: <strong className="text-slate-900">{item.value}</strong>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Gradient Area Chart: Monthly Revenue */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Monthly Appointment Revenue
            </h2>
            <TrendingUp className="h-4 w-4 text-teal-600" />
          </div>

          {monthlyData.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-xs text-slate-400">
              No monthly revenue records yet.
            </div>
          ) : (
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0d9488" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#0d9488" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(val) => [`৳${Number(val).toLocaleString()}`, "Revenue"]}
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#0d9488"
                    strokeWidth={2.5}
                    fill="url(#revenueGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   2. ADMIN ANALYTICS VIEW
========================================================= */
export function AdminAnalyticsView({
  analytics,
  totalUsersCount,
  verifiedSpecialistsCount,
}: AdminAnalyticsProps) {
  const totalRevenue = analytics?.bookingStats.totalRevenue || 0;
  const totalBookings = analytics?.bookingStats.totalAppointments || 0;
  const completedCount = analytics?.bookingStats.completedCount || 0;
  const specialties = analytics?.revenueBySpecialty || [];

  // Role Distribution Donut
  const roleData = (analytics?.roleCounts || []).map((r) => ({
    name: r._id === "operator" ? "Specialists" : r._id.charAt(0).toUpperCase() + r._id.slice(1) + "s",
    value: r.count,
  }));

  // Specialty Bar Data
  const specialtyChartData = specialties.map((s) => ({
    name: s._id.length > 14 ? s._id.slice(0, 14) + "…" : s._id,
    fullName: s._id,
    revenue: s.revenue,
    bookings: s.bookings,
  }));

  const maxBookings = Math.max(1, ...specialties.map((s) => s.bookings));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          CareSync Admin Dashboard
        </h1>
        <p className="text-xs text-slate-500">
          Overview of platform clinical operations, bookings, and financial analytics.
        </p>
      </div>

      {/* 4 Colorful KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <DollarSign className="h-4 w-4" />
            </div>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
              SSLCommerz
            </span>
          </div>
          <p className="mt-3 text-[11px] font-medium text-slate-500">Total Revenue</p>
          <p className="mt-0.5 text-2xl font-extrabold text-slate-900">
            ৳{totalRevenue.toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <Activity className="h-4 w-4" />
            </div>
            <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-700">
              Live
            </span>
          </div>
          <p className="mt-3 text-[11px] font-medium text-slate-500">Total Bookings</p>
          <p className="mt-0.5 text-2xl font-extrabold text-slate-900">
            {totalBookings}
          </p>
          <p className="mt-1 text-[10px] text-slate-400">
            {completedCount} completed
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Users className="h-4 w-4" />
            </div>
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
              Accounts
            </span>
          </div>
          <p className="mt-3 text-[11px] font-medium text-slate-500">Active Users</p>
          <p className="mt-0.5 text-2xl font-extrabold text-slate-900">
            {totalUsersCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
              Verified
            </span>
          </div>
          <p className="mt-3 text-[11px] font-medium text-slate-500">Verified Specialists</p>
          <p className="mt-0.5 text-2xl font-extrabold text-slate-900">
            {verifiedSpecialistsCount}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Donut Chart: User Distribution */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Platform User Breakdown</h2>
            <Users className="h-4 w-4 text-slate-400" />
          </div>

          {roleData.length === 0 ? (
            <div className="flex h-60 items-center justify-center text-xs text-slate-400">
              No user data available.
            </div>
          ) : (
            <div className="relative mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={roleData}
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={88}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {roleData.map((_, idx) => (
                      <Cell key={idx} fill={ROLE_COLORS[idx % ROLE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-slate-900">
                  {totalUsersCount}
                </span>
                <span className="text-[10px] font-medium uppercase text-slate-400">
                  Users
                </span>
              </div>
            </div>
          )}

          <div className="mt-2 flex flex-wrap justify-center gap-4 text-xs">
            {roleData.map((item, idx) => (
              <div key={item.name} className="flex items-center gap-1.5 text-slate-600">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: ROLE_COLORS[idx % ROLE_COLORS.length] }}
                />
                <span>
                  {item.name}: <strong className="text-slate-900">{item.value}</strong>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Rounded Bar Chart: Revenue by Specialty */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Revenue by Specialty (BDT)</h2>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </div>

          {specialtyChartData.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-xs text-slate-400">
              No specialty revenue data yet.
            </div>
          ) : (
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={specialtyChartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(val) => [`৳${Number(val).toLocaleString()}`, "Revenue"]}
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="revenue" fill="#0d9488" radius={[8, 8, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Consultations & Revenue by Specialty Progress Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900">
          Consultations &amp; Revenue by Specialty
        </h2>
        <div className="mt-4 space-y-3.5">
          {specialties.length === 0 ? (
            <p className="text-xs text-slate-500">No specialty revenue data yet.</p>
          ) : (
            specialties.map((item) => {
              const pct = Math.max(12, Math.round((item.bookings / maxBookings) * 100));
              return (
                <div key={item._id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{item._id}</span>
                    <span className="text-slate-500">
                      {item.bookings} bookings •{" "}
                      <strong className="text-slate-900">
                        ৳{item.revenue.toLocaleString()}
                      </strong>
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}