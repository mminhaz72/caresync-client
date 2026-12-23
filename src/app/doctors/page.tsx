"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  MapPin,
  Star,
  Stethoscope,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Loader2,
  CheckCircle2,
  Building2,
  RotateCcw,
  Bookmark,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { toast } from "sonner";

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
  experience?: number;
  fee?: number;
  consultationFee?: number;
  rating?: number;
  isVerified?: boolean;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const departments = [
  "All",
  "Cardiology",
  "Dermatology",
  "General Medicine",
  "Neurology",
  "Orthopedics",
  "Pediatrics",
  "Gynecology",
  "ENT",
];

function DoctorsListContent() {
  const searchParams = useSearchParams();

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  // Filter states initialized from URL params
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [department, setDepartment] = useState(
    searchParams.get("department") || "All"
  );
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [minFee, setMinFee] = useState("");
  const [maxFee, setMaxFee] = useState("");
  const [sortBy, setSortBy] = useState("rating");
  const [page, setPage] = useState(1);

  // Sync URL query params if user navigates from Hero/Navbar
  useEffect(() => {
    const qSearch = searchParams.get("search") || "";
    const qDept = searchParams.get("department") || "All";
    const qLoc = searchParams.get("location") || "";
    setSearch(qSearch);
    setDepartment(qDept);
    setLocation(qLoc);
    setPage(1);
  }, [searchParams]);

  // Load bookmarked doctor IDs from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("caresync_saved_specialists");
      if (stored) setSavedIds(JSON.parse(stored));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleSaveDoctor = (doctorId: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(doctorId);
      const updated = exists
        ? prev.filter((id) => id !== doctorId)
        : [...prev, doctorId];
      try {
        localStorage.setItem(
          "caresync_saved_specialists",
          JSON.stringify(updated)
        );
      } catch {
        // Ignore storage errors
      }
      toast.success(
        exists ? "Removed from saved specialists" : "Specialist bookmarked"
      );
      return updated;
    });
  };

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (department !== "All") params.set("department", department);
      if (location.trim()) params.set("location", location.trim());
      if (minFee) params.set("minFee", minFee);
      if (maxFee) params.set("maxFee", maxFee);
      params.set("sortBy", sortBy);
      params.set("page", String(page));
      params.set("limit", "9");

      const res = await apiRequest(`/doctors?${params.toString()}`);
      let list: Doctor[] = Array.isArray(res)
        ? res
        : res.data || res.doctors || [];

      // Client-side minFee/maxFee safeguard in case backend ignores minFee
      if (minFee) {
        const minVal = Number(minFee);
        list = list.filter((d) => (d.consultationFee ?? d.fee ?? 0) >= minVal);
      }
      if (maxFee) {
        const maxVal = Number(maxFee);
        list = list.filter((d) => (d.consultationFee ?? d.fee ?? 0) <= maxVal);
      }

      setDoctors(list);
      setPagination(
        res.pagination || {
          total: list.length,
          page,
          limit: 9,
          totalPages: 1,
        }
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to load specialists";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [search, department, location, minFee, maxFee, sortBy, page]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const handleFilterChange = (setter: (val: string) => void, value: string) => {
    setter(value);
    setPage(1);
  };

  const resetFilters = () => {
    setSearch("");
    setDepartment("All");
    setLocation("");
    setMinFee("");
    setMaxFee("");
    setSortBy("rating");
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-slate-50/60">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-7">
          <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-[11px] font-semibold text-teal-700">
            Verified Specialist Directory
          </span>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Find Medical Specialists
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Filter verified doctors by department, location, and consultation
            fee with live slot booking.
          </p>
        </div>

        {/* Filters Bar */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
            {/* Search */}
            <div className="lg:col-span-3">
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Search Specialist / Clinic
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) =>
                    handleFilterChange(setSearch, e.target.value)
                  }
                  placeholder="Name, specialty, clinic..."
                  className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
                />
              </div>
            </div>

            {/* Department */}
            <div className="lg:col-span-2">
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Department
              </label>
              <select
                value={department}
                onChange={(e) =>
                  handleFilterChange(setDepartment, e.target.value)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
              >
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept === "All" ? "All Departments" : dept}
                  </option>
                ))}
              </select>
            </div>

            {/* Location / City */}
            <div className="lg:col-span-2">
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Location / City
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) =>
                  handleFilterChange(setLocation, e.target.value)
                }
                placeholder="e.g. Dhaka"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600"
              />
            </div>

            {/* Min Fee */}
            <div className="lg:col-span-1">
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Min Fee
              </label>
              <input
                type="number"
                value={minFee}
                onChange={(e) => handleFilterChange(setMinFee, e.target.value)}
                placeholder="500"
                min={0}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm outline-none focus:border-teal-600"
              />
            </div>

            {/* Max Fee */}
            <div className="lg:col-span-1">
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Max Fee
              </label>
              <input
                type="number"
                value={maxFee}
                onChange={(e) => handleFilterChange(setMaxFee, e.target.value)}
                placeholder="2000"
                min={0}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm outline-none focus:border-teal-600"
              />
            </div>

            {/* Sort + Reset */}
            <div className="lg:col-span-3">
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Sort By
              </label>
              <div className="flex gap-2">
                <select
                  value={sortBy}
                  onChange={(e) =>
                    handleFilterChange(setSortBy, e.target.value)
                  }
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                >
                  <option value="rating">Top Rated</option>
                  <option value="fee_asc">Fee: Low to High</option>
                  <option value="fee_desc">Fee: High to Low</option>
                  <option value="newest">Newest</option>
                </select>
                <button
                  type="button"
                  onClick={resetFilters}
                  title="Reset all filters"
                  className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 hover:border-teal-500 hover:text-teal-700 transition-colors"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Result Summary Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-teal-600" />
            <span>
              Showing <strong className="text-slate-800">{doctors.length}</strong>{" "}
              of{" "}
              <strong className="text-slate-800">{pagination.total}</strong>{" "}
              verified specialists
            </span>
          </div>
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
          </div>
        ) : doctors.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center shadow-sm">
            <Stethoscope className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 text-base font-bold text-slate-900">
              No matching specialists found
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Try adjusting your department, city, or fee range filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-teal-500 hover:text-teal-700 transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => {
              const deptLabel =
                doctor.department || doctor.specialty || "General Medicine";
              const feeAmount = doctor.consultationFee ?? doctor.fee ?? 500;
              const isSaved = savedIds.includes(doctor._id);

              return (
                <div
                  key={doctor._id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:border-teal-300 hover:shadow-md transition-all"
                >
                  {/* Card Banner */}
                  <div className="relative h-44 w-full bg-gradient-to-br from-teal-50 to-slate-100">
                    {doctor.image ? (
                      <img
                        src={doctor.image}
                        alt={doctor.name}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-teal-600 text-2xl font-bold text-white shadow-sm">
                          {(doctor.name || "D").charAt(0).toUpperCase()}
                        </div>
                      </div>
                    )}

                    {/* Top Left Badges */}
                    <div className="absolute left-3 top-3 flex items-center gap-1.5">
                      <span className="