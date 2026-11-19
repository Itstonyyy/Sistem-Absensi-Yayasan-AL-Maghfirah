# Product Requirements Document (PRD)

## Sistem Absensi Karyawan Yayasan Al-Maghfirah

| Field          | Value                                                                                                      |
| -------------- | ---------------------------------------------------------------------------------------------------------- |
| Versi Dokumen  | 1.0                                                                                                        |
| Tanggal        | 2026-02-14                                                                                                 |
| Status         | Draft - menunggu review stakeholder                                                                        |
| Pemilik Produk | Yayasan Al-Maghfirah                                                                                       |
| Sumber         | `PERENCANAAN SISTEM ABSENSI YAYASAN AL-MAGHFIRAH.docx` + `Desain UI UX Sistem Absensi Yayasan/` (37 layar) |

---

## 1. Executive Summary

### 1.1 Problem Statement

Pencatatan kehadiran karyawan Yayasan Al-Maghfirah masih manual sehingga rawan kesalahan, tidak dapat diverifikasi lokasinya, dan rekapitulasi bulanan memakan waktu admin. Pengajuan izin, sakit, dan cuti juga tersebar tanpa alur persetujuan yang terlacak.

### 1.2 Proposed Solution

Aplikasi web absensi berbasis **Laravel + MySQL (Blade)** yang memvalidasi absensi masuk/pulang/lembur dengan **GPS radius 100 meter**, dilengkapi kuis Sejarah Islam edukatif saat absen pulang, alur pengajuan izin/sakit/cuti, form koreksi absensi oleh admin, monitoring real-time, dan ekspor laporan PDF.

### 1.3 Success Criteria

Target diukur pada **bulan pertama setelah go-live** dan **3 bulan setelahnya**.

| #   | KPI                                                                       | Baseline                            | Target                                                                                                                     | Cara Ukur                                                |
| --- | ------------------------------------------------------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| K1  | Akurasi data absensi (tanpa entri manipulasi manual di luar alur koreksi) | Manual, tidak terukur               | **100%** - setiap baris absensi punya `user_id`, `created_at`, `latitude`, `longitude`, dan sumber (`self` / `correction`) | Audit log + query integritas harian                      |
| K2  | Waktu proses submit absensi (klik Submit -> respons sukses)               | N/A                                 | **p95 < 3 detik**, p99 < 5 detik                                                                                           | Laravel Telescope / middleware timing, 30 hari pertama   |
| K3  | Rekap laporan bulanan otomatis                                            | ~8 jam kerja manual/bulan           | **0 jam kerja manual** - ekspor PDF 1 klik, hasil < 10 detik untuk 50 karyawan x 1 bulan                                   | UAT + stopwatch                                          |
| K4  | Penurunan keterlambatan                                                   | Data bulan terakhir sebelum go-live | **>= 30% turun** dalam 3 bulan                                                                                             | Laporan bulanan `status = terlambat`                     |
| K5  | Adopsi karyawan                                                           | 0%                                  | **>= 90% karyawan** melakukan >= 1 absensi dalam 30 hari pertama                                                           | Query `COUNT(DISTINCT user_id)` pada tabel `attendances` |

---

## 2. User Experience & Functionality

### 2.1 User Personas

| Persona              | Deskripsi                                                                                    | Kebutuhan Utama                                                        | Frekuensi Pakai   |
| -------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------- |
| **Karyawan**         | Staf/pengajar yayasan, 1-50 orang, literasi digital menengah, mayoritas akses via smartphone | Absen cepat dari HP, lihat sisa cuti, ajukan izin tanpa kertas         | 2-4x/hari         |
| **Admin**            | Staf administrasi/HR, 1-3 orang, akses via desktop                                           | Kelola data karyawan, setujui pengajuan, koreksi absensi, buat laporan | Setiap hari kerja |
| **Pimpinan Yayasan** | Kepala yayasan, 1 orang, akses via desktop                                                   | Melihat laporan & rekap kehadiran                                      | Bulanan           |

### 2.2 User Stories & Acceptance Criteria

#### US-01 - Login & Logout

**Sebagai** karyawan/admin, **saya ingin** masuk dengan email/username + password **agar** dapat mengakses dashboard sesuai hak akses.

**AC:**

- [ ] Landing page menampilkan 2 tombol: **Login Karyawan** dan **Login Admin**.
- [ ] Field: Email/Username, Password (dengan toggle show/hide), checkbox Remember Me.
- [ ] Validasi: kredensial salah -> pesan "Email/username atau password salah"; akun nonaktif -> "Akun Anda tidak aktif, hubungi Admin".
- [ ] Login berhasil -> redirect: karyawan -> `/karyawan/dashboard`, admin -> `/admin/dashboard`.
- [ ] Remember Me mempertahankan sesi **30 hari** (cookie `remember_token`).
- [ ] Forgot Password mengirim tautan reset via email, token berlaku **60 menit**.
- [ ] Logout mengakhiri sesi dan redirect ke landing page; menekan tombol back browser **tidak** mengembalikan halaman terautentikasi.
- [ ] Rate limit login: maksimal **5 percobaan gagal / menit / IP+akun**, percobaan ke-6 diblokir 60 detik.

