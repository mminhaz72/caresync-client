"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

interface UserProfile {
  name?: string;
  email?: string;
  phone?: string;
  bio?: string;
  image?: string | null;
  role?: string | null;
}

function normalizeRole(
  raw?: string | null
): "admin" | "operator" | "doctor" | "patient" | null {
  const value = String(raw ?? "").trim().toLowerCase();
  if (value === "admin") return "admin";
  if (value === "operator") return "operator";
  if (value === "doctor") return "doctor";
  if (value === "patient") return "patient";
  return null;
}

function RoleBadge({ role }: { role: ReturnType<typeof normalizeRole> }) {
  if (!role) return null;

  if (role === "admin") {
    return (
      <span className="mt-1 inline-flex w-fit items-center rounded-md bg-purple-100 px-2 py-0.5 text-xs font-semibold text-purple-700">
        ADMIN
      </span>
    );
  }

  if (role === "operator" || role === "doctor") {
    return (
      <span className="mt-1 inline-flex w-fit items-center rounded-md bg-teal-100 px-2 py-0.5 text-xs font-semibold text-teal-700">
        OPERATOR
      </span>
    );
  }

  return (
    <span className="mt-1 inline-flex w-fit items-center rounded-md bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
      PATIENT
    </span>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { data: session, isPending } = useSession();

  const sessionUser = session?.user as
    | {
        name?: string;
        email?: string;
        image?: string | null;
        role?: string | null;
      }
    | undefined;

  const [profile, setProfile] = useState<UserProfile>({
    name: "",
    email: "",
    phone: "",
    bio: "",
    image: null,
    role: null,
  });
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      const email = sessionUser?.email;
      if (!email) return;

      setProfile((prev) => ({
        ...prev,
        name: prev.name || sessionUser?.name || "",
        email,
        image: prev.image ?? sessionUser?.image ?? null,
        role: prev.role ?? sessionUser?.role ?? null,
      }));

      try {
        const res = await apiRequest("/auth/me");
        const data = res?.user;
        if (!active || !data) return;

        setProfile((prev) => ({
          ...prev,
          name: data.name ?? prev.name ?? sessionUser?.name ?? "",
          email: data.email ?? email,
          phone: data.phone ?? prev.phone ?? "",
          bio: data.bio ?? prev.bio ?? "",
          image: data.image ?? prev.image ?? sessionUser?.image ?? null,
          role: data.role ?? prev.role ?? sessionUser?.role ?? null,
        }));
      } catch {
        // Keep session values if backend fetch fails
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, [
    sessionUser?.email,
    sessionUser?.name,
    sessionUser?.image,
    sessionUser?.role,
  ]);

  const effectiveRole = normalizeRole(profile.role ?? sessionUser?.role ?? null);
  const displayName = profile.name || sessionUser?.name || "User";
  const displayEmail = profile.email || sessionUser?.email || "";
  const avatarLetter = (displayName || displayEmail || "U")
    .charAt(0)
    .toUpperCase();

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      toast.error(
        "ImgBB API key not configured. Please paste an image URL directly."
      );
      return;
    }

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data?.success && data?.data?.url) {
        setProfile((prev) => ({ ...prev, image: data.data.url }));
        toast.success("Photo uploaded! Click Save Changes to apply.");
      } else {
        toast.error("Failed to upload image to ImgBB");
      }
    } catch {
      toast.error("Image upload failed");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!displayEmail) return;

    try {
      setSaving(true);
      const res = await apiRequest("/auth/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: profile.name,
          phone: profile.phone,
          bio: profile.bio,
          image: (profile.image || "").trim(),
        }),
      });

      if (res?.user) {
        setProfile((prev) => ({
          ...prev,
          name: res.user.name ?? prev.name,
          phone: res.user.phone ?? prev.phone,
          bio: res.user.bio ?? prev.bio,
          image: res.user.image ?? "",
        }));
      }

      toast.success("Profile updated successfully!");
      router.refresh();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to save profile changes";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  if (isPending) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10">
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />
      </main>
    );
  }

  if (!sessionUser) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
          <p className="text-sm text-slate-600">
            Please log in to view your profile.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="text-sm text-slate-500">
          Manage your personal details, bio, and profile picture.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-4">
            {profile.image ? (
              <img
                src={profile.image}
                alt={displayName}
                className="h-16 w-16 rounded-full border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-700 text-xl font-bold text-white">
                {avatarLetter}
              </div>
            )}

            <div className="flex flex-col">
              <span className="text-base font-semibold text-slate-900">
                {displayName}
              </span>
              <span className="text-sm text-slate-500">{displayEmail}</span>
              <RoleBadge role={effectiveRole} />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingImage}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-teal-500 hover:bg-teal-50 hover:text-teal-700 disabled:opacity-60"
            >
              {uploadingImage ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              {uploadingImage ? "Uploading..." : "Upload Photo"}
            </button>

            {profile.image && (
              <button
                type="button"
                onClick={() => setProfile((p) => ({ ...p, image: "" }))}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Profile Photo URL (or use Upload Photo above)
            </label>
            <input
              type="url"
              placeholder="https://i.ibb.co/..."
              value={profile.image || ""}
              onChange={(e) =>
                setProfile((p) => ({ ...p, image: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Full Name
            </label>
            <input
              type="text"
              value={profile.name || ""}
              onChange={(e) =>
                setProfile((p) => ({ ...p, name: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Email Address
            </label>
            <input
              type="email"
              value={displayEmail}
              disabled
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Phone Number
            </label>
            <input
              type="text"
              placeholder="+880 17XX-XXXXXX"
              value={profile.phone || ""}
              onChange={(e) =>
                setProfile((p) => ({ ...p, phone: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Short Bio / Medical Notes
            </label>
            <textarea
              rows={4}
              placeholder="Tell us a little about yourself, your specialty, or health preferences..."
              value={profile.bio || ""}
              onChange={(e) =>
                setProfile((p) => ({ ...p, bio: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={saving || uploadingImage}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </main>
  );
}