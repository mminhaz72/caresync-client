"use client";

import {
  useEffect,
  useState,
  useCallback,
  useMemo,
  useSyncExternalStore,
  Suspense,
} from "react";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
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

type FilterKey =
  | "search"
  | "department"
  | "location"
  | "minFee"
  | "maxFee"
  | "sortBy";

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

function getSavedRawSnapshot(): string {
  if (typeof window === "undefined") return "[]";
  try {
    return localStorage.getItem(SAVED_SPECIALISTS_KEY) || "[]";
  } catch {
    return "[]";
  }
}

function getSavedServerSnapshot(): string {
  return "[]";
}

async function fetchDoctorsData(params: {
  search: string;
  department: string;
  location: string;
  minFee: string;
  maxFee: string;
  sortBy: string;
  page: number;
}): Promise<{ list: Doctor[]; pagination: Pagination }> {
  const query = new URLSearchParams();
  if (params.search.trim()) query.set("search", params.search.trim());
  if (params.department !== "All") query.set("department", params.department);
  if (params.location.trim()) query.set("location", params.location.trim());
  if (params.minFee) query.set("minFee", params.minFee);
  if (params.maxFee) query.set("maxFee", params.maxFee);
  query.set("sortBy", params.sortBy);
  query.set("page", String(params.page));
  query.set("limit", "9");

  const res = await apiRequest(`/doctors?${query.toString()}`);
  let list: Doctor[] = Array.isArray(res)
    ? res
    : res.data || res.doctors || [];

  if (params.minFee) {
    const minVal = Number(params.minFee);
    list = list.filter((d) => (d.consultationFee ?? d.fee ?? 0) >= minVal);
  }
  if (params.maxFee) {
    const maxVal = Number(params.maxFee);
    list = list.filter((d) => (d.consultationFee ?? d.fee ?? 0) <= maxVal);
  }

  return {
    list,
    pagination: res.pagination || {
      total: list.length,
      page: params.page,
      limit: 9,
      totalPages: 1,
    },
  };
}

function DoctorsListContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const qSearch = searchParams.get("search") || "";
  const qDept = searchParams.get("department") || "All";
  const qLoc = searchParams.get("location") || "";
  const urlKey = `${qSearch}\0${qDept}\0${qLoc}`;

  const [prevUrlKey, setPrevUrlKey] = useState(urlKey);
  const [search, setSearch] = useState(qSearch);
  const [department, setDepartment] = useState(qDept);
  const [location, setLocation] = useState(qLoc);
  const [minFee, setMinFee] = useState("");
  const [maxFee, setMaxFee] = useState("");
  const [sortBy, setSortBy] = useState("rating");
  const [page, setPage] = useState(1);

  // Back/Forward বা সরাসরি URL পরিবর্তনের সাথে state সিঙ্ক (loop এড়াতে urlKey চেকসহ)
  if (urlKey !== prevUrlKey) {
    setPrevUrlKey(urlKey);
    setSearch(qSearch);
    setDepartment(qDept);
    setLocation(qLoc);
    setPage(1);
  }

  const savedRaw = useSyncExternalStore(
    subscribeSavedSpecialists,
    getSavedRawSnapshot,
    getSavedServerSnapshot
  );

  const savedIds = useMemo<string[]>(() => {
    try {
      const parsed = JSON.parse(savedRaw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [savedRaw]);

  const toggleSaveDoctor = (doctorId: string) => {
    const exists = savedIds.includes(doctorId);
    const updated = exists
      ? savedIds.filter((id) => id !== doctorId)
      : [...savedIds, doctorId];
    try {
      localStorage.setItem(SAVED_SPECIALISTS_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event(SAVED_CHANGE_EVENT));
    } catch {
      // Ignore storage errors
    }
    toast.success(
      exists ? "Removed from saved specialists" : "Specialist bookmarked"
    );
  };

  const syncUrlParams = useCallback(
    (updates: {
      search?: string;
      department?: string;
      location?: string;
    }) => {
      const params = new URLSearchParams(searchParams.toString());

      const nextSearch = updates.search !== undefined ? updates.search : search;
      const nextDept =
        updates.department !== undefined ? updates.department : department;
      const nextLoc =
        updates.location !== undefined ? updates.location : location;

      if (nextSearch.trim()) params.set("search", nextSearch.trim());
      else params.delete("search");

      if (nextDept && nextDept !== "All") params.set("department", nextDept);
      else params.delete("department");

      if (nextLoc.trim()) params.set("location", nextLoc.trim());
      else params.delete("location");

      const queryString = params.toString();
      const nextUrl = queryString ? `${pathname}?${queryString}` : pathname;
      const currentUrl = searchParams.toString()
        ? `${pathname}?${searchParams.toString()}`
        : pathname;

      if (nextUrl !== currentUrl) {
        router.replace(nextUrl, { scroll: false });
      }
    },
    [searchParams, router, pathname, search, department, location]
  );

  useEffect(() => {
    let active = true;

    fetchDoctorsData({
      search,
      department,
      location,
      minFee,
      maxFee,
      sortBy,
      page,
    })
      .then(({ list, pagination: nextPagination }) => {
        if (!active) return;
        setDoctors(list);
        setPagination(nextPagination);
      })
      .catch((err: unknown) => {
        if (!active) return;
        const message =
          err instanceof Error ? err.message : "Failed to load specialists";
        toast.error(message);
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [search, department, location, minFee, maxFee, sortBy, page]);

  const handleFilterChange = (
    key: FilterKey,
    setter: (val: string) => void,
    value: string
  ) => {
    setter(value);
    setPage(1);
    setLoading(true);

    if (key === "search") syncUrlParams({ search: value });
    if (key === "department") syncUrlParams({ department: value });
    if (key === "location") syncUrlParams({ location: value });
  };

  const resetFilters = () => {
    const hasChanges =
      search !== "" ||
      department !== "All" ||
      location !== "" ||
      minFee !== "" ||
      maxFee !== "" ||
      sortBy !== "rating" ||
      page !== 1;

    setSearch("");
    setDepartment("All");
    setLocation("");
    setMinFee("");
    setMaxFee("");
    setSortBy("rating");
    setPage(1);
    if (hasChanges) {
      setLoading(true);
    }
    router.replace(pathname, { scroll: false });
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
                    handleFilterChange("search", setSearch, e.target.value)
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
                  handleFilterChange("department", setDepartment, e.target.value)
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
                  handleFilterChange("location", setLocation, e.target.value)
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
                onChange={(e) =>
                  handleFilterChange("minFee", setMinFee, e.target.value)
                }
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
                onChange={(e) =>
                  handleFilterChange("maxFee", setMaxFee, e.target.value)
                }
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
                    handleFilterChange("sortBy", setSortBy, e.target.value)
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
                      <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 shadow-sm">
                        {deptLabel}
                      </span>
                      {(doctor.isVerified ?? true) && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
                          <CheckCircle2 className="h-3 w-3" />
                          Verified
                        </span>
                      )}
                    </div>

                    {/* Bookmark Button */}
                    <button
                      type="button"
                      onClick={() => toggleSaveDoctor(doctor._id)}
                      aria-label="Save specialist"
                      className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm transition-colors ${
                        isSaved
                          ? "text-teal-600"
                          : "text-slate-400 hover:text-teal-600"
                      }`}
                    >
                      <Bookmark
                        className={`h-4 w-4 ${isSaved ? "fill-teal-600" : ""}`}
                      />
                    </button>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-base font-bold text-slate-900">
                            {doctor.name}
                          </h3>
                          <p className="text-xs font-medium text-teal-700">
                            {doctor.title || doctor.specialty || deptLabel}
                          </p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {doctor.rating ? doctor.rating.toFixed(1) : "4.9"}
                        </span>
                      </div>

                      <div className="mt-3 space-y-1 text-xs text-slate-500">
                        <p className="flex items-center gap-1.5">
                          <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span className="truncate">
                            {doctor.clinic || "CareSync Telehealth Hub"}
                          </span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span>
                            {doctor.location || "Dhaka"}
                            {doctor.experience
                              ? ` • ${doctor.experience} yrs exp`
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
                        href={`/doctors/${doctor._id}`}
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
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3">
            <button
              disabled={page <= 1}
              onClick={() => {
                setLoading(true);
                setPage((p) => p - 1);
              }}
              className="flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </button>
            <span className="text-sm font-medium text-slate-600">
              Page {page} of {pagination.totalPages}
            </span>
            <button
              disabled={page >= pagination.totalPages}
              onClick={() => {
                setLoading(true);
                setPage((p) => p + 1);
              }}
              className="flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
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