#### US-02 - Dashboard Karyawan (Ringkasan Statistik)

**Sebagai** karyawan, **saya ingin** melihat ringkasan kehadiran bulan berjalan **agar** tahu kondisi kehadiran saya.

**AC:**

- [ ] Menampilkan 6 kartu: **Total Hadir, Terlambat, Izin, Sakit, Cuti, Tidak Hadir** untuk bulan berjalan.
- [ ] Angka dihitung dari `attendances` + `leave_requests` berstatus `approved`; "Tidak Hadir" = hari kerja efektif - (hadir + izin + sakit + cuti).
- [ ] Hari libur (rutin/nasional/khusus) **tidak** dihitung sebagai hari kerja efektif.
- [ ] Kartu "Tidak Hadir" menampilkan tooltip rincian tanggal.
- [ ] Tombol aksi cepat terlihat tanpa scroll di viewport 360x640: **Absen Masuk**, **Absen Pulang**, **Ajukan Izin/Sakit/Cuti**.

#### US-03 - Form Absensi (GPS-validated)

**Sebagai** karyawan, **saya ingin** mencatat absensi masuk/pulang/masuk lembur/pulang lembur dengan validasi lokasi **agar** kehadiran tercatat akurat.

**AC:**

- [ ] Form menampilkan: Nama (readonly), Posisi/Jabatan (readonly), Jenis Absensi (readonly sesuai tombol yang dipilih), Waktu Absensi (otomatis, readonly), Lokasi GPS (otomatis, readonly - menampilkan koordinat + nama titik), Keterangan (opsional, maks 255 karakter), Tombol Submit.
- [ ] Browser meminta izin geolokasi; bila ditolak -> pesan "Akses lokasi diperlukan untuk absensi. Aktifkan GPS dan izinkan akses lokasi pada browser." dan submit diblokir.
- [ ] Validasi radius: jarak ke titik GPS terdaftar **<= 100 meter** (Haversine) -> lolos; **> 100 m** -> absensi ditolak dengan pesan "Anda berada di luar radius absensi (jarak {x} m, maksimal 100 m)."
- [ ] Bila ada >1 titik GPS, sistem memakai titik terdekat; bila titik terdekat > 100 m -> tolak.
- [ ] Bila lokasi tidak bisa diambil (timeout 15 detik) -> submit diblokir dengan pesan error yang menyebut penyebab.
- [ ] Validasi satu kali per hari kerja per jenis: **Masuk, Pulang, Masuk Lembur, Pulang Lembur** masing-masing hanya 1x per tanggal. Submit kedua -> pesan "Anda sudah melakukan absen {jenis} hari ini pukul {jam}."
- [ ] Absensi pada hari libur -> ditolak dengan pesan "Hari ini adalah hari libur: {nama_libur}."
- [ ] Absensi di luar hari kerja yang ditetapkan (default Senin-Jumat) -> ditolak, kecuali jam kerja karyawan dikonfigurasi lain oleh Admin.
- [ ] Absensi pulang sebelum absen masuk -> ditolak dengan pesan "Silakan lakukan absen masuk terlebih dahulu."
- [ ] Status keterlambatan dihitung otomatis: `jam_absen > jam_masuk_karyawan` -> status `terlambat`, selain itu `hadir`. Jam masuk/pulang per karyawan dapat dioverride Admin (default 08.00-17.00).
- [ ] Lokasi GPS (latitude, longitude, akurasi, titik_gps_id) **selalu** disimpan di setiap baris absensi.
- [ ] Respons submit sukses <= 3 detik (p95).
- [ ] Submit idempoten: double-click atau retry jaringan tidak membuat baris duplikat (unique index `user_id + date + type`).

#### US-04 - Kuis Sejarah Islam saat Absen Pulang

**Sebagai** karyawan, **saya ingin** menjawab 1 pertanyaan acak saat absen pulang **agar** menambah wawasan sejarah Islam tanpa menghambat hak absen.

**AC:**

- [ ] Kuis muncul **hanya** pada Jenis Absensi `Pulang` dan `Pulang Lembur`; tidak muncul pada `Masuk` dan `Masuk Lembur`.
- [ ] Soal diambil **acak** dari bank soal aktif (`is_active = true`), 1 soal per absensi, 4 opsi (A-D).
- [ ] Kuis **tidak boleh memblokir** absensi: jawaban salah **tetap** menyimpan absensi; tampilkan popup pembahasan jawaban benar setelah submit.
- [ ] Jawaban benar -> popup "Jawaban benar".
- [ ] Jawaban dan hasil (`kuis_id`, `jawaban_dipilih`, `is_correct`) tersimpan di tabel `quiz_answers` yang terhubung ke `attendance_id`.
- [ ] Bila bank soal kosong -> kuis dilewati, absensi tetap berhasil tanpa pesan error.
- [ ] Opsi "lewati" tidak disediakan; karyawan wajib memilih satu opsi sebelum submit (soal sederhana, bukan penghalang).

