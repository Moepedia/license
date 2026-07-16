# rexnh Key Console

Website key validation gratis untuk script Lua kamu (menggantikan sistem
"Grandfuscator" di dokumentasi lama, sekarang pakai nama **rexnh**).

Fitur:
- Generate key otomatis atau tambah manual, dengan catatan internal
- Batas jumlah device per key (atau tanpa batas)
- Batas waktu aktif key dalam zona **WIB / UTC+7** (atau tanpa batas)
- Lacak semua device yang memakai sebuah key (tab **Device**)
- Blokir device tertentu tanpa mematikan seluruh key
- Matikan (disable) key tanpa menghapus, atau hapus permanen
- Dashboard auto-sync (polling tiap 15 detik) — data device & status selalu terbaru
- API publik untuk dipanggil dari script Lua (`fetch()`), lihat `scripts/rexnh-key-check.lua`

## 1. Jalankan di lokal (opsional, untuk testing)

```bash
npm install
cp .env.example .env
# isi DATABASE_URL dengan Postgres lokal/online, dan SESSION_SECRET bebas
npx prisma migrate dev --name init
npm run seed        # buat admin pertama dari ADMIN_USERNAME/ADMIN_PASSWORD di .env
npm run dev
```

Buka `http://localhost:3000` → otomatis diarahkan ke `/login`.

## 2. Deploy ke Railway (direkomendasikan)

Kenapa Railway dan bukan Vercel/Netlify/Replit? Website ini butuh backend
yang selalu hidup + database persisten (buat nyimpen key & device), bukan
cuma halaman statis. Railway paling pas & gratis untuk kebutuhan itu.

Langkah-langkah:

1. Push folder ini ke repo GitHub baru (public atau private, bebas).
2. Buka [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo** → pilih repo kamu.
3. Di project yang sama, klik **+ New** → **Database** → **Add PostgreSQL**.
   Railway otomatis membuatkan variabel `DATABASE_URL`.
4. Buka service web kamu → tab **Variables**, tambahkan:
   - `DATABASE_URL` → klik "Add Reference" lalu pilih punya Postgres (biar otomatis nyambung)
   - `SESSION_SECRET` → isi string acak panjang (boleh generate di https://generate-secret.vercel.app/32)
   - `ADMIN_USERNAME` → username login kamu
   - `ADMIN_PASSWORD` → password login kamu (nanti bisa diganti lewat DB langsung kalau perlu)
5. Tab **Settings** → **Build Command**: `npx prisma migrate deploy && npm run build`
   **Start Command**: `npm run start`
6. Deploy. Setelah berhasil, buka **Shell** service (atau jalankan sekali lewat Railway CLI) untuk membuat admin pertama:
   ```bash
   npm run seed
   ```
7. Buka domain yang diberikan Railway (atau connect custom domain di tab **Settings → Domains**), login dengan admin yang baru dibuat.

## 3. Hubungkan ke script Lua

1. Di dashboard, klik **+ Buat Key** untuk bikin key manual (kosongkan field
   key untuk generate otomatis format `REXNH-KEY-XXXXXXXX`).
2. Buka `scripts/rexnh-key-check.lua`, ganti `YOUR_API_BASE` dengan domain
   Railway kamu, taruh script itu di baris paling atas script utama.
3. Setiap device yang menjalankan script akan otomatis muncul di tab
   **Device** pada halaman detail key — dari situ kamu bisa blokir device
   tertentu kalau key-nya dibagikan tanpa izin.

## 4. Struktur singkat

```
app/
  login/               halaman login admin
  dashboard/           daftar key + form buat key baru
  dashboard/keys/[id]  detail key: tab Detail & tab Device
  api/auth/...         login/logout admin
  api/keys/...         CRUD key + block/unblock/hapus device (perlu login)
  api/rexnh-keyvalidation  endpoint publik yang dipanggil dari Lua
prisma/schema.prisma   model AdminUser, ApiKey, Device
scripts/rexnh-key-check.lua  template integrasi buat script executor
```

## Catatan

- Semua waktu expired disimpan UTC di database, tapi ditampilkan &
  diinput dalam WIB (UTC+7) di dashboard.
- Endpoint publik hanya butuh `checkkey` & `device_id` — tidak ada data
  sensitif yang bisa diakses lewat sana selain status valid/tidak.
- Ganti `SESSION_SECRET` dan password admin sebelum dipakai serius.
