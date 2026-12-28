# Sewa Kamera

Website rental kamera, lensa, lighting, dan aksesori. Penyewa memilih tanggal, melihat unit yang benar-benar kosong, lalu memesan. Admin menyetujui pesanan, mencatat serah terima dan pengembalian, serta mengatur stok. Pembayaran hanya simulasi.

![Beranda dengan rak alat dan label stok](docs/gambar/beranda.png)

| Katalog | Kalender admin |
| --- | --- |
| ![Katalog](docs/gambar/katalog.png) | ![Kalender](docs/gambar/kalender-admin.png) |

## Masalah yang diselesaikan

Rental kecil biasanya mencatat pesanan lewat chat, sehingga satu kamera bisa dijanjikan ke dua orang. Di sini setiap pesanan mengunci **unit fisik tertentu** untuk rentang tanggal tertentu, dan database menolak jadwal yang bertabrakan.

## Fitur

- **Penyewa:** pilih tanggal sekali untuk semua halaman, cari dan saring katalog (bisa dibagikan lewat URL), keranjang, checkout, simulasi bayar dengan batas 2 jam, batal, riwayat, profil, reset password.
- **Admin:** ringkasan hari ini, persetujuan, serah terima, pengembalian dengan denda telat dan biaya kerusakan, kalender per unit, peringatan bila unit yang telat sudah dipesan orang berikutnya, kelola alat, unit, dan foto.

## Menjalankan di komputer sendiri

Butuh Node.js 22 atau lebih baru. Tidak perlu akun Supabase maupun Docker.

```powershell
npm install
npm run lokal
```

Buka http://localhost:5173. Halaman masuk punya tombol akun demo penyewa dan admin.

`npm run lokal` menjalankan PostgreSQL sungguhan beserta tiruan kecil Auth, REST, dan Storage Supabase. SQL di `supabase/migrations` 0001 sampai 0003 dipakai apa adanya. `pg_cron` (0004) diganti pewaktu di server lokal. Tautan reset password ditulis ke `.lokal/email-terakhir.txt`. Untuk mengulang dari data awal: `npm run lokal -- --reset`.

## Tes

```powershell
npm test
npx playwright install chromium
npm run test:e2e
```

- `npm test`: aturan bisnis, tanggal, dan fungsi database, termasuk 12 pemesanan bersamaan untuk 2 unit.
- `npm run test:e2e`: alur penyewa dan admin di browser, dua penyewa berebut unit terakhir, akses halaman, serta tampilan di 360, 768, dan 1440 px.

Tanpa mengunduh browser, pakai Edge yang sudah terpasang: `$env:PW_CHANNEL='msedge'; npm run test:e2e`.

## Memasang di Supabase

Project `sewa-kamera` (ref `csjcuabdfpkyqglvtpsa`, Singapura) sudah berisi keempat migrasi dan `seed.sql`. Jangan jalankan `db push` ke project itu: riwayat migrasinya memakai nomor versi lain, sehingga file yang sama akan dicoba lagi. Langkah di bawah hanya untuk project baru.

1. Buat project Supabase, lalu jalankan migrasi. Perintah terakhir mengubah database project tersebut dan meminta konfirmasi (CLI v3 memakai database lokal bila `--remote` tidak ditulis):

   ```powershell
   npx supabase init
   npx supabase login
   npx supabase link --project-ref ISI_REF_PROJECT
   npx supabase db push --remote
   ```

   Alternatifnya, tempel keempat file `supabase/migrations` berurutan di SQL Editor.
   Paket gratis hanya mengizinkan dua project aktif, dihitung dari semua organisasi tempat kamu menjadi Owner atau Administrator.