#### US-05 - Pengajuan Izin, Sakit, Cuti

**Sebagai** karyawan, **saya ingin** mengajukan izin/sakit/cuti **agar** ketidakhadiran tercatat resmi dan dapat disetujui.

**AC:**

- [ ] Field otomatis: Nama, Posisi/Jabatan, Tanggal Dibuat.
- [ ] Pilihan Jenis Pengajuan: **Izin / Sakit / Cuti** (radio/segmented).
- [ ] **Izin** menampilkan: Tanggal Izin (date), Keperluan Izin (dropdown: Keluarga, Pribadi, Mendesak, Lainnya), Alasan (textarea, wajib, maks 500 karakter).
- [ ] **Sakit** menampilkan: Tanggal Mulai, Tanggal Selesai, Upload Lampiran (pdf/jpg/png, maks 5 MB), Alasan.
  - [ ] Lampiran **wajib** bila durasi > 3 hari; **opsional** bila <= 3 hari.
  - [ ] Validasi: Tanggal Selesai >= Tanggal Mulai.
- [ ] **Cuti** menampilkan: Jenis Cuti (dropdown: Tahunan, Melahirkan, Lainnya), Tanggal Mulai, Tanggal Selesai, Alasan.
  - [ ] Kuota cuti tahunan **maks 12 hari kerja per tahun** per karyawan (berlaku untuk jenis Tahunan).
  - [ ] Pengajuan yang melebihi sisa kuota -> ditolak saat submit: "Sisa kuota cuti tahunan Anda {n} hari."
- [ ] Pengajuan dengan rentang tanggal yang **tumpang tindih** dengan pengajuan lain berstatus `pending`/`approved` -> ditolak.
- [ ] Pengajuan tidak boleh mencakup tanggal yang sudah punya absensi tercatat -> ditolak dengan daftar tanggal konflik.
- [ ] Status pengajuan: `pending` -> `approved` / `rejected`, dengan jejak `reviewed_by`, `reviewed_at`, `review_note`.
- [ ] Riwayat pengajuan menampilkan: jenis, tanggal, status, catatan admin, dan **sisa kuota cuti tahunan**.

#### US-06 - Riwayat Kehadiran Karyawan

**Sebagai** karyawan, **saya ingin** melihat riwayat kehadiran pribadi **agar** rekam jejak transparan.

**AC:**

- [ ] Kolom: Tanggal, Jam Masuk, Jam Pulang, Jam Masuk Lembur, Jam Pulang Lembur, Status (Hadir/Terlambat/Izin/Sakit/Cuti/Tidak Hadir/Libur), Keterangan.
- [ ] Filter periode: pilih bulan/tahun atau rentang tanggal; default bulan berjalan.
- [ ] Pagination 31 baris/halaman, urut tanggal menurun.
- [ ] Baris hasil koreksi admin diberi penanda "Dikoreksi" dengan tooltip alasan koreksi.
- [ ] Hanya menampilkan data milik user yang login (enforced di query level, bukan hanya UI).

#### US-07 - Pengaturan Akun Karyawan

**Sebagai** karyawan, **saya ingin** mengubah profil dan password **agar** akun aman dan data saya benar.

**AC:**

- [ ] Halaman profil menampilkan: Nama, NIP (readonly), Jabatan (readonly), Email, No. Telepon.
- [ ] Ubah password: wajib isi password lama, password baru (min 8 karakter, kombinasi huruf + angka), konfirmasi. Password lama salah -> tolak.
- [ ] Setelah ubah password berhasil -> sesi lain di perangkat lain **tetap** aktif (tidak dipaksa logout), tapi `remember_token` lama di-reset.
- [ ] Email tidak dapat diubah sendiri oleh karyawan (hanya Admin).

#### US-08 - Dashboard Admin: KPI Cards

**Sebagai** admin, **saya ingin** melihat ringkasan kondisi kehadiran hari ini & pengajuan **agar** cepat mengambil tindakan.

**AC:**

- [ ] Statistik kehadiran: Total Karyawan, Hadir Hari Ini, Terlambat, Tidak Hadir, Belum Absen.
- [ ] Statistik pengajuan: Total Izin, Total Sakit, Total Cuti, Menunggu Persetujuan.
- [ ] Kartu "Menunggu Persetujuan" menampilkan badge jumlah dan menjadi tautan langsung ke daftar pengajuan.
- [ ] Data di-refresh otomatis setiap 60 detik tanpa reload halaman penuh (atau ada tombol Refresh).
- [ ] Angka "Hadir Hari Ini" merujuk pada tanggal server (timezone `Asia/Jakarta`), konsisten dengan validasi absensi.

#### US-09 - Persetujuan Pengajuan Izin/Sakit/Cuti

