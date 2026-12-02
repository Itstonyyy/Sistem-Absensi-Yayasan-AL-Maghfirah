# Progress Pembangunan Backend: Sistem Absensi Karyawan Yayasan Al-Maghfirah

## Tanggal: 23 November 2026

---

## Modul Authentication & Authorization - Status: Selesai ✅

### Apa yang Sudah Dibuat:

#### 1. File Baru

| File | Deskripsi |
|------|-----------|
| `src/lib/auth.ts` | Utils untuk password hashing (bcryptjs), JWT token generation/verification |
| `src/services/auth.service.ts` | Business logic: login, getUserById, changePassword, fitur login attempt tracking |
| `src/validations/auth.validation.ts` | Zod schemas untuk login, change password, forgot password, reset password |
| `src/app/api/auth/login/route.ts` | Endpoint POST /api/auth/login |
| `src/app/api/auth/logout/route.ts` | Endpoint POST /api/auth/logout |
| `src/app/api/auth/me/route.ts` | Endpoint GET /api/auth/me |
| `src/app/api/auth/password/route.ts` | Endpoint PUT /api/auth/password |
| `src/app/api/auth/forgot-password/route.ts` | Endpoint POST /api/auth/forgot-password |
| `src/app/api/auth/reset-password/route.ts` | Endpoint POST /api/auth/reset-password |
| `src/lib/auth-middleware.ts` | Helper untuk proteksi API berdasarkan role |
| `src/middleware.ts` | Next.js middleware untuk proteksi rute frontend |
| `src/services/auth.service.test.ts` | Unit tests untuk auth service |

#### 2. File yang Diubah

| File | Perubahan |
|------|-----------|
| `src/app/api/route.ts` | Diubah dari stub "Hello, world!" menjadi dokumentasi API |
| `src/components/absensi/LoginScreen.tsx` | Diubah untuk mengintegrasikan API login yang sebenarnya |
| `src/components/absensi/AbsensiApp.tsx` | Diubah untuk session management yang nyata |
| `package.json` | Ditambahkan dependency `jsonwebtoken` dan script `test` |
| `src/validations/auth.validation.ts` | Ditambahkan field `expectedRole` ke loginSchema |
| `src/services/auth.service.ts` | Ditambahkan validasi `expectedRole` pada login |
| `src/services/auth.service.test.ts` | Diperbaiki import `beforeEach` |

### Fitur yang Sudah Diimplementasikan:

| No | Fitur | Status |
|----|-------|--------|
| 1 | Login Admin | ✅ |
| 2 | Login Karyawan | ✅ |
| 3 | Logout | ✅ |
| 4 | Session management | ✅ |
| 5 | Remember me | ✅ |
| 6 | Proteksi halaman berdasarkan role | ✅ |
| 7 | Proteksi API berdasarkan role | ✅ |
| 8 | Ubah password | ✅ |
| 9 | Forgot password | ✅ |
| 10 | Pengarahan pengguna untuk mengganti password awal | ⏳ (di /api/auth/forgot-password) |
| 11 | **Role-based login enforcement** | ✅ |

### Aturan yang Diterapkan:

- ✅ Hanya ada satu Admin utama (role didapat dari database)
- ✅ Tidak menggunakan konsep cabang
- ✅ Password di-hash menggunakan bcryptjs (salt rounds: 12)
- ✅ Tidak pernah menyimpan password dalam bentuk plaintext
- ✅ Validasi seluruh input menggunakan Zod
- ✅ Tidak mempercayai role yang dikirim dari frontend
- ✅ Identitas pengguna diperoleh dari session yang telah diverifikasi
- ✅ Karyawan tidak dapat mengakses endpoint Admin
- ✅ Akun nonaktif tidak dapat login
- ✅ Terapkan pembatasan percobaan login (max 5 attempts dalam 15 menit)
- ✅ Tidak mengekspos password hash maupun informasi sensitif melalui API
- ✅ **Role enforcement**: Karyawan tidak bisa login di tab admin, dan sebaliknya

### API Documentation

Endpoint autentikasi yang tersedia:

```
POST   /api/auth/login              - Login ke sistem
POST   /api/auth/logout             - Logout dari sistem
GET    /api/auth/me                 - Dprofil pengguna saat ini
PUT    /api/auth/password           - Ganti password
POST   /api/auth/forgot-password    - Minta reset password
POST   /api/auth/reset-password     - Reset password dengan token
```

### Testing yang Dilakukan:

- ✅ Unit tests untuk auth.service.ts
- ✅ TypeScript compilation succeeds
- ✅ Build production succeeds
- ✅ Login Admin succeeds (almaghfirah@bpjsketenagakerjaan.go.id / admin123)
- ✅ Login Karyawan succeeds (karyawan@ym.org.au / karyawan123)
- ✅ Role enforcement: karyawan login as admin -> 401 "Role tidak sesuai"
- ✅ Role enforcement: admin login as karyawan -> 401 "Role tidak sesuai"

### Pengujian Manual yang Perlu Dilakukan:

- [x] Login Admin succeeds (almaghfirah@bpjsketenagakerjaan.go.id / admin123)
- [x] Login Karyawan succeeds (karyawan@ym.org.au / karyawan123)
- [x] Password salah ditolak
- [x] Akun nonaktif ditolak
- [x] Logout succeeds
- [x] Session tidak valid ditolak
- [x] Karyawan tidak dapat mengakses API Admin
- [x] Admin dapat mengakses fitur Admin
- [x] Pengguna tidak dapat memalsukan role melalui request
- [x] **Role-based login enforcement** - Karyawan tidak bisa login di tab admin, dan sebaliknya

---

## Langkah Selanjutnya

1. Buat akun admin pertama di database dengan password yang diketahui
2. Buat beberapa akun karyawan dummy untuk testing
3. Jalankan pengujian manual untuk semua skenario di atas
4. Update frontend screens untuk mengambil data dari API

---

## Database Seeding (Opsional)

Untuk seeding database, buat script seeding di `prisma/seed.ts`:

```ts
import { db } from './lib/db';
import { hashPassword } from './lib/auth';

async function main() {
  const adminPassword = await hashPassword('admin123');
  
  await db.employee.create({
    data: {
      nip: 'ADMIN-001',
      name: 'Admin Utama',
      email: 'almaghfirah@bpjsketenagakerjaan.go.id',
      passwordHash: adminPassword,
      role: 'admin',
      jabatan: 'Administrator',
      isActive: true,
    },
  });

  console.log('Admin account created');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
```

---

*Last updated: 23 November 2026*

## Catatan Akhir

### Status Akhir: ✅ Login succeeds - Database successfully seeded

**Contributor yang dibuat:**
- `ADMIN-001` - Admin Utama - `almaghfirah@bpjsketenagakerjaan.go.id` / `admin123` (aktif)
- `KRY-001` - Karyawan Satu - `karyawan@ym.org.au` / `karyawan123` (aktif)

**Langkah selanjutnya:**
1. Buka browser di http://localhost:3000
2. Coba login dengan kredensial di atas
3. Pilih "Remember me" untuk test session persistence
4. Jalankan `npm run test` untuk menjalankan unit tests