2. Jalankan `supabase/seed.sql` di SQL Editor untuk mengisi kategori, alat, dan unit contoh.
3. Salin `.env.example` menjadi `.env.local`, isi Project URL dan **publishable key**. Jangan pernah memakai secret key atau service role key.
   Email bawaan Supabase hanya terkirim ke anggota tim project, maksimal 2 per jam. Agar orang lain bisa mendaftar dan mereset password, pasang SMTP sendiri di Authentication. Alternatif untuk demo: matikan Confirm email, tetapi reset password tetap butuh SMTP.
4. Jalankan `npm run dev`, lalu buat akunmu lewat halaman daftar. Jadikan admin lewat SQL Editor:

   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'emailmu@contoh.com');
   ```
5. Opsional, untuk demo publik: buat akun `penyewa@example.com` dan `admin@example.com` di Authentication > Users dengan Auto Confirm, lalu jalankan `supabase/demo.sql`. Skrip ini menghapus dan membuat ulang pesanan milik akun demo penyewa. Agar tombol demo muncul, isi `VITE_DEMO_PENYEWA` dan `VITE_DEMO_ADMIN` dengan format `email:password`. Nilainya terlihat publik, dan siapa pun bisa mengubah data lewat akun admin demo.

## Hosting di Vercel

1. Unggah kode ke repository GitHub. `.env.local` sudah diabaikan Git.
2. Di Vercel pilih Add New > Project, lalu impor repository. Framework: Vite, build: `npm run build`, output: `dist`.
3. Isi Environment Variables: `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY`, ditambah dua variabel demo bila dipakai. Nilai ini dibaca saat build, jadi deploy ulang setelah mengubahnya.
4. Setelah alamat situs didapat, buka Supabase > Authentication > URL Configuration:
   - Site URL: `https://ALAMATMU.vercel.app`
   - Redirect URLs: `https://ALAMATMU.vercel.app/**` dan `http://localhost:5173/**`
5. Coba daftar, reset password, lalu satu pesanan sampai selesai di situs yang sudah online.

`vercel.json` membuat halaman seperti `/katalog` tetap terbuka saat dimuat ulang.

## Database

```mermaid
erDiagram
  profiles ||--o{ bookings : membuat
  bookings ||--|{ booking_items : berisi
  units ||--o{ booking_items : dikunci
  products ||--o{ booking_items : dicatat
  products ||--o{ units : memiliki
  products ||--o{ product_images : memiliki
  categories ||--o{ products : mengelompokkan
```

```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> paid : simulasi bayar
  pending --> expired : lewat 2 jam
  pending --> cancelled
  paid --> confirmed : admin menyetujui
  paid --> cancelled
  confirmed --> ongoing : serah terima
  confirmed --> cancelled : admin
  ongoing --> completed : pengembalian
```

### Kenapa booking dobel tidak bisa terjadi

1. Browser hanya mengirim tanggal, alat, jumlah, dan catatan ke fungsi `create_booking`. Tabel pesanan tidak bisa ditulis langsung.
2. Fungsi itu mengunci baris produk (`for update`), sehingga dua pemesanan alat yang sama diproses bergantian, lalu memilih unit yang kosong dan menghitung harga dari database.
3. Sebagai pengaman terakhir, tabel `booking_items` punya aturan berikut. PostgreSQL menolak dua periode yang bertabrakan pada unit yang sama, apa pun jalur masuknya:

   ```sql
   constraint no_double_booking
     exclude using gist (unit_id with =, period with &&) where (is_blocking)
   ```

Tanggal kembali ikut terkunci, jadi unit yang kembali tanggal 12 baru bisa dipesan mulai tanggal 13.

## Stack

React, TypeScript, Vite, React Router, Tailwind CSS, TanStack Query, React Hook Form, Zod, date-fns, React DayPicker, Lucide, Motion, Supabase, Vitest, Playwright.

Foto berasal dari Wikimedia Commons dengan lisensi CC0, CC BY, dan CC BY-SA. Pembuat dan lisensinya ada di `src/lib/photo-credits.json` dan di tautan "Kredit foto" di bagian bawah situs.