**Sebagai** admin, **saya ingin** melihat, memeriksa, dan menyetujui/menolak pengajuan **agar** ketidakhadiran terkontrol.

**AC:**

- [ ] Daftar pengajuan dengan filter: jenis, status, rentang tanggal, nama karyawan; default `pending` terbaru.
- [ ] Detail pengajuan menampilkan alasan, durasi (jumlah hari kerja), sisa kuota cuti, dan lampiran (buka/download, inline preview untuk PDF & gambar).
- [ ] Aksi **Setujui** / **Tolak** wajib konfirmasi; **Tolak** wajib mengisi catatan alasan (maks 500 karakter).
- [ ] Persetujuan cuti tahunan otomatis mengurangi kuota karyawan sesuai jumlah **hari kerja** dalam rentang (bukan hari kalender).
- [ ] Persetujuan izin/sakit/cuti otomatis mengisi status kehadiran pada tanggal terkait sehingga tidak lagi dihitung "Tidak Hadir".
- [ ] Keputusan tidak dapat dibatalkan setelah disimpan; perubahan hanya melalui koreksi absensi oleh admin (tercatat di audit log).
- [ ] Riwayat keputusan menampilkan: pengaju, jenis, rentang, keputusan, oleh siapa, kapan, catatan.

#### US-10 - Monitoring Aktivitas Absensi

**Sebagai** admin, **saya ingin** memantau absensi karyawan hari ini **agar** bisa menegur/mengoreksi cepat.

**AC:**

- [ ] Tabel monitoring: Nama, Masuk, Pulang, Masuk Lembur, Pulang Lembur, Status, Aksi.
- [ ] Filter cepat: Semua / Sudah Absen Masuk / Belum Absen / Terlambat / Sudah Pulang.
- [ ] Tautan "Lihat Peta" membuka koordinat absensi (Google Maps link) untuk setiap baris.
- [ ] Menampilkan penanda pada baris yang pernah dikoreksi + tautan ke riwayat koreksi.
- [ ] Default menampilkan hari ini; bisa ganti tanggal.
- [ ] Waktu respons halaman < 2 detik untuk 50 karyawan.

#### US-11 - Manajemen Data Karyawan

**Sebagai** admin, **saya ingin** mengelola akun karyawan **agar** data master selalu akurat.

**AC:**

- [ ] Field tambah/edit karyawan: Nama, Jabatan, NIP (**unik**, wajib), Email (**unik**, wajib, format valid), Password (**unik**, wajib), Konfirmasi Password (**unik**, wajib), Jenis kelamin, Tempat lahir, Tanggal Lahir(input berupa tanggal kalender), Agama (dropdown pilihan agama) No. Telepon, Alamat.
- [ ] Password default saat pembuatan akun = **NIP karyawan**; karyawan dianjurkan mengganti password setelah login pertama.
- [ ] Daftar karyawan: pencarian (nama/NIP/email), pagination 20 baris, kolom aksi (Detail, Edit, Hapus, Riwayat Absensi).
- [ ] **Hapus** karyawan = soft delete (data absensi & pengajuan tetap tersimpan untuk audit). Konfirmasi wajib, menyebut nama karyawan.
- [ ] NIP/Email duplikat -> validasi error jelas, data tidak tersimpan.
- [ ] Detail profil menampilkan ringkasan kehadiran bulan berjalan + sisa kuota cuti.
- [ ] Hanya role `admin` yang dapat mengakses seluruh halaman ini (middleware, bukan hanya menyembunyikan menu).

#### US-12 - Pengajuan Koreksi Absensi (oleh Admin)

**Sebagai** admin, **saya ingin** mengisi form koreksi absensi **agar** kesalahan pencatatan (lupa absen, izin telat, pulang cepat) dapat diperbaiki secara tercatat.

**AC:**

- [ ] Koreksi **hanya** dibuat oleh Admin (karyawan tidak punya form ini); karyawan mengabari Admin via WhatsApp di luar sistem.
- [ ] Field: Nama Karyawan (dropdown/search, wajib), Posisi/Jabatan (otomatis readonly), Tanggal Absen (date, wajib, tidak boleh tanggal yang akan datang), Jenis Koreksi (wajib), Alasan Koreksi (wajib, maks 500 karakter).
- [ ] Opsi Jenis Koreksi: Lupa Absen Masuk, Lupa Absen Pulang, Lupa Keduanya, Lupa Absen Masuk Lembur, Lupa Absen Pulang Lembur, Lupa Keduanya Lembur, Penyesuaian Jam Masuk, Penyesuaian Jam Pulang.
- [ ] Field jam yang muncul menyesuaikan jenis koreksi:
  - Lupa Masuk / Penyesuaian Jam Masuk -> **Waktu Masuk Seharusnya**
  - Lupa Pulang / Penyesuaian Jam Pulang -> **Waktu Pulang Seharusnya**
  - Lupa Keduanya -> **Waktu Masuk + Waktu Pulang Seharusnya**
  - Varian Lembur -> field jam masuk/pulang lembur
