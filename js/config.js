/* ==========================================================================
   Konfigurasi koneksi database (Supabase).
   - Dikosongkan  : aplikasi berjalan sebagai PROTOTYPE (data di peramban masing-masing).
   - Diisi        : semua data (akun, materi, progres) tersimpan di database Supabase,
                    sehingga karyawan bisa login dari perangkat mana pun.
   Kunci yang dipakai di sini adalah kunci publik ("anon" / "publishable").
   JANGAN pernah memasukkan "service_role" key ke file ini.
   Panduan lengkap: lihat README.md bagian "Menyambungkan ke Supabase".
   ========================================================================== */
(function (T) {
  T.CONFIG = {
    supabaseUrl: '',      // contoh: 'https://yjhsbqjpnrwzssiovwgt.supabase.co'
    supabaseAnonKey: ''   // sb_publishable_zfFy-tc5embx5rfiSfv6sQ_wi9cM0ot
  };
})(window.TLC = window.TLC || {});
