"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Loader2,
  Upload,
  UserPlus,
  Stethoscope,
  User,
} from "lucide-react";
import { signUp } from "@/lib/auth-client";
import { apiRequest, setStoredToken } from "@/lib/api";
import { toast } from "sonner";

const departments = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
  "Orthopedics",
  "General Medicine",
  "Gynecology",
  "ENT",
];

export default function RegisterPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [role, setRole] = useState<"patient" | "operator">("patient");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  // Specialist credentials (shown when role === "operator")
  const [department, setDepartment] = useState("Cardiology");
  const [specialtyTitle, setSpecialtyTitle] = useState("");
  const [bmdcNumber, setBmdcNumber] = useState("");
  const [fee, setFee] = useState("1000");
  const [clinic, setClinic] = useState("");
  const [city, setCity] = useState("Dhaka");

  const [loading, setLoading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
        setImageUrl(data.data.url);
        toast.success("Profile photo uploaded via ImgBB!");
      } else {
        toast.error("Failed to upload image to ImgBB");
      }
    } catch {
      toast.error("Image upload failed");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        image: imageUrl.trim() || undefined,
      });

      if (error) {
        toast.error(error.message || "Registration failed");
        setLoading(false);
        return;
      }

      // MongoDB-তে ইউজার রোল ও প্রোফাইল তথ্যসহ সেভ করা এবং JWT টোকেন নেওয়া
      const payload: Record<string, unknown> = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role,
        phone: phone.trim() || undefined,
        image: imageUrl.trim() || undefined,
      };

      if (role === "operator") {
        payload.department = department;
        payload.specialty = specialtyTitle.trim() || department;
        payload.bmdcNumber = bmdcNumber.trim() || undefined;
        payload.fee = Number(fee) || 1000;
        payload.consultationFee = Number(fee) || 1000;
        payload.clinic = clinic.trim() || "CareSync Partner Clinic";
        payload.location = city.trim() || "Dhaka";
      }

      const jwtRes = await apiRequest("/auth/jwt", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (jwtRes?.token) {
        setStoredToken(jwtRes.token);
      }

      toast.success("Account created successfully!");
      router.push("/dashboard");
      router.refresh();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to create account.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center bg-slate-50/70 px-4 py-10">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {/* Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <Activity className="h-6 w-6" />
          </div>
          <h1 className="mt-3.5 text-2xl font-bold text-slate-900">
            Create your CareSync Account
          </h1>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
            Register as a Patient to book verified specialists, or as a
            Doctor/Operator to manage consultations.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {/* Role Toggle Cards */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole("patient")}
              className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                role === "patient"
                  ? "border-teal-600 bg-teal-50/70 ring-1 ring-teal-600"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <User className="h-3.5 w-3.5 text-teal-600" />
                Patient (User)
              </span>
              <span className="mt-0.5 text-[11px] text-slate-500">
                Book consultations &amp; AI triage
              </span>
            </button>

            <button
              type="button"
              onClick={() => setRole("operator")}
              className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                role === "operator"
                  ? "border-teal-600 bg-teal-50/70 ring-1 ring-teal-600"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <Stethoscope className="h-3.5 w-3.5 text-teal-600" />
                Doctor / Specialist
              </span>
              <span className="mt-0.5 text-[11px] text-slate-500">
                Publish slots &amp; manage queue
              </span>
            </button>
          </div>

          {/* Core Info Grid */}
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dr. / Patient Name"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Password <span className="text-rose-500">*</span>
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars (A-Z & a-z)"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+88017..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
              />
            </div>
          </div>

          {/* Profile Image URL + ImgBB Upload */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Profile Image URL (or Upload via ImgBB)
            </label>
            <div className="mt-1 flex gap-2">
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://i.ibb.co/..."
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
              />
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
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-teal-500 hover:bg-teal-50 hover:text-teal-700 disabled:opacity-60 transition-colors"
              >
                {uploadingImage ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                Upload
              </button>
            </div>
          </div>

          {/* Conditional Specialist Credentials */}
          {role === "operator" && (
            <div className="rounded-xl border border-teal-100 bg-teal-50/40 p-4 space-y-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                Specialist Credentials
              </p>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Department
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                  >
                    {departments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Specialty Title
                  </label>
                  <input
                    type="text"
                    value={specialtyTitle}
                    onChange={(e) => setSpecialtyTitle(e.target.value)}
                    placeholder="e.g. Consultant Cardiologist"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    BMDC / License Number
                  </label>
                  <input
                    type="text"
                    value={bmdcNumber}
                    onChange={(e) => setBmdcNumber(e.target.value)}
                    placeholder="BMDC-A-12345"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Consultation Fee (BDT)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={fee}
                    onChange={(e) => setFee(e.target.value)}
                    placeholder="1000"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Clinic Affiliation
                  </label>
                  <input
                    type="text"
                    value={clinic}
                    onChange={(e) => setClinic(e.target.value)}
                    placeholder="Clinic or Hospital Name"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Dhaka"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:opacity-60 transition-colors"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-600">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-teal-700 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}