- [ ] Submit membuat/memperbarui baris `attendances` dengan `source = 'correction'`, `corrected_by`, `correction_reason`, `corrected_at`.
- [ ] Setiap koreksi tercatat di **audit log** (nilai lama -> nilai baru).
- [ ] Koreksi pada tanggal yang ditetapkan hari libur -> ditolak dengan pesan jelas.
- [ ] Koreksi tidak menghapus data asli; riwayat perubahan dapat dilihat di halaman riwayat koreksi.

#### US-13 - Laporan & Rekapitulasi

**Sebagai** admin/pimpinan, **saya ingin** membuat laporan kehadiran **agar** evaluasi kedisiplinan berbasis data.

**AC:**

- [ ] **Laporan Bulanan (ringkasan)**: filter bulan + (opsional) jabatan; kolom: Nama, NIP, Hadir, Terlambat, Tidak Hadir, Izin, Sakit, Cuti, Total Lembur (jam).
- [ ] **Detail per Karyawan**: filter karyawan + periode; kolom: Tanggal, Jam Masuk, Jam Pulang, Jam Masuk Lembur, Jam Pulang Lembur, Status, Keterangan (hadir/tidak hadir/lembur/hari libur/izin/sakit/cuti).
- [ ] Filter periode: bulanan (default bulan berjalan) dan rentang tanggal kustom.
- [ ] Ekspor **PDF** untuk kedua jenis laporan, 1 klik. Nama file: `Laporan-Kehadiran-{bulan}-{tahun}.pdf` dan `Laporan {Nama-Karyawan}-{NIP}-{bulan}-{tahun}.pdf`.
- [ ] Ekspor PDF selesai < 10 detik untuk 50 karyawan x 1 bulan.
- [ ] Angka pada laporan **identik** dengan angka pada dashboard karyawan & KPI admin untuk periode yang sama (satu sumber perhitungan, diuji pada UAT).
- [ ] Laporan PDF mencantumkan header yayasan, periode, dan waktu cetak.

#### US-14 - Manajemen Kuis Sejarah Islam (Admin)

**Sebagai** admin, **saya ingin** mengelola bank soal kuis **agar** konten edukasi tetap relevan.

**AC:**

- [ ] CRUD soal: Pertanyaan (wajib, maks 500 karakter), Opsi A/B/C/D (semua wajib), Kunci Jawaban (A/B/C/D), Pembahasan (wajib, maks 1000 karakter).
- [ ] Validasi: bila 0 soal aktif, kuis otomatis dilewati (absensi tetap berhasil).
- [ ] Daftar soal: pencarian, filter status, pagination 20 baris.
- [ ] Hapus soal = soft delete; jawaban historis tetap menampilkan teks soal (snapshot disimpan di `quiz_answers`).
- [ ] **Hasil & Statistik Kuis**: daftar pengerjaan (karyawan, tanggal, soal, jawaban, benar/salah), plus ringkasan: total pengerjaan, % benar, dan soal dengan tingkat salah tertinggi.

#### US-15 - Manajemen Hari Libur (Admin)

**Sebagai** admin, **saya ingin** mengatur hari libur **agar** sistem tidak menghitung ketidakhadiran pada tanggal libur.

**AC:**

- [ ] Hari libur **rutin** default: Sabtu & Minggu (hari dalam minggu, dapat diubah Admin).
- [ ] Hari libur **nasional**: tambah tanggal + nama, satu per satu.
- [ ] Hari libur **khusus yayasan**: tambah tanggal + nama + keterangan.
- [ ] CRUD hari libur (tambah, ubah, hapus) dengan konfirmasi hapus.
- [ ] Tanggal libur duplikat -> ditolak dengan pesan jelas.
- [ ] Pada tanggal libur: absensi tidak diwajibkan, tidak dihitung "Tidak Hadir"/"Terlambat", dan muncul label "Libur - {nama}" di riwayat.
- [ ] Perubahan hari libur rutin disimpan dengan `effective_from` sehingga perhitungan historis tidak berubah mundur.

#### US-16 - Pengaturan Sistem (Admin)

**Sebagai** admin, **saya ingin** mengatur jam kerja per karyawan dan titik GPS **agar** validasi absensi sesuai kondisi nyata.

**AC:**

- [ ] Jam kerja default global: Masuk 08.00, Pulang 17.00; dapat diubah Admin.
- [ ] Override jam masuk/pulang **per karyawan**; bila kosong -> pakai default global.
- [ ] Titik GPS: daftar (nama, latitude, longitude), tambah, hapus. Radius default **100 m**, dapat diubah Admin.
- [ ] Titik GPS dapat dipilih di peta (klik) atau input koordinat manual; validasi latitude -90..90, longitude -180..180.
- [ ] Minimal 1 titik GPS harus ada; bila 0 -> absensi diblokir dengan pesan "Admin belum mengatur lokasi absensi."
- [ ] Hapus titik GPS memerlukan konfirmasi dan **tidak** mengubah data absensi historis (baris absensi menyimpan snapshot koordinat).

