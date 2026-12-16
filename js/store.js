/* ==========================================================================
   Tigalapan Learning Center - Lapisan data (localStorage)
   CATATAN PROTOTYPE: password disimpan apa adanya di localStorage hanya untuk
   simulasi. Untuk implementasi nyata gunakan database dan autentikasi server
   (hash password, sesi aman, hak akses di sisi server).
   ========================================================================== */
(function (T) {
  'use strict';

  const SEED_VERSION = '2';
  const K = {
    users: 'tlc_users', courses: 'tlc_courses', quizzes: 'tlc_quizzes', progress: 'tlc_progress',
    settings: 'tlc_settings', ann: 'tlc_announcements', activity: 'tlc_activity',
    session: 'tlc_session', seed: 'tlc_seed_version'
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

  const S = {};
  const read = (k, fb) => { try { const v = LS.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } };
  const write = (k, v) => { try { LS.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('Gagal menyimpan', k, e); } };
  const persist = name => write(K[name], S[name]);

  const catIndex = id => Math.max(0, T.CATEGORIES.findIndex(c => c.id === id));
  const DB = {};
  T.db = DB;

  /* ---------- Inisialisasi ---------- */
  function seedAll() {
    const seed = T.buildSeed();
    Object.keys(seed).forEach(k => { S[k] = seed[k]; persist(k); });
    LS.setItem(K.seed, SEED_VERSION);
  }
  DB.init = function () {
    const ver = LS.getItem(K.seed);
    if (ver !== SEED_VERSION && ver !== '1') { seedAll(); return; }
    ['users', 'courses', 'quizzes', 'progress', 'settings', 'ann', 'activity'].forEach(k => {
      S[k] = read(K[k], null);
    });
    if (!S.users || !S.courses || !S.quizzes || !S.progress || !S.settings) seedAll();
    if (!S.ann) S.ann = [];
    if (!S.activity) S.activity = [];
    // Migrasi v1 -> v2 tanpa menghapus data: pasang video contoh pada satu materi
    if (ver === '1') {
      const demo = S.courses.find(x => x.id === 's6');
      if (demo && !demo.video) { demo.video = T.DEMO_VIDEO; persist('courses'); }
      LS.setItem(K.seed, SEED_VERSION);
    }
  };
  DB.reset = function () {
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
    nik = String(nik || '').trim();
    const u = DB.userByNik(nik);
    if (!u || u.password !== password) return { ok: false, error: 'NIK atau password salah.' };
    if (!u.active) return { ok: false, error: 'Akun Anda nonaktif. Silakan hubungi tim HRD/L&D.' };
    write(K.session, { nik: u.nik });
    return { ok: true, user: u };
  };
  DB.logout = function () { LS.removeItem(K.session); };
  DB.currentUser = function () {
    const s = read(K.session, null);
    if (!s) return null;
    const u = DB.userByNik(s.nik);
    return u && u.active ? u : null;
  };
  DB.changePassword = function (nik, oldPw, newPw) {
    const u = DB.userByNik(nik);
    if (!u) return { ok: false, error: 'Akun tidak ditemukan.' };
    if (u.password !== oldPw) return { ok: false, error: 'Password lama tidak sesuai.' };
    if (String(newPw).length < 6) return { ok: false, error: 'Password baru minimal 6 karakter.' };
    if (newPw === oldPw) return { ok: false, error: 'Password baru harus berbeda dari password lama.' };
    u.password = newPw;
    persist('users');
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
  DB.assigned = user => DB.courses().filter(c => (c.roles || []).indexOf(user.jabatan) !== -1);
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
