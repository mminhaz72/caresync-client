"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import {
  Stethoscope,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Bot,
  CalendarCheck,
  UserCog,
  ChevronDown,
} from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";
import { removeStoredToken } from "@/lib/api";
import { toast } from "sonner";

type NormalizedRole = "admin" | "operator" | "doctor" | "patient" | null;

function normalizeRole(raw?: string | null): NormalizedRole {
  const val = String(raw ?? "").trim().toLowerCase();
  if (val === "admin") return "admin";
  if (val === "operator") return "operator";
  if (val === "doctor") return "doctor";
  if (val === "patient") return "patient";
  return null;
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [dbRole, setDbRole] = useState<NormalizedRole>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const user = session?.user as
    | { name?: string; email?: string; image?: string | null; role?: string }
    | undefined;

  const sessionRole = normalizeRole(user?.role);
  const userRole: NormalizedRole = dbRole ?? sessionRole;

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/doctors", label: "Find Specialists" },
    { href: "/#departments", label: "Clinics & Departments" },
    { href: "/#how-it-works", label: "How It Works" },
    { href: "/ai-assistant", label: "AI Health Assistant", icon: Bot },
  ];

  // Sync actual role from MongoDB users/user collection so stale session role doesn't show PATIENT
  useEffect(() => {
    let active = true;

    async function syncRole() {
      if (!user?.email) {
        if (active) setDbRole(null);
        return;
      }

      try {
        const res = await fetch(
          `/api/users/me?email=${encodeURIComponent(user.email)}`,
          { cache: "no-store", credentials: "include" }
        );
        if (!res.ok) return;
        const data = await res.json();
        const resolved = normalizeRole(data?.role);
        if (active && resolved) {
          setDbRole(resolved);
        }
      } catch {
        // Ignore transient network errors and keep sessionRole
      }
    }

    syncRole();
    return () => {
      active = false;
    };
  }, [user?.email, pathname]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await signOut();
      removeStoredToken();
      setDbRole(null);
      setDropdownOpen(false);
      setMobileOpen(false);
      toast.success("Logged out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to logout");
    }
  };

  const getRoleBadgeStyle = (role: Exclude<NormalizedRole, null>) => {
    if (role === "admin") return "bg-purple-100 text-purple-700";
    if (role === "operator" || role === "doctor")
      return "bg-teal-100 text-teal-700";
    return "bg-blue-100 text-blue-700";
  };

  const getRoleLabel = (role: Exclude<NormalizedRole, null>) => {
    if (role === "admin") return "ADMIN";
    if (role === "operator" || role === "doctor") return "OPERATOR";
    return "PATIENT";
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-bold text-teal-700"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
            <Stethoscope className="h-5 w-5" />
          </div>
          <span>
            Care<span className="text-slate-900">Sync</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-5 lg:flex">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-teal-700"
                    : "text-slate-600 hover:text-teal-600"
                }`}
              >
                {link.icon && <link.icon className="h-4 w-4" />}
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Auth Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 hover:border-teal-300 hover:bg-slate-50 transition-colors"
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name || "User"}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-600 text-sm font-semibold text-white">
                    {(user.name || user.email || "U").charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="flex flex-col items-start text-left leading-tight">
                  <span className="max-w-[120px] truncate text-sm font-semibold text-slate-800">
                    {user.name || "User"}
                  </span>
                  {userRole && (
                    <span
                      className={`mt-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${getRoleBadgeStyle(
                        userRole
                      )}`}
                    >
                      {getRoleLabel(userRole)}
                    </span>
                  )}
                </div>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {user.email}
                    </p>
                  </div>

                  <div className="py-1">
                    <Link
                      href="/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </Link>
                    <Link
                      href="/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                    >
                      <CalendarCheck className="h-4 w-4" />
                      {userRole === "operator" || userRole === "doctor"
                        ? "Schedule Queue"
                        : "My Appointments"}
                    </Link>
                    <Link
                      href="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                    >
                      <UserCog className="h-4 w-4" />
                      Profile Settings
                    </Link>
                  </div>

                  <div className="border-t border-slate-100 pt-1">
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-teal-700 transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-700"
              >
                {link.label}
              </Link>
            ))}
            <hr className="my-1 border-slate-200" />
            {user ? (
              <>
                <div className="flex items-center gap-2.5 px-3 py-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-600 text-sm font-semibold text-white">
                    {(user.name || "U").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {user.name}
                    </p>
                    {userRole && (
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${getRoleBadgeStyle(
                          userRole
                        )}`}
                      >
                        {getRoleLabel(userRole)}
                      </span>
                    )}
                  </div>
                </div>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-teal-50 px-3 py-2 text-sm font-medium text-teal-700"
                >
                  Dashboard
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Profile Settings
                </Link>
                <button
                  onClick={handleLogout}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-teal-600 px-3 py-2 text-center text-sm font-medium text-white"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}