#### US-17 - Pengaturan Akun Admin & Audit Log

**Sebagai** admin, **saya ingin** mengubah profil/password dan melihat jejak aktivitas **agar** akun aman dan perubahan dapat dipertanggungjawabkan.

**AC:**

- [ ] Ubah profil: Nama, Email (unik, valid), No. Telepon.
- [ ] Ubah password: password lama wajib, password baru min 8 karakter (huruf + angka), konfirmasi.
- [ ] **Audit Log** mencatat minimal: login/logout, CRUD karyawan, keputusan pengajuan, koreksi absensi, perubahan pengaturan jam/GPS, CRUD hari libur, CRUD kuis.
- [ ] Setiap entri audit: aktor, aksi, entitas, `entity_id`, nilai lama (JSON), nilai baru (JSON), IP, user agent, timestamp.
- [ ] Daftar audit log: filter aktor, jenis aksi, rentang tanggal; read-only, tidak dapat dihapus dari UI.
- [ ] Retensi audit log minimal **2 tahun**.

### 2.3 Non-Goals (Tidak Dibangun di Versi Ini)

- **Payroll / penggajian** dan perhitungan insentif lembur dalam rupiah.
- **Mobile app native** (Android/iOS). Akses mobile via browser responsif.
- **Fingerprint / face recognition** / integrasi mesin absen fisik.
- Multi-cabang / multi-yayasan (single tenant).
- Notifikasi WhatsApp otomatis (pengajuan koreksi tetap manual via WA Admin).
- Impor massal hari libur nasional dari kalender pemerintah.
- Absensi offline (PWA/service worker) - memerlukan koneksi internet.
- SSO / login pihak ketiga (Google, Microsoft).
- Dashboard analitik lanjutan (grafik tren multi-tahun, prediksi).

---

## 3. AI System Requirements

**Tidak berlaku.** Tidak ada komponen AI/ML di versi ini. Kuis Sejarah Islam memakai bank soal statis dengan kunci jawaban deterministik - bukan model generatif, tidak ada pemanggilan LLM, tidak ada evaluasi model.

Bila di masa depan ditambahkan pembuatan soal otomatis, bagian ini wajib diisi: kandidat model, tool/API, strategi evaluasi (golden set >= 100 soal, akurasi faktual >= 95%, review manusia wajib sebelum publish), dan guardrail biaya.

---

## 4. Technical Specifications

### 4.1 Architecture Overview

```
[Browser Karyawan/Admin]
      | HTTPS
      v
[Laravel App - Blade + Alpine.js + Tailwind]
  |-- Auth (session, remember_token, rate limit)
  |-- Middleware: role:karyawan | role:admin
  |-- AttendanceService   -> validasi radius (Haversine), idempotensi, status
  |-- LeaveService        -> kuota cuti, overlap check
  |-- CorrectionService   -> koreksi + audit
  |-- ReportService       -> agregasi + PDF (barryvdh/laravel-dompdf)
  |-- QuizService         -> random soal aktif, simpan jawaban
  +-- AuditObserver       -> semua model kritis
      |
      v
[MySQL 8 - InnoDB, utf8mb4]
      |
      +--> [Storage lokal: lampiran surat dokter, PDF sementara]
```

**Stack (dikonfirmasi):** Laravel + MySQL, render server-side dengan Blade. Tanpa SPA framework. Interaksi dinamis (GPS, peta, popup kuis) memakai Alpine.js + Leaflet agar tidak menambah build tool kompleks.

**Prinsip:** satu sumber kebenaran perhitungan kehadiran (`AttendanceService`), dipakai ulang oleh dashboard karyawan, KPI admin, monitoring, dan laporan - supaya angka konsisten (AC US-13).

### 4.2 Data Model (ringkas)

| Tabel                    | Kolom kunci                                                                                                                                                                                                                                       | Constraint penting                                    |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `users`                  | id, name, nip, jabatan, email, password, phone, role, is_active, jam_masuk, jam_pulang, deleted_at                                                                                                                                                | UNIQUE(nip), UNIQUE(email)                            |
| `attendances`            | id, user_id, date, type (`masuk`/`pulang`/`masuk_lembur`/`pulang_lembur`), time, latitude, longitude, gps_accuracy, gps_point_id, status (`hadir`/`terlambat`), note, source (`self`/`correction`), corrected_by, correction_reason, corrected_at | UNIQUE(user_id, date, type)                           |
| `attendance_corrections` | id, attendance_id, user_id, date, correction_type, old_values JSON, new_values JSON, reason, created_by, created_at                                                                                                                               | FK attendance_id                                      |
| `leave_requests`         | id, user_id, type (`izin`/`sakit`/`cuti`), leave_subtype, start_date, end_date, purpose, reason, attachment_path, working_days, status, reviewed_by, reviewed_at, review_note                                                                     | INDEX(user_id, status), CHECK(end_date >= start_date) |
| `leave_quotas`           | id, user_id, year, quota, used                                                                                                                                                                                                                    | UNIQUE(user_id, year)                                 |
| `holidays`               | id, name, date, type (`rutin`/`nasional`/`khusus`), day_of_week, effective_from                                                                                                                                                                   | UNIQUE(date) untuk nasional/khusus                    |
| `gps_points`             | id, name, latitude, longitude, radius_m (default 100), is_active                                                                                                                                                                                  | latitude/longitude NOT NULL                           |
| `quizzes`                | id, question, option_a..d, correct_option, explanation, is_active, deleted_at                                                                                                                                                                     | INDEX(is_active)                                      |
| `quiz_answers`           | id, quiz_id, attendance_id, user_id, question_snapshot, chosen_option, is_correct, answered_at                                                                                                                                                    | FK attendance_id                                      |
| `settings`               | key, value, type                                                                                                                                                                                                                                  | UNIQUE(key)                                           |
| `audit_logs`             | id, user_id, action, entity_type, entity_id, old_values JSON, new_values JSON, ip_address, user_agent, created_at                                                                                                                                 | INDEX(created_at), INDEX(user_id)                     |

