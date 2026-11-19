"use client";

import * as React from "react";
import {
  Users,
  UserPlus,
  Search,
  PencilLine,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Database,
  Briefcase,
  User,
  Lock,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  CheckCircle2,
  Plus,
  BookOpen,
  HelpCircle,
  BarChart3,
  TrendingUp,
  Percent,
  Award,
  Info,
  X,
} from "lucide-react";
import {
  Card,
  CardBody,
  CardHeader,
  KpiCard,
  OutlineActionButton,
  BlueButton,
  PrimaryButton,
  InfoRow,
  StatusBadge,
} from "../shared/ui";
import { Field, TextInput, TextArea, SelectInput } from "../shared/form";
import { Modal } from "./AbsensiScreen";
import { KARYAWAN_LIST, KUIS_LIST, STATISTIK_KUIS } from "../shared/data";
import { cn } from "@/lib/utils";
import type { ScreenId } from "../navigation";

/* =============== Data Karyawan - List =============== */

export function DataKaryawanList({ onNavigate }: { onNavigate?: (s: ScreenId) => void }) {
  const [showDelete, setShowDelete] = React.useState<number | null>(null);

  return (
    <div className="space-y-6">
      {showDelete !== null && (
        <Modal onClose={() => setShowDelete(null)}>
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-100">
              <Trash2 className="h-9 w-9 text-rose-600" />
            </div>
            <h3 className="mt-4 text-xl font-extrabold text-slate-900">
              Hapus Karyawan?
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Anda akan menghapus data karyawan{" "}
              <b className="text-slate-700">
                {KARYAWAN_LIST.find((k) => k.id === showDelete)?.nama}
              </b>
              . Data absensi &amp; pengajuan tetap tersimpan (soft delete).
            </p>
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setShowDelete(null)}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-600"
              >
                Batal
              </button>
              <button
                onClick={() => setShowDelete(null)}
                className="flex-1 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <KpiCard label="Total Karyawan" value={72} icon={Users} tone="blue" />
        <KpiCard label="Karyawan Baru (Bulan Ini)" value={3} icon={UserPlus} tone="green" />
      </div>

      {/* Filter + Table */}
      <Card>
        <CardHeader
          title="Daftar Karyawan"
          icon={Database}
          iconColor="blue"
          action={
            <span className="text-xs text-slate-500">
              Menampilkan <b className="text-slate-700">1 - 10</b> dari{" "}
              <b className="text-slate-700">72 data</b>
            </span>
          }
        />
        <CardBody className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Pencarian
              </label>
              <TextInput icon={Search} placeholder="Cari nama, NIP, atau email..." />
            </div>
            <div className="sm:w-56">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Jabatan
              </label>
              <SelectInput
                placeholder="Semua Jabatan"
                options={[
                  { value: "takmir", label: "Takmir" },
                  { value: "imam", label: "Imam Masjid" },
                  { value: "ga", label: "General Affair" },
                  { value: "finance", label: "Finance Controller" },
                  { value: "program", label: "Program Development" },
                ]}
              />
            </div>
            <button
              onClick={() => onNavigate?.("tambah-data-karyawan")}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Tambah Karyawan
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-blue-600 text-left text-xs font-bold uppercase tracking-wider text-white">
                  <th className="px-3 py-2.5">No</th>
                  <th className="px-3 py-2.5">Nama Lengkap</th>
                  <th className="px-3 py-2.5">NIP</th>
                  <th className="px-3 py-2.5">Jabatan</th>
                  <th className="px-3 py-2.5">Email</th>
                  <th className="px-3 py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {KARYAWAN_LIST.map((k, i) => (
                  <tr key={k.id} className="hover:bg-slate-50">
                    <td className="px-3 py-3 font-medium text-slate-500">{i + 1}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br text-white",
                            k.avatarColor,
                          )}
                        >
                          <User className="h-4 w-4" />
                        </div>
                        <span className="font-bold text-slate-900">{k.nama}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-slate-600">{k.nip}</td>
                    <td className="px-3 py-3 text-slate-600">{k.jabatan}</td>
                    <td className="px-3 py-3 text-slate-600">{k.email}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <OutlineActionButton
                          icon={PencilLine}
                          tone="green"
                          onClick={() => onNavigate?.("edit-data-karyawan")}
                        >
                          Edit
                        </OutlineActionButton>
                        <OutlineActionButton
                          icon={Trash2}
                          tone="red"
                          onClick={() => setShowDelete(k.id)}
                        >
                          Hapus
                        </OutlineActionButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">Tampilkan</span>
              <SelectInput
                className="w-20"
                options={[{ value: "10", label: "10" }]}
                defaultValue="10"
              />
              <span className="text-slate-500">data per halaman</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500">
                <ChevronLeft className="h-4 w-4" />
              </button>
              {[1, 2, 3, 4, 5].map((p) => (
                <button
                  key={p}
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold",
                    p === 1
                      ? "bg-blue-600 text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                  )}
                >
                  {p}
                </button>
              ))}
              <span className="px-1 text-slate-400">...</span>
              <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-sm font-bold text-slate-600">
                8
              </button>
              <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

/* =============== Tambah/Edit Data Karyawan (shared form) =============== */

export function DataKaryawanForm({ mode }: { mode: "tambah" | "edit" }) {
  const [showSuccess, setShowSuccess] = React.useState(false);
  const isEdit = mode === "edit";

  return (
    <div className="space-y-6">
      {showSuccess && (
        <Modal onClose={() => setShowSuccess(false)}>
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
              <CheckCircle2 className="h-9 w-9 text-emerald-600" />
            </div>
            <h3 className="mt-4 text-xl font-extrabold text-slate-900">
              {isEdit ? "Data Berhasil Diperbarui!" : "Karyawan Berhasil Ditambahkan!"}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {isEdit
                ? "Data karyawan telah diperbarui."
                : "Password default: NIP karyawan. Disarankan mengganti password setelah login pertama."}
            </p>
            <button
              onClick={() => setShowSuccess(false)}
              className="mt-5 w-full rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 px-4 py-2.5 text-sm font-bold text-white shadow-glow"
            >
              Selesai
            </button>
          </div>
        </Modal>
      )}

      <div className="mx-auto max-w-4xl">
        {isEdit && (
          <div className="mb-5 flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-md">
              <User className="h-7 w-7" />
            </div>
            <div>
              <p className="text-lg font-extrabold text-slate-900">Arif Fatoni</p>
              <p className="text-sm text-slate-500">YAM-0001 &middot; Staf Program</p>
            </div>
          </div>
        )}

        <Card>
          <CardHeader
            title={isEdit ? "Edit Data Karyawan" : "Form Tambah Karyawan"}
            icon={isEdit ? PencilLine : UserPlus}
            iconColor="blue"
          />
          <CardBody>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setShowSuccess(true);
              }}
              className="space-y-6"
            >
              {/* Data Pribadi */}
              <div>
                <h4 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-700">
                  <User className="h-4 w-4 text-blue-600" />
                  Data Pribadi
                </h4>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Nama Lengkap" required>
                    <TextInput icon={User} defaultValue={isEdit ? "Arif Fatoni" : ""} placeholder="Masukkan nama lengkap" required />
                  </Field>
                  <Field label="NIP" required hint="Unik, tidak boleh duplikat">
                    <TextInput icon={Briefcase} defaultValue={isEdit ? "YAM-0001" : ""} placeholder="Contoh: YAM-0011" required readOnly={isEdit} />
                  </Field>
                  <Field label="Jenis Kelamin" required>
                    <SelectInput
                      placeholder="Pilih jenis kelamin"
                      defaultValue={isEdit ? "L" : ""}
                      options={[
                        { value: "L", label: "Laki-laki" },
                        { value: "P", label: "Perempuan" },
                      ]}
                    />
                  </Field>
                  <Field label="Agama" required>
                    <SelectInput
                      placeholder="Pilih agama"
                      defaultValue={isEdit ? "islam" : ""}
                      options={[
                        { value: "islam", label: "Islam" },
                        { value: "kristen", label: "Kristen" },
                        { value: "katolik", label: "Katolik" },
                        { value: "hindu", label: "Hindu" },
                        { value: "buddha", label: "Buddha" },
                        { value: "konghucu", label: "Konghucu" },
                      ]}
                    />
                  </Field>
                  <Field label="Tempat Lahir" required>
                    <TextInput icon={MapPin} defaultValue={isEdit ? "Jakarta" : ""} placeholder="Kota kelahiran" required />
                  </Field>
                  <Field label="Tanggal Lahir" required>
                    <TextInput icon={CalendarDays} type="date" defaultValue={isEdit ? "2000-01-01" : ""} required />
                  </Field>
                </div>
              </div>

              {/* Data Kepegawaian */}
              <div>
                <h4 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-700">
                  <Briefcase className="h-4 w-4 text-blue-600" />
                  Data Kepegawaian
                </h4>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Jabatan" required>
                    <SelectInput
                      placeholder="Pilih jabatan"
                      defaultValue={isEdit ? "takmir" : ""}
                      options={[
                        { value: "takmir", label: "Takmir" },
                        { value: "imam", label: "Imam Masjid" },
                        { value: "ga", label: "General Affair" },
                        { value: "finance", label: "Finance Controller" },
                        { value: "program", label: "Program Development" },
                      ]}
                    />
                  </Field>
                  <Field label="Jam Masuk" hint="Kosongkan = pakai default 08:00">
                    <TextInput icon={CalendarDays} type="time" defaultValue={isEdit ? "08:00" : ""} />
                  </Field>
                  <Field label="Jam Pulang" hint="Kosongkan = pakai default 17:00">
                    <TextInput icon={CalendarDays} type="time" defaultValue={isEdit ? "17:00" : ""} />
                  </Field>
                </div>
              </div>

              {/* Kontak & Akun */}
              <div>
                <h4 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-700">
                  <Mail className="h-4 w-4 text-blue-600" />
                  Kontak &amp; Akun
                </h4>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Email" required hint="Unik, format valid">
                    <TextInput icon={Mail} type="email" defaultValue={isEdit ? "arif.fatoni@almaghfirah.or.id" : ""} placeholder="nama@almaghfirah.or.id" required />
                  </Field>
                  <Field label="No. Telepon" required>
                    <TextInput icon={Phone} defaultValue={isEdit ? "0812 3456 7890" : ""} placeholder="08xx xxxx xxxx" required />
                  </Field>
                  {!isEdit && (
                    <>
                      <Field label="Password" required hint="Default = NIP karyawan">
                        <TextInput icon={Lock} type="password" placeholder="Password default" required />
                      </Field>
                      <Field label="Konfirmasi Password" required>
                        <TextInput icon={Lock} type="password" placeholder="Ulangi password" required />
                      </Field>
                    </>
                  )}
                  <div className="sm:col-span-2">
                    <Field label="Alamat" required>
                      <TextInput icon={MapPin} defaultValue={isEdit ? "Jl. Melati No. 10, Senen, Jakarta Pusat" : ""} placeholder="Alamat lengkap" required />
                    </Field>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <PrimaryButton icon={CheckCircle2} type="submit" className="sm:w-auto">
                  {isEdit ? "Simpan Perubahan" : "Simpan Data Karyawan"}
                </PrimaryButton>
              </div>
            </form>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

/* =============== Manajemen Kuis - List =============== */

export function ManajemenKuisList({ onNavigate }: { onNavigate?: (s: ScreenId) => void }) {
  const [showDelete, setShowDelete] = React.useState<number | null>(null);

  return (
    <div className="space-y-6">
      {showDelete !== null && (
        <Modal onClose={() => setShowDelete(null)}>
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-100">
              <Trash2 className="h-9 w-9 text-rose-600" />
            </div>
            <h3 className="mt-4 text-xl font-extrabold text-slate-900">
              Hapus Pertanyaan?
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Pertanyaan akan dihapus (soft delete). Jawaban historis tetap menampilkan
              teks soal (snapshot disimpan).
            </p>
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setShowDelete(null)}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-600"
              >
                Batal
              </button>
              <button
                onClick={() => setShowDelete(null)}
                className="flex-1 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="Total Soal" value={5} icon={BookOpen} tone="blue" />
        <KpiCard label="Soal Aktif" value={4} icon={CheckCircle2} tone="green" />
        <KpiCard label="Soal Nonaktif" value={1} icon={Info} tone="amber" />
        <KpiCard label="Total Pengerjaan" value={120} icon={TrendingUp} tone="blue" />
      </div>

      <Card>
        <CardHeader
          title="Daftar Pertanyaan Kuis"
          icon={HelpCircle}
          iconColor="blue"
          action={
            <button
              onClick={() => onNavigate?.("tambah-pertanyaan")}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Tambah Pertanyaan
            </button>
          }
        />
        <CardBody className="space-y-3">
          {KUIS_LIST.map((q, i) => (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">
                      {i + 1}
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      Kunci: {q.kunci}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">{q.pertanyaan}</p>
                  <div className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
                    {[
                      { k: "A", v: q.opsiA },
                      { k: "B", v: q.opsiB },
                      { k: "C", v: q.opsiC },
                      { k: "D", v: q.opsiD },
                    ].map((o) => (
                      <div
                        key={o.k}
                        className={cn(
                          "flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs",
                          o.k === q.kunci
                            ? "bg-emerald-50 font-bold text-emerald-700"
                            : "text-slate-600",
                        )}
                      >
                        <span className="flex h-5 w-5 items-center justify-center rounded bg-slate-100 text-[10px] font-bold text-slate-600">
                          {o.k}
                        </span>
                        {o.v}
                        {o.k === q.kunci && <CheckCircle2 className="h-3.5 w-3.5" />}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <OutlineActionButton
                    icon={Trash2}
                    tone="red"
                    onClick={() => setShowDelete(q.id)}
                  >
                    Hapus
                  </OutlineActionButton>
                </div>
              </div>
            </div>
          ))}
        </CardBody>
      </Card>
    </div>
  );
}

/* =============== Tambah Pertanyaan Kuis =============== */

export function TambahPertanyaanKuis() {
  const [showSuccess, setShowSuccess] = React.useState(false);
  const [kunci, setKunci] = React.useState("A");

  return (
    <div className="space-y-6">
      {showSuccess && (
        <Modal onClose={() => setShowSuccess(false)}>
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
              <CheckCircle2 className="h-9 w-9 text-emerald-600" />
            </div>
            <h3 className="mt-4 text-xl font-extrabold text-slate-900">
              Pertanyaan Berhasil Disimpan!
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Pertanyaan baru telah ditambahkan ke bank soal kuis.
            </p>
            <button
              onClick={() => setShowSuccess(false)}
              className="mt-5 w-full rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 px-4 py-2.5 text-sm font-bold text-white shadow-glow"
            >
              Selesai
            </button>
          </div>
        </Modal>
      )}

      <div className="mx-auto max-w-3xl">
        <Card>
          <CardHeader title="Tambah Pertanyaan Kuis" icon={BookOpen} iconColor="blue" />
          <CardBody>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setShowSuccess(true);
              }}
              className="space-y-5"
            >
              <Field label="Pertanyaan" required hint="Maks. 500 karakter">
                <TextArea
                  rows={3}
                  placeholder="Tulis pertanyaan kuis Sejarah Islam..."
                />
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Opsi A" required>
                  <TextInput defaultValue="" placeholder="Teks opsi A" required />
                </Field>
                <Field label="Opsi B" required>
                  <TextInput defaultValue="" placeholder="Teks opsi B" required />
                </Field>
                <Field label="Opsi C" required>
                  <TextInput defaultValue="" placeholder="Teks opsi C" required />
                </Field>
                <Field label="Opsi D" required>
                  <TextInput defaultValue="" placeholder="Teks opsi D" required />
                </Field>
              </div>

              <Field label="Kunci Jawaban" required>
                <div className="grid grid-cols-4 gap-2">
                  {["A", "B", "C", "D"].map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setKunci(k)}
                      className={cn(
                        "flex h-11 items-center justify-center rounded-xl border text-sm font-bold transition-colors",
                        kunci === k
                          ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                      )}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="Pembahasan" required hint="Maks. 1000 karakter">
                <TextArea
                  rows={4}
                  placeholder="Jelaskan pembahasan jawaban benar..."
                />
              </Field>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <PrimaryButton icon={CheckCircle2} type="submit" className="sm:w-auto">
                  Simpan Pertanyaan
                </PrimaryButton>
              </div>
            </form>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

/* =============== Statistik Hasil Kuis =============== */

export function StatistikKuis() {
  const correct = STATISTIK_KUIS.filter((s) => s.benar).length;
  const total = STATISTIK_KUIS.length;
  const persen = Math.round((correct / total) * 100);

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="Total Pengerjaan" value={120} icon={TrendingUp} tone="blue" />
        <KpiCard label="Jawaban Benar" value={98} icon={CheckCircle2} tone="green" />
        <KpiCard label="Jawaban Salah" value={22} icon={X} tone="red" />
        <KpiCard label="Persentase Benar" value="82%" icon={Percent} tone="green" />
      </div>

      {/* Chart + insight */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Tingkat Kesalahan per Soal" icon={BarChart3} iconColor="blue" />
          <CardBody>
            <div className="space-y-3">
              {KUIS_LIST.slice(0, 5).map((q, i) => {
                const salah = [12, 8, 5, 3, 2][i] ?? 1;
                const max = 12;
                return (
                  <div key={q.id}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="truncate font-semibold text-slate-700">
                        Soal #{i + 1}: {q.pertanyaan.slice(0, 50)}...
                      </span>
                      <span className="ml-2 font-bold text-rose-600">
                        {salah}x salah
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-rose-400 to-rose-500"
                        style={{ width: `${(salah / max) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader title="Insight" icon={Award} iconColor="green" />
          <CardBody className="space-y-3 text-sm">
            <div className="rounded-xl bg-emerald-50 p-3">
              <div className="flex items-center gap-2 font-bold text-emerald-800">
                <Award className="h-4 w-4" />
                Soal Paling Mudah
              </div>
              <p className="mt-1 text-xs text-emerald-700">
                &ldquo;Al-Quran pertama kali diturunkan di gua?&rdquo; - 95% benar
              </p>
            </div>
            <div className="rounded-xl bg-rose-50 p-3">
              <div className="flex items-center gap-2 font-bold text-rose-800">
                <Info className="h-4 w-4" />
                Soal Paling Sulit
              </div>
              <p className="mt-1 text-xs text-rose-700">
                &ldquo;Pada tahun berapa Hijriah dimulai?&rdquo; - 38% salah
              </p>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Detail table */}
      <Card>
        <CardHeader
          title="Detail Pengerjaan Kuis"
          icon={BookOpen}
          iconColor="blue"
          action={
            <span className="text-xs text-slate-500">
              Menampilkan <b className="text-slate-700">1 - 6</b> dari{" "}
              <b className="text-slate-700">120 data</b>
            </span>
          }
        />
        <CardBody className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-blue-600 text-left text-xs font-bold uppercase tracking-wider text-white">
                  <th className="px-3 py-2.5">No</th>
                  <th className="px-3 py-2.5">Karyawan</th>
                  <th className="px-3 py-2.5">Tanggal</th>
                  <th className="px-3 py-2.5">Soal</th>
                  <th className="px-3 py-2.5">Jawaban</th>
                  <th className="px-3 py-2.5 text-right">Hasil</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {STATISTIK_KUIS.map((s, i) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-3 py-3 font-medium text-slate-500">{i + 1}</td>
                    <td className="px-3 py-3 font-bold text-slate-900">{s.nama}</td>
                    <td className="px-3 py-3 text-slate-600">{s.tanggal}</td>
                    <td className="px-3 py-3 text-slate-600">{s.soal}</td>
                    <td className="px-3 py-3">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600">
                        {s.jawaban}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold",
                          s.benar
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-rose-100 text-rose-700",
                        )}
                      >
                        {s.benar ? "Benar" : "Salah"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
