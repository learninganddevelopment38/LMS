/* ==========================================================================
   Tigalapan Learning Center - Lapisan data (localStorage)
   CATATAN PROTOTYPE: password disimpan apa adanya di localStorage hanya untuk
   simulasi. Untuk implementasi nyata gunakan database dan autentikasi server
   (hash password, sesi aman, hak akses di sisi server).
   ========================================================================== */
(function (T) {
  'use strict';

  const SEED_VERSION = '4';
  const K = {
    users: 'tlc_users', courses: 'tlc_courses', quizzes: 'tlc_quizzes', progress: 'tlc_progress',
    settings: 'tlc_settings', master: 'tlc_master', ann: 'tlc_announcements', activity: 'tlc_activity',
    session: 'tlc_session', seed: 'tlc_seed_version', token: 'tlc_token'
  };

  // Fallback in-memory jika localStorage tidak tersedia (mis. mode privat tertentu)
  const LS = (function () {
    try {
      const t = '__tlc_test__';
      window.localStorage.setItem(t, '1');
      window.localStorage.removeItem(t);
      return window.localStorage;
    } catch (e) {
      const m = {};
      return {
        getItem: k => (k in m ? m[k] : null),
        setItem: (k, v) => { m[k] = String(v); },
        removeItem: k => { delete m[k]; }
      };
    }
  })();

  // Mode server: aktif bila js/config.js berisi URL dan kunci Supabase. Bila kosong, memakai localStorage (prototype).
  const CFG = T.CONFIG || {};
  const REMOTE = !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
  T.REMOTE = REMOTE;
  const S = {};
  const read = (k, fb) => { try { const v = LS.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } };
  const write = (k, v) => { try { LS.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('Gagal menyimpan', k, e); } };
  const persist = name => { if (REMOTE) scheduleFlush(); else write(K[name], S[name]); };

  const catIndex = id => Math.max(0, T.CATEGORIES.findIndex(c => c.id === id));
  const DB = {};
  T.db = DB;

  /* ---------- Sinkronisasi ke server (Supabase) ---------- */
  const DOCS = ['courses', 'quizzes', 'settings', 'ann', 'master'];
  const R = { me: null, snap: { docs: {}, users: {}, progress: {} }, pw: {}, renames: [], timer: null, busy: false, again: false, failed: false, busyP: null };
  const token = () => LS.getItem(K.token);
  const isAdmin = () => { const u = R.me && S.users.find(x => x.nik === R.me); return !!u && u.role === 'admin'; };
  const userCopy = u => { const c = Object.assign({}, u); delete c.password; return c; };
  const progJSON = nik => JSON.stringify({ progress: S.progress[nik] || {}, activity: S.activity.filter(a => a.nik === nik) });
  const defaultMaster = () => ({ jabatan: T.JABATAN.slice(), divisi: T.DIVISI.slice(), lokasi: T.LOKASI.slice() });

  function rpc(fn, args, keepalive) {
    const headers = { 'Content-Type': 'application/json', apikey: CFG.supabaseAnonKey };
    if (/^eyJ/.test(CFG.supabaseAnonKey)) headers.Authorization = 'Bearer ' + CFG.supabaseAnonKey;
    return fetch(String(CFG.supabaseUrl).replace(/\/+$/, '') + '/rest/v1/rpc/' + fn, {
      method: 'POST', headers: headers, body: JSON.stringify(args), keepalive: !!keepalive
    }).then(res => res.json().catch(() => ({})).then(body => {
      if (!res.ok) { const e = new Error((body && body.message) || ('HTTP ' + res.status)); e.code = body && body.message; throw e; }
      return body;
    }));
  }
  function resetState() {
    S.users = []; S.courses = []; S.quizzes = {}; S.progress = {}; S.activity = []; S.ann = [];
    S.settings = { passScore: 80, defaultAttempts: 3 }; S.master = defaultMaster();
    R.me = null; R.pw = {}; R.renames = []; R.snap = { docs: {}, users: {}, progress: {} };
    syncLevels();
  }
  function applyLoad(d) {
    const docs = d.docs || {};
    S.users = d.users || [];
    S.courses = docs.courses || []; S.quizzes = docs.quizzes || {};
    S.settings = docs.settings || { passScore: 80, defaultAttempts: 3 };
    S.ann = docs.ann || [];
    S.master = Object.assign(defaultMaster(), docs.master || {});
    S.progress = d.progress || {};
    S.activity = (d.activity || []).sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 3000);
    R.me = d.me; R.pw = {}; R.renames = [];
    // Snapshot = kondisi di server; perubahan berikutnya dikirim sebagai selisih
    R.snap = { docs: {}, users: {}, progress: {} };
    DOCS.forEach(k => { R.snap.docs[k] = docs[k] === undefined ? undefined : JSON.stringify(docs[k]); });
    S.users.forEach(u => { R.snap.users[u.nik] = JSON.stringify(userCopy(u)); R.snap.progress[u.nik] = progJSON(u.nik); });
    if (isAdmin() && !docs.courses) { // pertama kali: admin memuat materi awal ke database
      const seed = T.buildSeed();
      S.courses = seed.courses; S.quizzes = seed.quizzes; S.settings = seed.settings; S.ann = seed.ann; S.master = seed.master;
    }
    syncLevels();
    if (isAdmin()) scheduleFlush();
  }
  function sessionExpired() {
    LS.removeItem(K.token); resetState();
    T.toast('Sesi berakhir. Silakan login kembali.', 'info');
    location.hash = '#/login';
  }
  function buildPayload() {
    const admin = isAdmin(), p = {}, sent = { docs: {}, users: {}, progress: {} };
    if (admin) {
      DOCS.forEach(k => { const j = JSON.stringify(S[k]); if (j !== R.snap.docs[k]) { (p.docs = p.docs || {})[k] = S[k]; sent.docs[k] = j; } });
      S.users.forEach(u => {
        const c = userCopy(u), j = JSON.stringify(c);
        if (j !== R.snap.users[u.nik] || R.pw[u.nik]) { (p.users = p.users || {})[u.nik] = { data: c, password: R.pw[u.nik] || null }; sent.users[u.nik] = j; }
      });
      const gone = Object.keys(R.snap.users).filter(n => !S.users.some(u => u.nik === n));
      if (gone.length) p.deleteUsers = gone;
      if (R.renames.length) p.renames = R.renames.slice();
    }
    (admin ? S.users.map(u => u.nik) : [R.me]).forEach(n => {
      const j = progJSON(n);
      if (j !== R.snap.progress[n]) { (p.progress = p.progress || {})[n] = { progress: S.progress[n] || {}, activity: S.activity.filter(a => a.nik === n) }; sent.progress[n] = j; }
    });
    return { p: p, sent: sent };
  }
  function scheduleFlush() { if (!REMOTE) return; clearTimeout(R.timer); R.timer = setTimeout(() => flush(), 400); }
  function flush(keepalive, tok) {
    tok = tok || token();
    if (!REMOTE || !tok || !R.me) return Promise.resolve();
    if (R.busy) { R.again = true; return R.busyP; }
    const b = buildPayload(), nRen = b.p.renames ? b.p.renames.length : 0;
    if (!Object.keys(b.p).length) return Promise.resolve();
    R.busy = true;
    R.busyP = rpc('tlc_sync', { p_token: tok, p_payload: b.p }, keepalive).then(function () {
      Object.keys(b.sent.docs).forEach(k => { R.snap.docs[k] = b.sent.docs[k]; });
      Object.keys(b.sent.users).forEach(n => { R.snap.users[n] = b.sent.users[n]; delete R.pw[n]; });
      Object.keys(b.sent.progress).forEach(n => { R.snap.progress[n] = b.sent.progress[n]; });
      (b.p.deleteUsers || []).forEach(n => { delete R.snap.users[n]; delete R.snap.progress[n]; });
      R.renames.splice(0, nRen);
      R.failed = false;
    }).catch(function (e) {
      if (e.code === 'unauthorized') { sessionExpired(); return; }
      if (!R.failed) T.toast('Gagal menyimpan ke server: ' + (e.message || 'periksa koneksi internet') + '. Akan dicoba lagi otomatis.', 'error');
      R.failed = true;
      clearTimeout(R.timer); R.timer = setTimeout(() => flush(), 8000);
    }).then(function () { R.busy = false; if (R.again) { R.again = false; scheduleFlush(); } });
    return R.busyP;
  }
  DB_flushOnLeave();
  function DB_flushOnLeave() {
    if (!REMOTE || typeof document === 'undefined') return;
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(true); });
    window.addEventListener('pagehide', () => flush(true));
  }
  function remoteInit() {
    resetState();
    const t = token();
    if (!t) return Promise.resolve();
    return rpc('tlc_load', { p_token: t }).then(applyLoad).catch(function (e) {
      if (e.code === 'unauthorized') LS.removeItem(K.token);
      else T.bootError = 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu muat ulang halaman.';
    });
  }

  /* ---------- Inisialisasi ---------- */
  function seedAll() {
    const seed = T.buildSeed();
    Object.keys(seed).forEach(k => { S[k] = seed[k]; persist(k); });
    LS.setItem(K.seed, SEED_VERSION);
    syncLevels();
  }
  // T.JABATAN (Level Posisi) mengikuti Data Master; array diubah di tempat agar semua halaman memakai daftar terbaru
  function syncLevels() {
    const list = (S.master && S.master.jabatan) || T.JABATAN.slice();
    T.JABATAN.length = 0; list.forEach(j => T.JABATAN.push(j));
    T.JABATAN_ALL.length = 0; list.concat([T.ADMIN_LEVEL]).forEach(j => T.JABATAN_ALL.push(j));
  }
  DB.init = function () {
    if (REMOTE) return remoteInit();
    const ver = LS.getItem(K.seed);
    if (ver !== SEED_VERSION) { seedAll(); return; } // versi data berubah: muat ulang data awal
    ['users', 'courses', 'quizzes', 'progress', 'settings', 'ann', 'activity', 'master'].forEach(k => {
      S[k] = read(K[k], null);
    });
    if (!S.users || !S.courses || !S.quizzes || !S.progress || !S.settings) seedAll();
    if (!S.master || !S.master.divisi || !S.master.lokasi) { S.master = { divisi: T.DIVISI.slice(), lokasi: T.LOKASI.slice() }; persist('master'); }
    if (!S.master.jabatan) { // migrasi: daftar Level Posisi baru (tambah Supervisor dan Manager pada materi untuk semua level)
      S.master.jabatan = T.JABATAN.slice(); persist('master');
      const extra = T.JABATAN.filter(j => T.JABATAN_BASE.indexOf(j) === -1);
      S.courses.forEach(c => { if (T.JABATAN_BASE.every(j => (c.roles || []).indexOf(j) !== -1)) c.roles = c.roles.concat(extra); });
      persist('courses');
    }
    syncLevels();
    if (!S.ann) S.ann = [];
    if (!S.activity) S.activity = [];
  };
  DB.reset = function () {
    if (REMOTE) return; // data server tidak boleh direset dari peramban
    LS.removeItem(K.session);
    seedAll();
  };

  /* ---------- Pengaturan ---------- */
  DB.settings = () => S.settings;
  DB.saveSettings = function (patch) { Object.assign(S.settings, patch); persist('settings'); };

  /* ---------- Pengguna ---------- */
  DB.users = () => S.users;
  DB.userByNik = nik => S.users.find(u => u.nik === String(nik).trim());
  DB.employees = () => S.users.filter(u => u.role === 'karyawan');
  DB.activeEmployees = () => S.users.filter(u => u.role === 'karyawan' && u.active);
  // Mode server: password tidak disimpan di data pengguna; dikirim sekali saat sinkronisasi, lalu di-hash di server
  function remoteUserHook(user, data, originalNik) {
    const nik = user.nik;
    delete user.password;
    if (data.password) R.pw[nik] = String(data.password);
    if (originalNik && nik !== originalNik) {
      R.renames.push({ from: originalNik, to: nik });
      if (R.pw[originalNik]) { R.pw[nik] = R.pw[nik] || R.pw[originalNik]; delete R.pw[originalNik]; }
      R.snap.users[nik] = R.snap.users[originalNik]; delete R.snap.users[originalNik];
      R.snap.progress[nik] = R.snap.progress[originalNik]; delete R.snap.progress[originalNik];
    }
  }
  DB.saveUser = function (data, originalNik) {
    // Pembaruan parsial (mis. hanya { active }) tidak boleh mengubah NIK
    const nik = data.nik != null ? String(data.nik).trim() : (originalNik || '');
    if (originalNik) {
      const idx = S.users.findIndex(u => u.nik === originalNik);
      if (idx < 0) return { ok: false, error: 'Data karyawan tidak ditemukan.' };
      if (nik !== originalNik && DB.userByNik(nik)) return { ok: false, error: 'NIK sudah digunakan karyawan lain.' };
      const old = S.users[idx];
      const next = Object.assign({}, old, data, { nik: nik, password: data.password ? data.password : old.password });
      S.users[idx] = next;
      if (REMOTE) remoteUserHook(next, data, originalNik);
      if (nik !== originalNik) {
        if (S.progress[originalNik]) { S.progress[nik] = S.progress[originalNik]; delete S.progress[originalNik]; }
        S.activity.forEach(a => { if (a.nik === originalNik) a.nik = nik; });
        const sess = read(K.session, null);
        if (sess && sess.nik === originalNik) write(K.session, { nik: nik });
        persist('progress'); persist('activity');
      }
    } else {
      if (DB.userByNik(nik)) return { ok: false, error: 'NIK sudah terdaftar.' };
      S.users.push(Object.assign({ active: true }, data, { nik: nik }));
      if (REMOTE) remoteUserHook(S.users[S.users.length - 1], data, null);
    }
    persist('users');
    return { ok: true };
  };
  DB.deleteUser = function (nik) {
    S.users = S.users.filter(u => u.nik !== nik);
    delete S.progress[nik];
    S.activity = S.activity.filter(a => a.nik !== nik);
    persist('users'); persist('progress'); persist('activity');
  };

  /* ---------- Autentikasi ---------- */
  DB.login = function (nik, password) {
    if (REMOTE) {
      return rpc('tlc_login', { p_nik: String(nik || '').trim(), p_password: String(password || '') }).then(function (r) {
        if (!r.ok) return r;
        LS.setItem(K.token, r.token);
        return remoteInit().then(() => (DB.currentUser() ? { ok: true, user: DB.currentUser() } : { ok: false, error: T.bootError || 'Gagal memuat data.' }));
      }).catch(() => ({ ok: false, error: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.' }));
    }
    nik = String(nik || '').trim();
    const u = DB.userByNik(nik);
    password = String(password || '');
    if (!u || (u.password !== password && u.password !== password.trim())) return { ok: false, error: 'NIK atau password salah.' };
    if (!u.active) return { ok: false, error: 'Akun Anda nonaktif. Silakan hubungi tim HRD/L&D.' };
    write(K.session, { nik: u.nik });
    return { ok: true, user: u };
  };
  DB.logout = function () {
    if (REMOTE) {
      const t = token();
      LS.removeItem(K.token);
      const done = t ? flush(true, t) : Promise.resolve();
      Promise.resolve(done).then(() => { if (t) rpc('tlc_logout', { p_token: t }).catch(() => {}); });
      resetState();
      return;
    }
    LS.removeItem(K.session);
  };
  DB.currentUser = function () {
    if (REMOTE) return (R.me && S.users.find(u => u.nik === R.me && u.active !== false)) || null;
    const s = read(K.session, null);
    if (!s) return null;
    const u = DB.userByNik(s.nik);
    return u && u.active ? u : null;
  };
  DB.changePassword = function (nik, oldPw, newPw) {
    if (REMOTE) {
      return rpc('tlc_change_password', { p_token: token(), p_old: oldPw, p_new: newPw })
        .catch(e => (e.code === 'unauthorized' ? { ok: false, error: 'Sesi berakhir. Silakan login kembali.' } : { ok: false, error: 'Tidak dapat terhubung ke server.' }));
    }
    const u = DB.userByNik(nik);
    if (!u) return { ok: false, error: 'Akun tidak ditemukan.' };
    if (u.password !== oldPw) return { ok: false, error: 'Password lama tidak sesuai.' };
    if (String(newPw).length < 6) return { ok: false, error: 'Password baru minimal 6 karakter.' };
    if (newPw === oldPw) return { ok: false, error: 'Password baru harus berbeda dari password lama.' };
    u.password = newPw;
    persist('users');
    return { ok: true };
  };

  /* ---------- Data master: Departemen/Divisi & Penempatan ---------- */
  const MFIELD = { jabatan: 'jabatan', divisi: 'divisi', lokasi: 'lokasi' };
  const MLABEL = { jabatan: 'Level posisi', divisi: 'Departemen', lokasi: 'Penempatan' };
  const afterMaster = kind => { if (kind === 'jabatan') syncLevels(); };
  DB.master = kind => (S.master[kind] || []).slice();
  DB.masterUsage = (kind, name) => S.users.filter(u => u[MFIELD[kind]] === name).length;
  const mDup = (kind, name, except) => S.master[kind].some(x => x !== except && x.toLowerCase() === name.toLowerCase());
  DB.masterAdd = function (kind, name) {
    name = String(name || '').trim();
    if (kind === 'jabatan' && name.toLowerCase() === T.ADMIN_LEVEL.toLowerCase()) return { ok: false, error: 'Nama ini dicadangkan untuk akun admin.' };
    if (!name) return { ok: false, error: MLABEL[kind] + ' tidak boleh kosong.' };
    if (mDup(kind, name)) return { ok: false, error: MLABEL[kind] + ' "' + name + '" sudah ada.' };
    S.master[kind].push(name); afterMaster(kind); persist('master');
    return { ok: true };
  };
  // Ubah nama: karyawan (dan target materi untuk departemen) ikut diperbarui
  DB.masterRename = function (kind, oldName, name) {
    name = String(name || '').trim();
    if (!name) return { ok: false, error: MLABEL[kind] + ' tidak boleh kosong.' };
    if (mDup(kind, name, oldName)) return { ok: false, error: MLABEL[kind] + ' "' + name + '" sudah ada.' };
    const i = S.master[kind].indexOf(oldName);
    if (i < 0) return { ok: false, error: 'Data tidak ditemukan.' };
    S.master[kind][i] = name;
    S.users.forEach(u => { if (u[MFIELD[kind]] === oldName) u[MFIELD[kind]] = name; });
    if (kind === 'divisi') S.courses.forEach(c => { c.depts = (c.depts || []).map(d => (d === oldName ? name : d)); });
    if (kind === 'jabatan') S.courses.forEach(c => {
      c.roles = (c.roles || []).map(d => (d === oldName ? name : d));
      c.wajib = (c.wajib || []).map(d => (d === oldName ? name : d));
    });
    afterMaster(kind);
    persist('master'); persist('users'); persist('courses');
    return { ok: true };
  };
  // Hapus hanya jika tidak dipakai karyawan, agar data karyawan tidak kehilangan departemen/penempatan
  DB.masterDelete = function (kind, name) {
    const n = DB.masterUsage(kind, name);
    if (n) return { ok: false, error: MLABEL[kind] + ' "' + name + '" masih dipakai ' + n + ' akun. Pindahkan karyawan tersebut terlebih dahulu.' };
    S.master[kind] = S.master[kind].filter(x => x !== name);
    if (kind === 'divisi') {
      S.courses.forEach(c => {
        if ((c.depts || []).indexOf(name) !== -1) c.depts = c.depts.filter(d => d !== name);
      });
      persist('courses');
    }
    if (kind === 'jabatan') {
      S.courses.forEach(c => { c.roles = (c.roles || []).filter(r => r !== name); c.wajib = (c.wajib || []).filter(r => r !== name); });
      persist('courses');
    }
    afterMaster(kind);
    persist('master');
    return { ok: true };
  };

  /* ---------- Materi ---------- */
  DB.courses = function () {
    return S.courses.slice().sort((a, b) => catIndex(a.cat) - catIndex(b.cat) || a.order - b.order);
  };
  DB.course = id => S.courses.find(c => c.id === id);
  DB.saveCourse = function (data) {
    const idx = S.courses.findIndex(c => c.id === data.id);
    if (idx >= 0) {
      const old = S.courses[idx];
      S.courses[idx] = Object.assign({}, old, data);
      if (old.cat !== data.cat) {
        const max = Math.max.apply(null, S.courses.filter(c => c.cat === data.cat && c.id !== data.id).map(c => c.order).concat([0]));
        S.courses[idx].order = max + 10;
      }
    } else {
      const id = data.id || 'c' + Date.now().toString(36);
      const max = Math.max.apply(null, S.courses.filter(c => c.cat === data.cat).map(c => c.order).concat([0]));
      S.courses.push(Object.assign({ draft: false, video: '', addedAt: new Date().toISOString() }, data, { id: id, order: max + 10 }));
      if (!S.quizzes[id]) { S.quizzes[id] = { passScore: null, maxAttempts: S.settings.defaultAttempts || 3, questions: [] }; persist('quizzes'); }
    }
    persist('courses');
  };
  DB.deleteCourse = function (id) {
    S.courses = S.courses.filter(c => c.id !== id);
    delete S.quizzes[id];
    Object.keys(S.progress).forEach(nik => { delete S.progress[nik][id]; });
    S.activity = S.activity.filter(a => a.cid !== id);
    persist('courses'); persist('quizzes'); persist('progress'); persist('activity');
  };
  DB.moveCourse = function (id, dir) {
    const c = DB.course(id);
    if (!c) return;
    const same = S.courses.filter(x => x.cat === c.cat).sort((a, b) => a.order - b.order);
    const i = same.findIndex(x => x.id === id), j = i + dir;
    if (j < 0 || j >= same.length) return;
    const tmp = same[i].order; same[i].order = same[j].order; same[j].order = tmp;
    persist('courses');
  };
  // Materi untuk karyawan: level posisi cocok DAN (departemen cocok atau materi untuk semua departemen)
  DB.courseFits = (course, jabatan, divisi) =>
    (course.roles || []).indexOf(jabatan) !== -1 && (!(course.depts || []).length || course.depts.indexOf(divisi) !== -1);
  DB.assigned = user => DB.courses().filter(c => DB.courseFits(c, user.jabatan, user.divisi));
  DB.isRequired = (user, course) => (course.wajib || []).indexOf(user.jabatan) !== -1;

  /* ---------- Kuis ---------- */
  DB.quiz = cid => S.quizzes[cid] || { passScore: null, maxAttempts: S.settings.defaultAttempts || 3, questions: [] };
  DB.hasQuiz = cid => DB.quiz(cid).questions.length > 0;
  DB.saveQuiz = function (cid, quiz) { S.quizzes[cid] = quiz; persist('quizzes'); };
  DB.passScoreFor = cid => {
    const q = DB.quiz(cid);
    return typeof q.passScore === 'number' ? q.passScore : S.settings.passScore;
  };
  DB.maxAttemptsFor = cid => {
    const q = DB.quiz(cid);
    return typeof q.maxAttempts === 'number' ? q.maxAttempts : (S.settings.defaultAttempts || 3);
  };

  /* ---------- Progres ---------- */
  const blank = () => ({
    startedAt: null, readSections: [], lastSection: 0, materialDone: false, materialDoneAt: null,
    attempts: 0, bestScore: null, lastScore: null, history: [], passed: false, passedAt: null, lastActivityAt: null,
    video: null
  });
  DB.prog = (nik, cid) => (S.progress[nik] && S.progress[nik][cid]) || null;
  DB.ensureProg = function (nik, cid) {
    if (!S.progress[nik]) S.progress[nik] = {};
    if (!S.progress[nik][cid]) S.progress[nik][cid] = blank();
    return S.progress[nik][cid];
  };
  DB.saveProgress = () => persist('progress');

  DB.statusOf = function (nik, cid) {
    const p = DB.prog(nik, cid);
    if (!p) return 'belum';
    if (p.passed) return 'selesai';
    if (!DB.hasQuiz(cid) && p.materialDone && DB.videoOk(nik, cid)) return 'selesai';
    if (p.startedAt) return 'progress';
    return 'belum';
  };
  DB.completedAt = function (nik, cid) {
    const p = DB.prog(nik, cid);
    if (!p) return null;
    if (p.passed) return p.passedAt;
    if (!DB.hasQuiz(cid) && p.materialDone && DB.videoOk(nik, cid)) return p.materialDoneAt;
    return null;
  };
  DB.readCount = function (nik, cid) {
    const p = DB.prog(nik, cid), c = DB.course(cid);
    if (!p || !c) return 0;
    return p.readSections.filter(i => i < c.sections.length).length;
  };
  DB.pctOf = function (nik, cid) {
    const p = DB.prog(nik, cid), c = DB.course(cid);
    if (!p || !c) return 0;
    if (DB.statusOf(nik, cid) === 'selesai') return 100;
    const total = c.sections.length || 1;
    const weight = DB.hasQuiz(cid) ? 80 : 100;
    const readFrac = DB.readCount(nik, cid) / total;
    if (!DB.videoRequired(cid)) return Math.min(99, Math.round(readFrac * weight));
    // Dengan video: 30% bobot dari video, 70% dari membaca submateri
    return Math.min(99, Math.round((DB.videoFrac(nik, cid) * 0.3 + readFrac * 0.7) * weight));
  };

  DB.log = function (nik, cid, type) {
    S.activity.unshift({ nik: nik, cid: cid, type: type, at: new Date().toISOString() });
    if (S.activity.length > 3000) S.activity.length = 3000;
    persist('activity');
  };
  DB.activityOf = (nik, limit) => S.activity.filter(a => a.nik === nik).slice(0, limit || 8);

  DB.startCourse = function (nik, cid) {
    const p = DB.ensureProg(nik, cid);
    if (!p.startedAt) {
      p.startedAt = new Date().toISOString();
      p.lastActivityAt = p.startedAt;
      DB.log(nik, cid, 'mulai');
      DB.saveProgress();
    }
    return p;
  };
  DB.markSectionRead = function (nik, cid, idx) {
    const p = DB.startCourse(nik, cid);
    let changed = false;
    if (p.readSections.indexOf(idx) === -1) { p.readSections.push(idx); changed = true; }
    if (p.lastSection !== idx) { p.lastSection = idx; changed = true; }
    if (changed) { p.lastActivityAt = new Date().toISOString(); DB.saveProgress(); }
  };
  DB.markMaterialDone = function (nik, cid) {
    if (!DB.videoOk(nik, cid)) return false; // video wajib selesai ditonton lebih dulu
    const p = DB.startCourse(nik, cid);
    if (!p.materialDone) {
      p.materialDone = true;
      p.materialDoneAt = new Date().toISOString();
      p.lastActivityAt = p.materialDoneAt;
      DB.log(nik, cid, 'materi');
      DB.saveProgress();
    }
  };
  /* ---------- Video pembelajaran ---------- */
  const VIDEO0 = { pos: 0, max: 0, dur: 0, done: false, doneAt: null };
  DB.videoRequired = function (cid) { const c = DB.course(cid); return !!(c && c.video && T.videoKind(c.video)); };
  // Progres video hanya berlaku untuk URL video yang sama dengan yang sedang aktif pada materi
  DB.video = function (nik, cid) {
    const p = DB.prog(nik, cid), c = DB.course(cid);
    if (p && p.video && c && p.video.src === c.video) return Object.assign({}, VIDEO0, p.video);
    return Object.assign({}, VIDEO0);
  };
  DB.videoDone = (nik, cid) => DB.video(nik, cid).done;
  DB.videoOk = (nik, cid) => !DB.videoRequired(cid) || DB.videoDone(nik, cid);
  DB.videoFrac = function (nik, cid) {
    const v = DB.video(nik, cid);
    if (v.done) return 1;
    return v.dur > 0 ? Math.max(0, Math.min(1, v.max / v.dur)) : 0;
  };
  DB.saveVideo = function (nik, cid, patch) {
    const c = DB.course(cid);
    const p = DB.startCourse(nik, cid);
    const prev = DB.video(nik, cid);
    const next = Object.assign({}, prev, patch, { src: c ? c.video : '' });
    const now = new Date().toISOString();
    if (next.done && !prev.done) { next.doneAt = now; DB.log(nik, cid, 'video'); }
    p.video = next;
    p.lastActivityAt = now;
    DB.saveProgress();
  };
  // Kuis terkunci sampai materi ditandai selesai dan (jika ada) video selesai ditonton
  DB.quizLocked = function (nik, cid) {
    const p = DB.prog(nik, cid);
    return !p || !p.materialDone || !DB.videoOk(nik, cid);
  };

  DB.attemptsLeft = function (nik, cid) {
    const max = DB.maxAttemptsFor(cid);
    if (max === 0) return Infinity;
    const p = DB.prog(nik, cid);
    return Math.max(0, max - (p ? p.attempts : 0));
  };
  DB.resetAttempts = function (nik, cid) {
    const p = DB.prog(nik, cid);
    if (p && !p.passed) { p.attempts = 0; p.history = []; p.lastScore = null; p.bestScore = null; p.lastActivityAt = new Date().toISOString(); DB.saveProgress(); }
  };

  // answers: array indeks jawaban per soal (null jika tidak dijawab)
  DB.submitQuiz = function (nik, cid, answers) {
    if (DB.quizLocked(nik, cid)) return null;
    const quiz = DB.quiz(cid);
    const total = quiz.questions.length;
    const details = quiz.questions.map((q, i) => ({ id: q.id, chosen: answers[i], correct: answers[i] === q.answer }));
    const correct = details.filter(d => d.correct).length;
    const score = total ? Math.round(correct / total * 100) : 0;
    const passScore = DB.passScoreFor(cid);
    const passed = score >= passScore;
    const now = new Date().toISOString();
    const p = DB.startCourse(nik, cid);
    p.attempts += 1;
    p.lastScore = score;
    p.bestScore = p.bestScore == null ? score : Math.max(p.bestScore, score);
    p.history.push({ at: now, score: score });
    p.lastActivityAt = now;
    if (passed && !p.passed) { p.passed = true; p.passedAt = now; }
    DB.log(nik, cid, passed ? 'kuis-lulus' : 'kuis-gagal');
    DB.saveProgress();
    return { total: total, correct: correct, wrong: total - correct, score: score, passScore: passScore, passed: passed, details: details };
  };

  /* ---------- Statistik ---------- */
  DB.userStats = function (user) {
    const list = DB.assigned(user);
    const total = list.length;
    let selesai = 0, progress = 0, pctSum = 0;
    const scores = [];
    let wajibTotal = 0, wajibSelesai = 0;
    list.forEach(c => {
      const st = DB.statusOf(user.nik, c.id);
      if (st === 'selesai') selesai++;
      else if (st === 'progress') progress++;
      pctSum += DB.pctOf(user.nik, c.id);
      const p = DB.prog(user.nik, c.id);
      if (p && p.bestScore != null) scores.push(p.bestScore);
      if (DB.isRequired(user, c)) { wajibTotal++; if (st === 'selesai') wajibSelesai++; }
    });
    return {
      total: total, selesai: selesai, progress: progress, belumMulai: total - selesai - progress,
      belumSelesai: total - selesai, avgScore: T.avg(scores),
      pct: total ? Math.round(pctSum / total) : 0, doneRate: total ? Math.round(selesai / total * 100) : 0,
      wajibTotal: wajibTotal, wajibSelesai: wajibSelesai
    };
  };
  DB.lastActivityOf = function (nik) {
    const pr = S.progress[nik] || {};
    let best = null;
    Object.keys(pr).forEach(cid => {
      const t = pr[cid].lastActivityAt;
      if (t && (!best || t > best)) best = t;
    });
    return best;
  };
  DB.globalStats = function () {
    const emps = DB.activeEmployees();
    let aktif = 0, menyelesaikan = 0, totalAssigned = 0, totalDone = 0;
    const scores = [];
    emps.forEach(u => {
      const s = DB.userStats(u);
      if (s.progress > 0) aktif++;
      if (s.selesai > 0) menyelesaikan++;
      totalAssigned += s.total; totalDone += s.selesai;
      DB.assigned(u).forEach(c => {
        const p = DB.prog(u.nik, c.id);
        if (p && p.bestScore != null) scores.push(p.bestScore);
      });
    });
    return {
      employees: emps.length, courses: S.courses.length, aktif: aktif, menyelesaikan: menyelesaikan,
      avgScore: T.avg(scores), completion: totalAssigned ? Math.round(totalDone / totalAssigned * 100) : 0
    };
  };

  /* ---------- Pengumuman ---------- */
  DB.announcements = () => S.ann.slice().sort((a, b) => (a.at < b.at ? 1 : -1));
  DB.addAnnouncement = function (title, body) {
    S.ann.push({ id: 'a' + Date.now().toString(36), title: title, body: body, at: new Date().toISOString() });
    persist('ann');
  };
  DB.deleteAnnouncement = function (id) { S.ann = S.ann.filter(a => a.id !== id); persist('ann'); };
})(window.TLC = window.TLC || {});