Timezone aplikasi: **`Asia/Jakarta`**. Semua perbandingan tanggal absensi memakai tanggal lokal server, bukan UTC.

### 4.3 Integration Points

| Integrasi                                             | Fungsi                                                   | Catatan                                                                                                                                                                       |
| ----------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Browser Geolocation API** (`navigator.geolocation`) | Ambil koordinat absensi                                  | HTTPS **wajib** (kecuali `localhost`). Timeout 15 detik, `enableHighAccuracy: true`. Akurasi rendah ditampilkan sebagai peringatan, tidak memblokir; radius tetap divalidasi. |
| **Leaflet + OpenStreetMap**                           | Peta pemilihan titik GPS (admin), preview lokasi absensi | Tanpa API key, tanpa biaya.                                                                                                                                                   |
| **SMTP email**                                        | Reset password                                           | Kredensial di `.env`.                                                                                                                                                         |
| **DomPDF (`barryvdh/laravel-dompdf`)**                | Ekspor laporan PDF                                       | Satu-satunya dependency baru yang dibutuhkan.                                                                                                                                 |
| **Google Maps deep link**                             | Tautan "Lihat Peta" dari koordinat absensi               | Hanya URL, tanpa API key/SDK.                                                                                                                                                 |
| **WhatsApp (manual, di luar sistem)**                 | Karyawan mengabari admin untuk koreksi absensi           | Tidak diotomasi (Non-Goal).                                                                                                                                                   |

### 4.4 Security & Privacy

