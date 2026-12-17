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
  ShieldCheck,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { toast } from "sonner";

interface Doctor {
  _id: string;
  name: string;
  email: string;
  image?: string;
  specialty: string;
  clinic: string;
  location: string;
  fee: number;
  rating: number;
  isVerified: boolean;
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
  "Pediatrics",
  "Neurology",
  "Orthopedics",
  "Gynecology",
  "General Medicine",
  "ENT",
];

function DoctorsListContent() {
  const searchParams = useSearchParams();
  const initialDept = searchParams.get("department") || "All";

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 8,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState(initialDept);
  const [location, setLocation] = useState("All");
  const [sortBy, setSortBy] = useState("rating");
  const [maxFee, setMaxFee] = useState("");
  const [page, setPage] = useState(1);

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (department !== "All") params.set("department", department);
      if (location !== "All") params.set("location", location);
      if (maxFee) params.set("maxFee", maxFee);
      params.set("sortBy", sortBy);
      params.set("page", String(page));
      params.set("limit", "8");

      const res = await apiRequest(`/doctors?${params.toString()}`);
      setDoctors(res.data || []);
      setPagination(
        res.pagination || { total: 0, page: 1, limit: 8, totalPages: 1 }
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to load specialists";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [search, department, location, maxFee, sortBy, page]);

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
    setLocation("All");
    setMaxFee("");
    setSortBy("rating");
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Find a Specialist</h1>
        <p className="mt-1 text-sm text-slate-600">
          Search verified doctors by specialty, location, fee, or name.
        </p>
      </div>

      {/* Filters Bar */}
      <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => handleFilterChange(setSearch, e.target.value)}
              placeholder="Search doctor name, clinic, or specialty..."
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          {/* Department */}
          <select
            value={department}
            onChange={(e) => handleFilterChange(setDepartment, e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
          >
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept === "All" ? "All Specialties" : dept}
              </option>
            ))}
          </select>

          {/* Max Fee */}
          <input
            type="number"
            value={maxFee}
            onChange={(e) => handleFilterChange(setMaxFee, e.target.value)}
            placeholder="Max Fee (৳)"
            min={0}
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
          />

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => handleFilterChange(setSortBy, e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
          >
            <option value="rating">Top Rated</option>
            <option value="fee_asc">Fee: Low to High</option>
            <option value="fee_desc">Fee: High to Low</option>
            <option value="newest">Newest</option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>
              Showing <strong>{doctors.length}</strong> of{" "}
              <strong>{pagination.total}</strong> specialists
            </span>
          </div>
          <button
            onClick={resetFilters}
            className="font-medium text-teal-700 hover:underline"
          >
            Reset filters
          </button>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
        </div>
      ) : doctors.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <Stethoscope className="mx-auto h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-lg font-semibold text-slate-900">
            No specialists found
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Try changing your search or clearing the filters.
          </p>
          <button
            onClick={resetFilters}
            className="mt-4 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {doctors.map((doctor) => (
            <div
              key={doctor._id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-teal-400 hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700 font-bold text-lg">
                  {doctor.name?.charAt(0) || "D"}
                </div>
                {doctor.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-700">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified
                  </span>
                )}
              </div>

              <h3 className="mt-4 text-base font-bold text-slate-900">
                {doctor.name}
              </h3>
              <p className="text-sm font-medium text-teal-700">
                {doctor.specialty}
              </p>

              <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                <p className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {doctor.clinic} • {doctor.location}
                </p>
                <p className="flex items-center gap-1.5">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {doctor.rating ? doctor.rating.toFixed(1) : "New"} Rating
                </p>
              </div>

              <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 mt-5">
                <div>
                  <p className="text-xs text-slate-500">Fee</p>
                  <p className="text-base font-bold text-slate-900">
                    ৳{doctor.fee}
                  </p>
                </div>
                <Link
                  href={`/doctors/${doctor._id}`}
                  className="rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700 transition-colors"
                >
                  View Slots
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <ChevronLeft className="h-4 w-4" /> Prev
          </button>
          <span className="text-sm font-medium text-slate-600">
            Page {page} of {pagination.totalPages}
          </span>
          <button
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-96 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
        </div>
      }
    >
      <DoctorsListContent />
    </Suspense>
  );
}