// Satu tempat untuk mengubah kode error menjadi pesan yang dibaca pengguna.
const PESAN: Record<string, string> = {
  NOT_AVAILABLE: 'Alat ini baru saja habis untuk tanggal tersebut. Ubah tanggal atau jumlahnya.',
  INVALID_DATES: 'Tanggal tidak valid. Pilih mulai hari ini, maksimal 30 hari.',
  INVALID_QTY: 'Jumlah alat minimal 1.',
  EMPTY_CART: 'Keranjang masih kosong.',
  PRODUCT_NOT_FOUND: 'Alat ini sudah tidak disewakan. Hapus dari keranjang untuk melanjutkan.',
  LOGIN_REQUIRED: 'Masuk dulu untuk membuat pesanan.',
  PAYMENT_NOT_ALLOWED: 'Batas bayar sudah lewat atau pesanan sudah diproses.',
  CANCEL_NOT_ALLOWED: 'Pesanan ini sudah tidak bisa dibatalkan.',
  INVALID_STATUS: 'Status pesanan sudah berubah. Muat ulang halaman.',
  ADMIN_ONLY: 'Kamu tidak punya akses untuk tindakan ini.',
  // Supabase Auth
  invalid_credentials: 'Email atau password salah.',
  user_already_exists: 'Email ini sudah terdaftar. Masuk atau reset password.',
  email_exists: 'Email ini sudah terdaftar. Masuk atau reset password.',
  email_not_confirmed: 'Email belum dikonfirmasi. Buka tautan yang kami kirim ke emailmu.',
  weak_password: 'Password terlalu lemah. Pakai minimal 8 karakter.',
  same_password: 'Password baru harus berbeda dari yang lama.',
  over_email_send_rate_limit: 'Terlalu banyak permintaan email. Coba lagi beberapa menit lagi.',
  over_request_rate_limit: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.',
  // PostgreSQL
  '23505': 'Data ini sudah ada. Pakai nilai lain.',
  '23503': 'Data ini masih dipakai di tempat lain, jadi tidak bisa dihapus.',
  '42501': 'Kamu tidak punya akses untuk tindakan ini.',
}

export function pesanError(error: unknown): string {
  const e = (error ?? {}) as { message?: string; code?: string }
  if (e.message && PESAN[e.message]) return PESAN[e.message]
  if (e.code && PESAN[e.code]) return PESAN[e.code]
  if (/fetch|network/i.test(e.message ?? '')) return 'Tidak bisa terhubung. Periksa internetmu, lalu coba lagi.'
  return 'Terjadi kesalahan. Coba lagi sebentar lagi.'
}
