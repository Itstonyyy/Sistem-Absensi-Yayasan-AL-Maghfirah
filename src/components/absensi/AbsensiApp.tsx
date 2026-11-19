"use client";

import * as React from "react";
import { AppShell } from "./AppShell";
import { LoginScreen } from "./LoginScreen";
import type { Role, ScreenId } from "./navigation";

import { DashboardKaryawan } from "./screens/DashboardKaryawan";
import { AbsensiScreen } from "./screens/AbsensiScreen";
import { PengajuanScreen } from "./screens/PengajuanScreen";
import { RiwayatKehadiran, RiwayatPengajuan } from "./screens/RiwayatScreens";
import { ProfilSaya, UbahPassword } from "./screens/ProfilScreens";
import { DashboardAdmin } from "./screens/DashboardAdmin";
import {
  MonitoringAbsensi,
  PersetujuanPengajuan,
  KoreksiAbsensi,
} from "./screens/AdminScreens1";
import {
  DataKaryawanList,
  DataKaryawanForm,
  ManajemenKuisList,
  TambahPertanyaanKuis,
  StatistikKuis,
} from "./screens/AdminScreens2";
import {
  HariLiburList,
  HariLiburForm,
  LaporanRekap,
  DetailLaporanPerkaryawan,
  GpsList,
  GpsForm,
  JadwalKerjaList,
  JadwalKerjaForm,
  PengaturanAkunAdmin,
  UbahPasswordAdmin,
} from "./screens/AdminScreens3";

export default function AbsensiPage() {
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const [role, setRole] = React.useState<Role>("karyawan");
  const [activeScreen, setActiveScreen] = React.useState<ScreenId>("dashboard-karyawan");

  const handleLogin = (selectedRole: Role) => {
    setRole(selectedRole);
    setActiveScreen(
      selectedRole === "admin" ? "dashboard-admin" : "dashboard-karyawan",
    );
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  const handleToggleRole = () => {
    setRole((prev) => {
      const next = prev === "admin" ? "karyawan" : "admin";
      setActiveScreen(
        next === "admin" ? "dashboard-admin" : "dashboard-karyawan",
      );
      return next;
    });
  };

  const handleNavigate = (s: ScreenId) => {
    setActiveScreen(s);
    // Scroll main content to top
    if (typeof window !== "undefined") {
      const main = document.querySelector("main");
      if (main) main.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (!isLoggedIn) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const userName = role === "admin" ? "Admin Pusat" : "Arif Fatoni";
  const userRoleLabel = role === "admin" ? "Administrator" : "Staf Program";

  return (
    <AppShell
      role={role}
      activeScreen={activeScreen}
      userName={userName}
      userRoleLabel={userRoleLabel}
      onNavigate={handleNavigate}
      onLogout={handleLogout}
      onToggleRole={handleToggleRole}
    >
      <ScreenRenderer
        role={role}
        activeScreen={activeScreen}
        onNavigate={handleNavigate}
      />
    </AppShell>
  );
}

function ScreenRenderer({
  role,
  activeScreen,
  onNavigate,
}: {
  role: Role;
  activeScreen: ScreenId;
  onNavigate: (s: ScreenId) => void;
}) {
  // Karyawan screens
  switch (activeScreen) {
    case "dashboard-karyawan":
      return <DashboardKaryawan onNavigate={onNavigate} />;
    case "absensi-masuk":
      return <AbsensiScreen jenis="masuk" />;
    case "absensi-pulang":
      return <AbsensiScreen jenis="pulang" />;
    case "absensi-masuk-lembur":
      return <AbsensiScreen jenis="masuk-lembur" />;
    case "absensi-pulang-lembur":
      return <AbsensiScreen jenis="pulang-lembur" />;
    case "pengajuan-izin":
      return <PengajuanScreen jenis="izin" />;
    case "pengajuan-sakit":
      return <PengajuanScreen jenis="sakit" />;
    case "pengajuan-cuti":
      return <PengajuanScreen jenis="cuti" />;
    case "riwayat-kehadiran":
      return <RiwayatKehadiran />;
    case "riwayat-pengajuan":
      return <RiwayatPengajuan />;
    case "profil-saya":
      return <ProfilSaya />;
    case "ubah-password":
      return <UbahPassword />;

    // Admin screens
    case "dashboard-admin":
      return <DashboardAdmin onNavigate={onNavigate} />;
    case "monitoring-absensi":
      return <MonitoringAbsensi />;
    case "persetujuan-pengajuan":
      return <PersetujuanPengajuan />;
    case "koreksi-absensi":
      return <KoreksiAbsensi />;
    case "data-karyawan":
      return <DataKaryawanList onNavigate={onNavigate} />;
    case "tambah-data-karyawan":
      return <DataKaryawanForm mode="tambah" />;
    case "edit-data-karyawan":
      return <DataKaryawanForm mode="edit" />;
    case "manajemen-kuis":
      return <ManajemenKuisList onNavigate={onNavigate} />;
    case "tambah-pertanyaan":
      return <TambahPertanyaanKuis />;
    case "statistik-kuis":
      return <StatistikKuis />;
    case "manajemen-hari-libur":
      return <HariLiburList onNavigate={onNavigate} />;
    case "tambah-hari-libur":
      return <HariLiburForm mode="tambah" />;
    case "edit-hari-libur":
      return <HariLiburForm mode="edit" />;
    case "laporan-rekap":
      return <LaporanRekap onNavigate={onNavigate} />;
    case "detail-laporan":
      return <DetailLaporanPerkaryawan onNavigate={onNavigate} />;
    case "daftar-jadwal-kerja":
      return <JadwalKerjaList onNavigate={onNavigate} />;
    case "tambah-jadwal-kerja":
      return <JadwalKerjaForm mode="tambah" />;
    case "jadwal-kerja-default":
      return <JadwalKerjaForm mode="default" />;
    case "pengaturan-lokasi-gps":
      return <GpsList onNavigate={onNavigate} />;
    case "tambah-lokasi-gps":
      return <GpsForm mode="tambah" />;
    case "edit-lokasi-gps":
      return <GpsForm mode="edit" />;
    case "pengaturan-akun-admin":
      return <PengaturanAkunAdmin />;
    case "ubah-password-admin":
      return <UbahPasswordAdmin />;
    default:
      return role === "admin" ? (
        <DashboardAdmin onNavigate={onNavigate} />
      ) : (
        <DashboardKaryawan onNavigate={onNavigate} />
      );
  }
}
