"use client";

import * as React from "react";
import {
  ShieldCheck,
  User,
  Users,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import { MosqueLogo, MosqueIllustration } from "./MosqueIllustration";
import type { Role } from "./navigation";
import { cn } from "@/lib/utils";

interface LoginScreenProps {
  onLogin: (role: Role) => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [role, setRole] = React.useState<Role>("admin");
  const [showPassword, setShowPassword] = React.useState(false);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-x-hidden bg-slate-100 p-4 text-slate-800 sm:p-6 lg:p-10">
      {/* Ambient background glows */}
      <div className="pointer-events-none fixed left-1/4 top-0 -z-10 h-96 w-96 -translate-y-1/2 rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="pointer-events-none fixed bottom-0 right-1/4 -z-10 h-[32rem] w-[32rem] translate-y-1/3 rounded-full bg-blue-200/40 blur-3xl" />

      <main className="relative w-full max-w-[1140px] overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card">
        <div className="grid min-h-[660px] grid-cols-1 lg:grid-cols-12">
          {/* Left branding panel */}
          <section className="relative flex flex-col justify-between overflow-hidden border-b border-slate-100 bg-gradient-to-b from-[#f0f9ff] via-[#ecfdf5] to-[#f0fdf4] p-6 sm:p-12 lg:col-span-6 lg:border-b-0 lg:border-r">
            {/* Decorative wave */}
            <svg
              className="pointer-events-none absolute right-0 top-0 -mr-1 hidden h-full w-36 text-emerald-200/40 lg:block"
              fill="currentColor"
              preserveAspectRatio="none"
              viewBox="0 0 100 800"
            >
              <path d="M0,0 Q60,200 40,400 T80,800 L100,800 L100,0 Z" />
            </svg>

            {/* Top header: logo & identity */}
            <div className="relative z-10">
              <div className="flex items-center space-x-3 sm:space-x-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center sm:h-24 sm:w-24">
                  <MosqueLogo className="h-16 w-16 sm:h-24 sm:w-24" />
                </div>
                <div className="min-w-0">
                  <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
                    Yayasan
                    <br />
                    <span className="whitespace-nowrap text-blue-900">Al-Maghfirah</span>
                  </h1>
                  <p className="mt-1 text-sm font-bold tracking-wide text-slate-700 sm:text-base">
                    Sistem Absensi Karyawan
                  </p>
                  <div className="mt-2 h-1.5 w-16 rounded-full bg-gradient-to-r from-emerald-500 to-green-600 sm:mt-2.5 sm:w-20" />
                </div>
              </div>
              <div className="mt-4 max-w-sm sm:mt-6">
                <p className="border-l-2 border-emerald-500/60 pl-3 pr-2 text-sm font-medium italic leading-relaxed text-slate-700 sm:text-lg">
                  &ldquo;Disiplin dalam Kehadiran,
                  <br />
                  Amanah dalam Tanggung Jawab.&rdquo;
                </p>
              </div>
            </div>

            {/* Mosque illustration - hidden on mobile to prioritize form */}
            <div className="pointer-events-none relative mt-6 hidden h-72 w-full select-none items-end justify-center sm:flex lg:h-80">
              {/* Clouds */}
              <div className="absolute left-8 top-6 h-6 w-20 rounded-full bg-white/70 opacity-80 shadow-xs backdrop-blur-xs" />
              <div className="absolute left-12 top-3 h-10 w-12 rounded-full bg-white/70 opacity-80" />
              <div className="absolute right-14 top-10 h-8 w-28 rounded-full bg-white/80 opacity-80 shadow-xs" />
              <div className="absolute right-20 top-6 h-12 w-16 rounded-full bg-white/80 opacity-80" />

              <div className="relative z-10 flex w-full max-w-md items-end justify-center pb-2">
                <MosqueIllustration className="max-h-64 w-full object-contain drop-shadow-md sm:max-h-72" />
              </div>

              {/* Foreground waves */}
              <svg
                className="absolute -bottom-1 left-0 z-30 h-16 w-full text-emerald-600"
                fill="currentColor"
                preserveAspectRatio="none"
                viewBox="0 0 500 120"
              >
                <path d="M0,40 C150,110 350,10 500,70 L500,120 L0,120 Z" fill="#16a34a" />
              </svg>
              <svg
                className="absolute -bottom-2 left-0 z-40 h-14 w-full text-blue-600"
                fill="currentColor"
                preserveAspectRatio="none"
                viewBox="0 0 500 120"
              >
                <path d="M0,50 C120,0 280,100 500,20 L500,120 L0,120 Z" fill="#2563eb" />
              </svg>
              <svg
                className="absolute -bottom-3 left-0 z-50 h-8 w-full text-sky-400 opacity-90"
                fill="currentColor"
                preserveAspectRatio="none"
                viewBox="0 0 500 120"
              >
                <path d="M0,20 C180,80 320,-10 500,50 L500,120 L0,120 Z" fill="#38bdf8" />
              </svg>
            </div>
          </section>

          {/* Right auth form */}
          <section className="flex flex-col justify-center bg-white p-6 sm:p-12 lg:col-span-6 lg:p-14">
            <div className="mx-auto w-full max-w-md">
              <div className="mb-5 flex items-start space-x-3 sm:mb-7 sm:space-x-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-emerald-200/80 bg-emerald-50 text-emerald-600 shadow-xs">
                  <ShieldCheck className="h-7 w-7" />
                </div>
                <div>
                  <h2 className="text-2xl font-extrabold leading-snug tracking-tight text-slate-900 sm:text-[26px]">
                    Login ke Sistem Absensi
                  </h2>
                  <p className="mt-1 text-sm font-medium text-slate-500">
                    Pilih jenis akun dan masuk ke sistem.
                  </p>
                </div>
              </div>

              {/* Role switcher */}
              <div className="mb-7" data-purpose="role-selector">
                <div
                  aria-label="Tipe Pengguna"
                  className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/70 bg-slate-100/90 p-1.5"
                  role="tablist"
                >
                  <button
                    aria-selected={role === "karyawan"}
                    className={cn(
                      "group relative flex items-center justify-center space-x-2.5 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2",
                      role === "karyawan"
                        ? "bg-emerald-600 text-white shadow-glow border border-emerald-600 focus:ring-emerald-500"
                        : "border border-slate-200/60 bg-white text-slate-700 shadow-sm hover:text-slate-900 focus:ring-emerald-500",
                    )}
                    onClick={() => setRole("karyawan")}
                    role="tab"
                    type="button"
                  >
                    <Users
                      className={cn(
                        "h-5 w-5 transition-colors",
                        role === "karyawan" ? "text-emerald-50" : "text-slate-500",
                      )}
                    />
                    <span>Karyawan</span>
                  </button>
                  <button
                    aria-selected={role === "admin"}
                    className={cn(
                      "group relative flex items-center justify-center space-x-2.5 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2",
                      role === "admin"
                        ? "bg-blue-600 text-white shadow-blue-glow border border-blue-600 focus:ring-blue-500"
                        : "border border-slate-200/60 bg-white text-slate-700 shadow-sm hover:text-slate-900 focus:ring-blue-500",
                    )}
                    onClick={() => setRole("admin")}
                    role="tab"
                    type="button"
                  >
                    <User
                      className={cn(
                        "h-5 w-5 transition-colors",
                        role === "admin" ? "text-blue-50" : "text-slate-500",
                      )}
                    />
                    <span>Administrator</span>
                  </button>
                </div>
              </div>

              {/* Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onLogin(role);
                }}
                className="space-y-5"
              >
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-slate-800" htmlFor="username">
                    Username atau Email <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative rounded-xl shadow-xs">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                      <Mail className="h-5 w-5" />
                    </div>
                    <input
                      className="block w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 pl-11 text-sm transition-colors placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500"
                      id="username"
                      name="username"
                      placeholder={
                        role === "admin"
                          ? "Masukkan username admin"
                          : "Masukkan NIP atau email"
                      }
                      required
                      type="text"
                      defaultValue={role === "admin" ? "admin" : "YAM-0001"}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-slate-800" htmlFor="password">
                    Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative rounded-xl shadow-xs">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                      <Lock className="h-5 w-5" />
                    </div>
                    <input
                      className="block w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 pl-11 pr-12 text-sm transition-colors placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500"
                      id="password"
                      name="password"
                      placeholder="Masukkan password"
                      required
                      type={showPassword ? "text" : "password"}
                      defaultValue="password"
                    />
                    <button
                      aria-label="Tampilkan atau sembunyikan password"
                      className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 transition-colors hover:text-slate-600 focus:outline-none"
                      onClick={() => setShowPassword((s) => !s)}
                      type="button"
                    >
                      {showPassword ? (
                        <Eye className="h-5 w-5" />
                      ) : (
                        <EyeOff className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex cursor-pointer select-none items-center space-x-2.5">
                    <input
                      className="h-4 w-4 cursor-pointer rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                      id="remember"
                      name="remember"
                      type="checkbox"
                    />
                    <span className="text-sm font-semibold text-slate-700">Ingat Saya</span>
                  </label>
                  <a
                    className="text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700 hover:underline focus:outline-none"
                    href="#forgot"
                  >
                    Lupa Password?
                  </a>
                </div>

                <div className="pt-2">
                  <button
                    className="w-full flex items-center justify-center space-x-2.5 rounded-xl bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-600 px-6 py-3.5 text-base font-bold text-white shadow-glow transition-all duration-200 hover:from-emerald-700 hover:to-green-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 active:scale-[0.99]"
                    type="submit"
                  >
                    <ArrowRight className="h-5 w-5" />
                    <span>Login</span>
                  </button>
                </div>
              </form>

              <footer className="mt-8 text-center">
                <p className="text-xs font-medium text-slate-400">
                  &copy; 2025 Yayasan Al-Maghfirah. Hak Cipta Dilindungi.
                </p>
              </footer>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