- **Autentikasi:** Laravel session auth + `Hash::make()` (bcrypt). Password tidak pernah disimpan/di-log plaintext. Password default = NIP adalah risiko yang diketahui; mitigasi: banner wajib ganti password + audit login.
- **Otorisasi:** middleware `role:admin` / `role:karyawan` di setiap route group; **setiap** query data karyawan difilter `where('user_id', auth()->id())` - bukan hanya disembunyikan di UI. Gunakan Laravel Policy untuk resource.
- **CSRF:** token pada semua form POST/PUT/DELETE (default Laravel).
- **Validasi input di trust boundary:** semua request lewat FormRequest; validasi koordinat, tanggal, ukuran & MIME lampiran (`mimes:pdf,jpg,jpeg,png`, maks 5 MB); file disimpan dengan nama UUID agar nama asli tidak dieksekusi/dipath-traverse.
- **Rate limiting:** login 5/menit; submit absensi 10/menit/user; form pengajuan 5/menit/user.
- **Data pribadi (UU PDP No. 27/2022):** yang disimpan - nama, NIP, email, telepon, jabatan, **koordinat GPS**, dan lampiran medis (surat dokter). Surat dokter termasuk data kesehatan -> akses dibatasi hanya Admin, disimpan di disk privat (bukan `public/`), disajikan lewat route terautentikasi, tidak pernah di-commit ke repo.
- **Retensi:** data absensi & pengajuan disimpan minimal **5 tahun**; audit log minimal **2 tahun**; lampiran surat dokter dihapus setelah **1 tahun** kecuali terkait sengketa.
- **Backup:** dump MySQL harian, retensi 30 hari, disimpan terpisah dari server aplikasi.
- **Transport:** HTTPS wajib di produksi (Let's Encrypt). Geolocation API tidak berfungsi pada HTTP non-localhost.
- **Logging:** jangan log koordinat presisi penuh atau isi lampiran di file log aplikasi; log hanya `user_id` + hasil validasi.
- **Anti-abuse GPS:** radius 100 m memakai koordinat dari browser sehingga dapat dipalsukan (mock location) - risiko diterima untuk skala < 50 karyawan, dimitigasi dengan audit log + monitoring admin. Bila dibutuhkan kelak: tambah foto selfie bergeotag atau QR di lokasi.

### 4.5 Performa & Batasan Teknis

| Aspek                            | Target                                                                           |
| -------------------------------- | -------------------------------------------------------------------------------- |
| Jumlah pengguna aktif            | < 50 karyawan (dikonfirmasi)                                                     |
| Submit absensi (p95)             | < 3 detik                                                                        |
| Halaman dashboard/monitoring     | < 2 detik                                                                        |
| Ekspor PDF 50 karyawan x 1 bulan | < 10 detik                                                                       |
| Ukuran lampiran                  | maks 5 MB per file                                                               |
| Retensi baris absensi            | ~50 x 250 hari kerja x 4 jenis ~ 50.000 baris/tahun (MySQL biasa, tanpa partisi) |

### 4.6 Rencana Pengujian

- **Unit test (PHPUnit):** Haversine radius (batas 99 m lolos / 101 m tolak), kalkulasi status terlambat, kuota cuti tahunan, overlap pengajuan, hari kerja efektif (mengecualikan libur).
- **Feature test:** middleware role (karyawan tidak bisa akses route admin), idempotensi absensi (submit 2x -> 1 baris), kuis salah tetap menyimpan absensi.
- **UAT manual:** alur end-to-end karyawan (login -> absen masuk -> absen pulang + kuis -> ajukan cuti -> lihat riwayat) dan admin (setujui -> koreksi -> ekspor PDF).
- **Uji perangkat:** minimal 1 Android Chrome, 1 iOS Safari, 1 desktop Chrome (GPS + kamera upload).

---

## 5. Risks & Roadmap

### 5.1 Phased Rollout

**MVP (target: 6-8 minggu)** - cukup untuk operasional harian.

- Auth (login karyawan/admin, logout, forgot password, remember me)
- Manajemen karyawan (CRUD + soft delete)
- Absensi 4 jenis dengan validasi GPS radius + validasi 1x/hari + status terlambat
- Dashboard karyawan (kartu statistik + riwayat kehadiran)
- Pengajuan izin/sakit/cuti + persetujuan admin + kuota cuti 12 hari
- Pengaturan hari libur (rutin + nasional + khusus)
- Pengaturan jam kerja & titik GPS
- Laporan bulanan + detail per karyawan + ekspor PDF
- Audit log dasar

**v1.1 (target: +3-4 minggu)** - penyempurnaan operasional.

- Kuis Sejarah Islam (bank soal + tampil saat absen pulang + statistik hasil)
- Koreksi absensi oleh admin (8 jenis koreksi) + riwayat koreksi
- Monitoring aktivitas real-time (filter, tautan peta)
- Lembur penuh (masuk/pulang lembur di laporan)
- Banner wajib ganti password default

**v2.0 (target: kuartal berikutnya, opsional)**

- Foto selfie bergeotag sebagai faktor kedua absensi
- Impor massal hari libur nasional
- Notifikasi email/WA otomatis untuk keputusan pengajuan
- Multi-lokasi dengan radius berbeda per titik
- Grafik tren kehadiran multi-bulan

### 5.2 Technical Risks

| Risiko                                                 | Dampak                              | Probabilitas | Mitigasi                                                                                                                 |
| ------------------------------------------------------ | ----------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------ |
| **GPS tidak akurat / ditolak browser** di dalam gedung | Karyawan gagal absen                | Tinggi       | Tampilkan akurasi & jarak; toleransi radius 100 m; sediakan alur koreksi admin; edukasi "izinkan lokasi" saat onboarding |
| **HTTPS belum aktif** saat uji lokal via IP LAN        | Geolocation API gagal total         | Sedang       | Uji di `localhost` atau aktifkan HTTPS sejak awal (Laragon valet/SSL)                                                    |
| **Mock location / fake GPS**                           | Data absensi tidak valid            | Sedang       | Diterima sebagai risiko (skala < 50); audit log + spot-check admin; upgrade ke foto selfie di v2.0                       |
| **Password default = NIP** mudah ditebak               | Pengambilalihan akun                | Tinggi       | Banner wajib ganti, rate limit login, audit login gagal                                                                  |
| **Timezone drift** (server UTC vs WIB)                 | Salah hitung terlambat & hari kerja | Sedang       | Set `APP_TIMEZONE=Asia/Jakarta`, satu fungsi tanggal terpusat, feature test                                              |
| **Laporan PDF lambat** untuk periode panjang           | Admin menunggu, timeout             | Rendah       | Batasi rentang maks 1 tahun; query agregat ter-index; uji beban 50 karyawan                                              |
| **Angka laporan beda dengan dashboard**                | Ketidakpercayaan pada sistem        | Sedang       | Satu `AttendanceService` untuk semua perhitungan; feature test konsistensi                                               |
| **Data lampiran medis bocor**                          | Pelanggaran UU PDP                  | Rendah       | Disk privat + route terautentikasi + akses khusus admin                                                                  |
| **Kuota cuti salah hitung** (hari kerja vs kalender)   | Sengketa HR                         | Sedang       | Hitung `working_days` dengan mengecualikan libur; unit test; tampilkan rincian sebelum approve                           |
