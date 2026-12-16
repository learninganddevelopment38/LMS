/* ==========================================================================
   Tigalapan Learning Center - Halaman Karyawan
   Login, Dashboard, Katalog, Detail Materi, Kuis, Riwayat, Profil
   Setiap halaman: function (ctx) -> { title, html, after(root), full? }
   ========================================================================== */
(function (T) {
  'use strict';
  const db = T.db, esc = T.esc, icon = T.icon;
  const P = T.pages = T.pages || {};

  /* ---------- Komponen bersama ---------- */
  T.notFound = function (msg, backHref, backLabel) {
    return {
      title: 'Tidak ditemukan',
      html: '<div class="empty card"><div class="empty-ic">' + icon('search', 36) + '</div><h2>' + esc(msg || 'Halaman tidak ditemukan') + '</h2>' +
        '<p>Periksa kembali tautan yang Anda buka.</p><a class="btn btn-primary" href="' + (backHref || '#/') + '">' + esc(backLabel || 'Kembali') + '</a></div>'
    };
  };

  function statCard(ic, label, value, note, extra) {
    return '<div class="stat-card"><div class="stat-ic">' + icon(ic, 22) + '</div><div class="stat-body"><div class="stat-label">' + esc(label) + '</div>' +
      '<div class="stat-value">' + value + '</div>' + (note ? '<div class="stat-note">' + note + '</div>' : '') + (extra || '') + '</div></div>';
  }
  T.statCard = statCard;

  function courseCard(c, user) {
    const st = db.statusOf(user.nik, c.id), pct = db.pctOf(user.nik, c.id);
    const req = db.isRequired(user, c), cat = T.catOf(c.cat);
    const label = st === 'belum' ? 'Mulai Belajar' : st === 'progress' ? 'Lanjutkan' : 'Lihat Kembali';
    return '<article class="course-card">' +
      '<a class="course-thumb" href="#/course/' + c.id + '" tabindex="-1" aria-hidden="true">' + T.thumb(c) + (req ? '<span class="chip chip-req">Wajib</span>' : '') + '</a>' +
      '<div class="course-body"><div class="course-cat">' + esc(cat.name) + '</div>' +
      '<h3 class="course-title"><a href="#/course/' + c.id + '">' + esc(c.title) + '</a></h3>' +
      '<p class="course-desc">' + esc(c.desc) + '</p>' +
      '<div class="course-meta"><span>' + icon('clock', 15) + ' ' + T.fmtDur(c.dur) + '</span><span>' + icon('book', 15) + ' ' + c.sections.length + ' submateri</span>' + (c.video && T.videoKind(c.video) ? '<span>' + icon('play', 15) + ' Video</span>' : '') + '</div>' +
      (st !== 'belum' ? '<div class="course-prog">' + T.progressBar(pct) + '<span>' + pct + '%</span></div>' : '') +
      '<div class="course-foot">' + T.statusBadge(st) + '<a class="btn btn-primary btn-sm" href="#/course/' + c.id + '">' + label + '</a></div></div></article>';
  }

  function miniRow(c, user, withProgress) {
    const st = db.statusOf(user.nik, c.id), pct = db.pctOf(user.nik, c.id);
    return '<div class="row-card"><a class="row-thumb" href="#/course/' + c.id + '" tabindex="-1" aria-hidden="true">' + T.thumb(c) + '</a>' +
      '<div class="row-body"><div class="course-cat">' + esc(T.catOf(c.cat).name) + '</div>' +
      '<a class="row-title" href="#/course/' + c.id + '">' + esc(c.title) + '</a>' +
      (withProgress ? '<div class="course-prog">' + T.progressBar(pct) + '<span>' + pct + '%</span></div>' :
        '<div class="row-meta">' + icon('clock', 14) + ' ' + T.fmtDur(c.dur) + (db.isRequired(user, c) ? ' <span class="chip chip-req-inline">Wajib</span>' : '') + '</div>') +
      '</div><a class="btn btn-primary btn-sm" href="#/course/' + c.id + '">' + (st === 'belum' ? 'Mulai' : 'Lanjutkan') + '</a></div>';
  }

  const ACT = {
    'mulai': { ic: 'play', text: 'Memulai materi' },
    'materi': { ic: 'checkCircle', text: 'Selesai membaca materi' },
    'video': { ic: 'play', text: 'Selesai menonton video' },
    'kuis-lulus': { ic: 'star', text: 'Lulus kuis' },
    'kuis-gagal': { ic: 'refresh', text: 'Mengerjakan kuis (belum lulus)' }
  };
  T.ACT = ACT;

  /* ======================================================================
     LOGIN
     ====================================================================== */
  P.login = function () {
    const demo = T.DEMO_ACCOUNTS.map(function (d, i) {
      return '<button type="button" class="demo-btn" data-demo="' + i + '"><strong>' + esc(d.label) + '</strong><span>NIK ' + esc(d.nik) + ' / ' + esc(d.password) + '</span></button>';
    }).join('');
    return {
      full: true, title: 'Login',
      html:
        '<main id="main" class="login-wrap">' +
        '<section class="login-hero" aria-hidden="false"><div class="login-hero-inner">' +
        '<div class="brand brand-light"><span class="brand-mark">T</span><span class="brand-text">Tigalapan<br>Learning Center</span></div>' +
        '<h2 class="hero-tag">Be Different,<br>Be Better,<br>Grow Together</h2>' +
        '<ul class="hero-points"><li>' + icon('book', 18) + ' Materi pelatihan yang terstruktur</li><li>' + icon('quiz', 18) + ' Kuis dan evaluasi pemahaman</li><li>' + icon('chart', 18) + ' Progres belajar yang mudah dipantau</li></ul>' +
        '</div><span class="hero-orb hero-orb-1"></span><span class="hero-orb hero-orb-2"></span></section>' +
        '<section class="login-panel"><div class="login-card">' +
        '<div class="brand brand-dark login-brand-mobile"><span class="brand-mark">T</span><span class="brand-text">Tigalapan Learning Center</span></div>' +
        '<h1>Selamat Datang di Tigalapan Learning Center</h1>' +
        '<p class="login-desc">Tingkatkan pengetahuan, kembangkan keterampilan, dan tumbuh bersama Tigalapan Indonesia.</p>' +
        '<form id="loginForm" novalidate>' +
        '<div class="field"><label for="nik">NIK Karyawan</label><div class="input-ic">' + icon('user', 18) + '<input id="nik" name="nik" type="text" inputmode="numeric" autocomplete="username" placeholder="Masukkan NIK Anda" required /></div></div>' +
        '<div class="field"><label for="pw">Password</label><div class="input-ic">' + icon('lock', 18) +
        '<input id="pw" name="pw" type="password" autocomplete="current-password" placeholder="Masukkan password" required />' +
        '<button type="button" class="pw-toggle" id="pwToggle" aria-label="Tampilkan password" aria-pressed="false">' + icon('eye', 18) + '</button></div></div>' +
        '<div id="loginError" class="form-error" role="alert" hidden></div>' +
        '<button type="submit" class="btn btn-primary btn-lg btn-block">Login</button></form>' +
        '<div class="help-box">' + icon('info', 18) + '<div><strong>Mengalami kendala login?</strong><span>Lupa password atau akun tidak bisa dipakai? Hubungi tim HRD/L&amp;D melalui atasan atau jalur komunikasi internal perusahaan.</span></div></div>' +
        '<div class="demo-box"><div class="demo-title">Akun demo (prototype)</div><div class="demo-grid">' + demo + '</div>' +
        '<button type="button" class="link-btn" id="resetDemo">Reset data demo</button></div>' +
        '</div></section></main>',
      after: function (root) {
        const form = T.$('#loginForm', root), err = T.$('#loginError', root);
        const nik = T.$('#nik', root), pw = T.$('#pw', root);
        T.$('#pwToggle', root).addEventListener('click', function (e) {
          const btn = e.currentTarget, show = pw.type === 'password';
          pw.type = show ? 'text' : 'password';
          btn.innerHTML = icon(show ? 'eyeOff' : 'eye', 18);
          btn.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password');
          btn.setAttribute('aria-pressed', show ? 'true' : 'false');
        });
        T.on(root, 'click', '[data-demo]', function (e, el) {
          const d = T.DEMO_ACCOUNTS[Number(el.getAttribute('data-demo'))];
          nik.value = d.nik; pw.value = d.password; err.hidden = true; pw.focus();
        });
        T.$('#resetDemo', root).addEventListener('click', function () {
          T.confirm('Semua data demo (karyawan, materi, kuis, dan progres) akan dikembalikan ke kondisi awal. Lanjutkan?', { title: 'Reset Data Demo', okLabel: 'Reset', danger: true }).then(function (ok) {
            if (ok) { db.reset(); T.toast('Data demo dikembalikan ke kondisi awal.', 'success'); }
          });
        });
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          if (!nik.value.trim() || !pw.value) {
            err.textContent = 'NIK dan password wajib diisi.'; err.hidden = false; return;
          }
          const r = db.login(nik.value, pw.value);
          if (!r.ok) { err.textContent = r.error; err.hidden = false; pw.value = ''; pw.focus(); return; }
          location.hash = r.user.role === 'admin' ? '#/admin' : '#/dashboard';
        });
      }
    };
  };

  /* ======================================================================
     DASHBOARD KARYAWAN
     ====================================================================== */
  P.dashboard = function (ctx) {
    const u = ctx.user, s = db.userStats(u), list = db.assigned(u);
    const cont = list.filter(c => db.statusOf(u.nik, c.id) === 'progress')
      .sort((a, b) => (db.prog(u.nik, b.id).lastActivityAt || '').localeCompare(db.prog(u.nik, a.id).lastActivityAt || '')).slice(0, 3);
    const newest = list.slice().sort((a, b) => (b.addedAt || '').localeCompare(a.addedAt || '')).slice(0, 4);
    const reco = list.filter(c => db.statusOf(u.nik, c.id) === 'belum')
      .sort((a, b) => (db.isRequired(u, b) ? 1 : 0) - (db.isRequired(u, a) ? 1 : 0)).slice(0, 3);
    const acts = db.activityOf(u.nik, 6);
    const anns = db.announcements().slice(0, 3);

    const actHtml = acts.length ? '<ul class="timeline">' + acts.map(function (a) {
      const c = db.course(a.cid), meta = ACT[a.type] || ACT.mulai;
      return '<li><span class="tl-ic tl-' + a.type + '">' + icon(meta.ic, 16) + '</span><div><div class="tl-text">' + meta.text + ' <strong>' + esc(c ? c.title : 'Materi (sudah dihapus)') + '</strong></div><div class="tl-time">' + T.relTime(a.at) + '</div></div></li>';
    }).join('') + '</ul>' : '<p class="muted">Belum ada aktivitas. Mulai belajar dari katalog.</p>';

    const html =
      '<section class="welcome card-orange">' +
      '<div class="welcome-text"><p class="eyebrow">Tigalapan Learning Center</p><h1>Selamat Datang, ' + esc(u.name) + '!</h1>' +
      '<p>Be Different, Be Better, Grow Together. Lanjutkan perjalanan belajar Anda hari ini.</p>' +
      '<ul class="info-chips"><li>' + icon('user', 16) + ' NIK ' + esc(u.nik) + '</li><li>' + icon('briefcase', 16) + ' ' + esc(u.jabatan) + '</li><li>' + icon('pin', 16) + ' ' + esc(u.lokasi) + '</li><li>' + icon('star', 16) + ' ' + esc(u.level) + '</li></ul></div>' +
      '<div class="welcome-ring">' + T.ring(s.pct, 128) + '</div></section>' +

      '<section class="stats-grid" aria-label="Ringkasan progres belajar">' +
      statCard('book', 'Total Materi', s.total, 'sesuai jabatan Anda') +
      statCard('checkCircle', 'Materi Selesai', s.selesai, 'lulus kuis') +
      statCard('clock', 'Materi Belum Selesai', s.belumSelesai, s.progress + ' sedang dipelajari') +
      statCard('quiz', 'Rata-rata Nilai Kuis', s.avgScore == null ? '-' : Math.round(s.avgScore), 'nilai terbaik per materi') +
      statCard('chart', 'Persentase Progres', s.pct + '%', '', T.progressBar(s.pct)) + '</section>' +

      (s.wajibTotal ? '<div class="note-bar">' + icon('flag', 18) + '<span>Materi wajib untuk jabatan Anda: <strong>' + s.wajibSelesai + ' dari ' + s.wajibTotal + '</strong> selesai.</span></div>' : '') +

      '<div class="dash-grid"><div class="dash-main">' +
      '<section class="card"><div class="card-head"><h2>Lanjutkan Pembelajaran</h2><a class="link" href="#/catalog">Lihat katalog</a></div>' +
      (cont.length ? '<div class="row-list">' + cont.map(c => miniRow(c, u, true)).join('') + '</div>' : '<p class="muted">Tidak ada materi yang sedang dipelajari. Pilih materi dari rekomendasi di bawah.</p>') + '</section>' +
      '<section class="card"><div class="card-head"><h2>Materi Terbaru</h2></div><div class="row-list">' + newest.map(c => miniRow(c, u, false)).join('') + '</div></section>' +
      '<section class="card"><div class="card-head"><h2>Rekomendasi Materi</h2></div>' +
      (reco.length ? '<div class="row-list">' + reco.map(c => miniRow(c, u, false)).join('') + '</div>' : '<p class="muted">Semua materi untuk jabatan Anda sudah dimulai. Kerja bagus!</p>') + '</section>' +
      '</div><aside class="dash-side">' +
      '<section class="card"><div class="card-head"><h2>' + icon('megaphone', 20) + ' Pengumuman HRD/L&amp;D</h2></div>' +
      (anns.length ? '<ul class="ann-list">' + anns.map(a => '<li><strong>' + esc(a.title) + '</strong><p>' + esc(a.body) + '</p><span class="muted-sm">' + T.fmtDate(a.at) + '</span></li>').join('') + '</ul>' : '<p class="muted">Belum ada pengumuman.</p>') + '</section>' +
      '<section class="card"><div class="card-head"><h2>Riwayat Aktivitas</h2><a class="link" href="#/history">Selengkapnya</a></div>' + actHtml + '</section>' +
      '</aside></div>';
    return { title: 'Dashboard', html: html };
  };

  /* ======================================================================
     KATALOG PEMBELAJARAN
     ====================================================================== */
  const catalogState = { q: '', cat: '', jab: '', st: '' };

  P.catalog = function (ctx) {
    const u = ctx.user;
    const opt = (v, l, cur) => '<option value="' + esc(v) + '"' + (cur === v ? ' selected' : '') + '>' + esc(l) + '</option>';
    const html =
      '<div class="page-head"><div><h1>Katalog Pembelajaran</h1><p class="muted">Seluruh materi pelatihan Tigalapan Indonesia. Materi berlabel <span class="chip chip-req-inline">Wajib</span> adalah kewajiban untuk jabatan Anda.</p></div></div>' +
      '<div class="toolbar card">' +
      '<div class="search-box">' + icon('search', 18) + '<input id="fQ" type="search" placeholder="Cari materi..." aria-label="Cari materi" value="' + esc(catalogState.q) + '" /></div>' +
      '<select id="fCat" aria-label="Filter kategori">' + opt('', 'Semua Kategori', catalogState.cat) + T.CATEGORIES.map(c => opt(c.id, c.name, catalogState.cat)).join('') + '</select>' +
      '<select id="fJab" aria-label="Filter level jabatan">' + opt('', 'Semua Level Jabatan', catalogState.jab) + T.JABATAN.map(j => opt(j, j, catalogState.jab)).join('') + '</select>' +
      '<select id="fSt" aria-label="Filter status pembelajaran">' + opt('', 'Semua Status', catalogState.st) + opt('belum', 'Belum Dimulai', catalogState.st) + opt('progress', 'Sedang Dipelajari', catalogState.st) + opt('selesai', 'Selesai', catalogState.st) + '</select>' +
      '<button type="button" class="btn btn-ghost" id="fReset">' + icon('refresh', 16) + ' Reset</button></div>' +
      '<div id="catalogList" aria-live="polite"></div>';

    return {
      title: 'Katalog Pembelajaran', html: html,
      after: function (root) {
        const list = T.$('#catalogList', root);
        function render() {
          const q = catalogState.q.trim().toLowerCase();
          const items = db.courses().filter(function (c) {
            if (catalogState.cat && c.cat !== catalogState.cat) return false;
            if (catalogState.jab && (c.roles || []).indexOf(catalogState.jab) === -1) return false;
            if (catalogState.st && db.statusOf(u.nik, c.id) !== catalogState.st) return false;
            if (q && (c.title + ' ' + c.desc + ' ' + T.catOf(c.cat).name).toLowerCase().indexOf(q) === -1) return false;
            return true;
          });
          if (!items.length) {
            list.innerHTML = '<div class="empty card"><div class="empty-ic">' + icon('search', 36) + '</div><h2>Materi tidak ditemukan</h2><p>Coba ubah kata kunci atau filter yang digunakan.</p></div>';
            return;
          }
          list.innerHTML = '<p class="result-count">Menampilkan ' + items.length + ' materi</p>' + T.CATEGORIES.map(function (cat) {
            const group = items.filter(c => c.cat === cat.id);
            if (!group.length) return '';
            return '<section class="cat-group"><div class="cat-head"><span class="cat-ic">' + icon(cat.icon, 20) + '</span><h2>' + esc(cat.name) + '</h2><span class="count-pill">' + group.length + '</span></div>' +
              '<div class="course-grid">' + group.map(c => courseCard(c, u)).join('') + '</div></section>';
          }).join('');
        }
        T.$('#fQ', root).addEventListener('input', e => { catalogState.q = e.target.value; render(); });
        T.$('#fCat', root).addEventListener('change', e => { catalogState.cat = e.target.value; render(); });
        T.$('#fJab', root).addEventListener('change', e => { catalogState.jab = e.target.value; render(); });
        T.$('#fSt', root).addEventListener('change', e => { catalogState.st = e.target.value; render(); });
        T.$('#fReset', root).addEventListener('click', function () {
          catalogState.q = catalogState.cat = catalogState.jab = catalogState.st = '';
          T.$('#fQ', root).value = ''; T.$('#fCat', root).value = ''; T.$('#fJab', root).value = ''; T.$('#fSt', root).value = '';
          render();
        });
        render();
      }
    };
  };

  /* ======================================================================
     DETAIL MATERI
     ====================================================================== */
  P.course = function (ctx) {
    const u = ctx.user, c = db.course(ctx.args[0]);
    if (!c) return T.notFound('Materi tidak ditemukan', '#/catalog', 'Kembali ke Katalog');
    const preview = u.role === 'admin';
    const last = c.sections.length - 1;
    if (last < 0) return T.notFound('Materi ini belum memiliki isi', preview ? '#/admin/courses' : '#/catalog', 'Kembali');
    const hasVideo = db.videoRequired(c.id);
    const hasQuiz = db.hasQuiz(c.id);
    const base = '#/course/' + c.id + '/';
    const cat = T.catOf(c.cat);

    // Tentukan tampilan: video atau submateri
    const arg = ctx.args[1];
    let isVideo = false, idx = 0;
    if (arg === 'video' && hasVideo) isVideo = true;
    else {
      const n = parseInt(arg, 10);
      if (isNaN(n)) {
        const p0 = !preview && db.prog(u.nik, c.id);
        // Karyawan yang belum menonton video dan belum membaca apa pun dibuka pada video
        if (hasVideo && !preview && !db.videoDone(u.nik, c.id) && (!p0 || p0.readSections.length === 0)) isVideo = true;
        else idx = p0 ? Math.min(p0.lastSection || 0, last) : 0;
      } else idx = Math.max(0, Math.min(last, n - 1));
    }
    const sec = c.sections[idx];
    if (!preview) { if (isVideo) db.startCourse(u.nik, c.id); else db.markSectionRead(u.nik, c.id, idx); }

    // Isi panel samping (daftar isi, progres, aksi). Dirender ulang saat status video berubah.
    function sideHTML() {
      const p = !preview ? db.prog(u.nik, c.id) : null;
      const readCount = preview ? c.sections.length : db.readCount(u.nik, c.id);
      const allRead = readCount >= c.sections.length;
      const done = !!(p && p.materialDone), passed = !!(p && p.passed);
      const vOk = preview || db.videoOk(u.nik, c.id);
      const vDone = hasVideo && !preview && db.videoDone(u.nik, c.id);
      const pct = preview ? 0 : db.pctOf(u.nik, c.id);
      const vPct = hasVideo && !preview ? Math.round(db.videoFrac(u.nik, c.id) * 100) : 0;

      let toc = '';
      if (hasVideo) {
        toc += '<li><a class="toc-item' + (isVideo ? ' active' : '') + (vDone ? ' read' : '') + '" href="' + base + 'video"' + (isVideo ? ' aria-current="step"' : '') + '>' +
          '<span class="toc-dot">' + (vDone && !isVideo ? icon('check', 13) : icon('play', 12)) + '</span><span>Video Pembelajaran</span></a></li>';
      }
      toc += c.sections.map(function (s, i) {
        const isRead = preview ? false : p && p.readSections.indexOf(i) !== -1;
        const active = !isVideo && i === idx;
        return '<li><a class="toc-item' + (active ? ' active' : '') + (isRead ? ' read' : '') + '" href="' + base + (i + 1) + '"' + (active ? ' aria-current="step"' : '') + '>' +
          '<span class="toc-dot">' + (isRead && !active ? icon('check', 13) : (i + 1)) + '</span><span>' + esc(s.title) + '</span></a></li>';
      }).join('');

      let act = '';
      if (!preview) {
        const videoLock = '<div class="toc-state warn">' + icon('lock', 18) + ' ' + (hasQuiz ? 'Kuis terkunci. ' : '') + 'Tonton video sampai selesai.</div><a class="btn btn-primary btn-block" href="' + base + 'video">' + icon('play', 16) + ' ' + (vPct > 0 ? 'Lanjutkan Video' : 'Tonton Video') + '</a>';
        if (passed) act = '<div class="toc-state ok">' + icon('checkCircle', 18) + ' Materi dan kuis selesai</div><a class="btn btn-secondary btn-block" href="#/quiz/' + c.id + '">Lihat Hasil Kuis</a>';
        else if (done && !vOk) act = videoLock;
        else if (done && hasQuiz) act = '<div class="toc-state">' + icon('checkCircle', 18) + ' Materi sudah ditandai selesai</div><a class="btn btn-primary btn-block" href="#/quiz/' + c.id + '">Kerjakan Kuis</a>';
        else if (done) act = '<div class="toc-state ok">' + icon('checkCircle', 18) + ' Materi selesai</div>';
        else {
          const ready = allRead && vOk;
          const need = [];
          if (!vOk) need.push('tonton video sampai selesai');
          if (!allRead) need.push('baca semua submateri');
          act = '<button type="button" class="btn btn-primary btn-block" data-mark-done' + (ready ? '' : ' aria-disabled="true"') + '>' + icon('check', 16) + ' Tandai Selesai</button>' +
            (ready ? '' : '<p class="muted-sm">Untuk menandai selesai: ' + need.join(' dan ') + '.</p>');
        }
      }

      return '<h2>Daftar Isi</h2><ol class="toc">' + toc + '</ol>' +
        (preview ? '' : '<div class="toc-progress"><div class="toc-prog-row"><span>Progres materi</span><strong>' + pct + '%</strong></div>' + T.progressBar(pct) +
          '<p class="muted-sm">' + readCount + ' dari ' + c.sections.length + ' submateri dibaca</p>' +
          (hasVideo ? '<p class="muted-sm">' + (vDone ? 'Video selesai ditonton' : 'Video: ' + vPct + '% ditonton') + '</p>' : '') + '</div>') +
        '<div class="toc-actions">' + act + '</div>';
    }

    // Isi utama
    let main;
    if (isVideo) {
      main = '<div class="video-section"><p class="eyebrow">Video Pembelajaran</p><h3>' + esc(c.title) + '</h3>' +
        (preview
          ? '<div class="callout">' + icon('eye', 18) + '<div>Pratinjau admin: pemutar tidak dibatasi dan progres tidak dicatat. Karyawan hanya dapat menonton tanpa percepatan dan tanpa melompat maju.</div></div>'
          : '<ul class="video-rules"><li>' + icon('check', 16) + ' Video tidak dapat dipercepat.</li><li>' + icon('check', 16) + ' Anda boleh memundurkan video, tetapi tidak dapat melompat ke bagian yang belum ditonton.</li>' +
            '<li>' + icon('check', 16) + ' Jika berhenti di tengah, posisi terakhir tersimpan dan dapat dilanjutkan kapan saja.</li><li>' + icon('check', 16) + ' ' + (hasQuiz ? 'Kuis terbuka setelah video selesai ditonton.' : 'Materi dapat ditandai selesai setelah video selesai ditonton.') + '</li></ul>') +
        '<div id="videoHost"></div>' + (preview ? '' : '<div class="video-status" id="videoStatus"></div>') +
        '<div class="reader-nav"><span class="btn btn-secondary is-disabled" aria-disabled="true">' + icon('arrowLeft', 16) + ' Sebelumnya</span><span class="reader-pos">Video</span>' +
        '<a class="btn btn-primary" href="' + base + '1">Lanjut ke Submateri ' + icon('arrowRight', 16) + '</a></div></div>';
    } else {
      const p = !preview ? db.prog(u.nik, c.id) : null;
      const allRead = preview || db.readCount(u.nik, c.id) >= c.sections.length;
      const done = !!(p && p.materialDone), passed = !!(p && p.passed);
      const vOk = preview || db.videoOk(u.nik, c.id);
      const prevBtn = idx > 0
        ? '<a class="btn btn-secondary" href="' + base + idx + '">' + icon('arrowLeft', 16) + ' Sebelumnya</a>'
        : (hasVideo ? '<a class="btn btn-secondary" href="' + base + 'video">' + icon('arrowLeft', 16) + ' Video</a>'
          : '<span class="btn btn-secondary is-disabled" aria-disabled="true">' + icon('arrowLeft', 16) + ' Sebelumnya</span>');
      let nextBtn;
      if (idx < last) nextBtn = '<a class="btn btn-primary" href="' + base + (idx + 2) + '">Berikutnya ' + icon('arrowRight', 16) + '</a>';
      else if (preview) nextBtn = '';
      else if (done) {
        if (!vOk) nextBtn = '<a class="btn btn-primary" href="' + base + 'video">' + icon('play', 16) + ' Tonton Video</a>';
        else nextBtn = hasQuiz && !passed ? '<a class="btn btn-primary" href="#/quiz/' + c.id + '">Kerjakan Kuis ' + icon('arrowRight', 16) + '</a>' : '<a class="btn btn-primary" href="#/catalog">Kembali ke Katalog</a>';
      } else nextBtn = '<button type="button" class="btn btn-primary" data-mark-done' + (allRead && vOk ? '' : ' aria-disabled="true"') + '>' + icon('check', 16) + ' Tandai Selesai</button>';

      const sameCat = db.courses().filter(x => x.cat === c.cat);
      const ci = sameCat.findIndex(x => x.id === c.id);
      const pc = sameCat[ci - 1], nc = sameCat[ci + 1];
      const pager = (pc || nc) ? '<nav class="course-pager" aria-label="Materi lain dalam kategori">' +
        (pc ? '<a href="#/course/' + pc.id + '"><span>Materi sebelumnya</span><strong>' + esc(pc.title) + '</strong></a>' : '<span></span>') +
        (nc ? '<a class="right" href="#/course/' + nc.id + '"><span>Materi berikutnya</span><strong>' + esc(nc.title) + '</strong></a>' : '<span></span>') + '</nav>' : '';
      main = T.sectionIllus(c, idx, c.sections.length) +
        '<div class="prose">' + T.md(sec.body) + '</div>' +
        '<div class="reader-nav">' + prevBtn + '<span class="reader-pos">' + (idx + 1) + ' / ' + c.sections.length + '</span>' + nextBtn + '</div>' + pager;
    }

    const html =
      '<div class="reading-bar" aria-hidden="true"><span id="readBar"></span></div>' +
      '<a class="back-link" href="' + (preview ? '#/admin/courses' : '#/catalog') + '">' + icon('arrowLeft', 16) + ' ' + (preview ? 'Kembali ke Manajemen Materi' : 'Kembali ke Katalog') + '</a>' +
      (preview ? '<div class="note-bar">' + icon('eye', 18) + '<span>Mode pratinjau admin. Progres tidak dicatat.</span></div>' : '') +
      '<section class="course-hero card"><div class="hero-illus">' + T.heroIllus(c) + '</div><div class="hero-info">' +
      '<div class="hero-badges"><span class="badge badge-orange-soft">' + esc(cat.name) + '</span>' + (!preview && db.isRequired(u, c) ? '<span class="chip chip-req-inline">Wajib</span>' : '') + (preview ? '' : T.statusBadge(db.statusOf(u.nik, c.id))) + '</div>' +
      '<h1>' + esc(c.title) + '</h1><p>' + esc(c.desc) + '</p>' +
      '<div class="course-meta"><span>' + icon('clock', 15) + ' ' + T.fmtDur(c.dur) + '</span><span>' + icon('book', 15) + ' ' + c.sections.length + ' submateri</span>' +
      (hasVideo ? '<span>' + icon('play', 15) + ' Video wajib</span>' : '') +
      (hasQuiz ? '<span>' + icon('quiz', 15) + ' ' + db.quiz(c.id).questions.length + ' soal kuis</span>' : '') + '</div></div></section>' +
      '<div class="reader"><aside class="reader-toc card" id="readerToc">' + sideHTML() + '</aside>' +
      '<article class="reader-main card" id="readerMain">' +
      (c.draft ? '<div class="draft-note">' + icon('alert', 18) + '<span><strong>Materi draf.</strong> Isi masih berupa kerangka umum. Tim L&amp;D dapat melengkapinya dengan materi resmi perusahaan melalui Manajemen Materi.</span></div>' : '') +
      main + '</article></div>';

    return {
      title: c.title, html: html,
      after: function (root) {
        window.scrollTo(0, 0);
        // Indikator progres membaca berbasis scroll
        const bar = T.$('#readBar', root), mainEl = T.$('#readerMain', root);
        function onScroll() {
          if (!bar || !mainEl) return;
          const r = mainEl.getBoundingClientRect();
          const scrolled = Math.max(0, -r.top + 120);
          const range = Math.max(1, r.height - window.innerHeight + 240);
          bar.style.width = Math.min(100, scrolled / range * 100).toFixed(1) + '%';
        }
        window.addEventListener('scroll', onScroll, { passive: true });
        T.cleanups.push(function () { window.removeEventListener('scroll', onScroll); });
        onScroll();

        const refreshSide = function () { const el = T.$('#readerToc', root); if (el) el.innerHTML = sideHTML(); };

        T.on(root, 'click', '[data-mark-done]', function () {
          // Syarat dihitung ulang saat diklik agar selalu mengikuti kondisi terbaru
          if (!db.videoOk(u.nik, c.id)) { T.toast('Tonton video pembelajaran sampai selesai terlebih dahulu.', 'error'); return; }
          const rc = db.readCount(u.nik, c.id);
          if (rc < c.sections.length) { T.toast('Baca semua submateri terlebih dahulu (' + rc + ' dari ' + c.sections.length + ').', 'error'); return; }
          db.markMaterialDone(u.nik, c.id);
          T.toast(hasQuiz ? 'Materi ditandai selesai. Silakan kerjakan kuis.' : 'Materi selesai. Kerja bagus!', 'success');
          T.refresh();
        });

        if (isVideo) {
          const host = T.$('#videoHost', root), stEl = T.$('#videoStatus', root);
          let lastPaint = 0;
          const paint = function (info) {
            if (!stEl) return;
            const now = Date.now();
            if (!info.done && now - lastPaint < 500) return;
            lastPaint = now;
            const pct = info.done ? 100 : (info.dur ? Math.min(100, Math.round(info.max / info.dur * 100)) : 0);
            stEl.innerHTML = '<div class="video-status-row"><span>' + (info.done ? icon('checkCircle', 18) + ' Video selesai ditonton' : 'Progres tontonan') + '</span><strong>' + pct + '%</strong></div>' + T.progressBar(pct) +
              '<p class="muted-sm">' + (info.done ? 'Anda boleh menonton ulang kapan saja.' :
                (info.max > 1 ? 'Posisi tersimpan ' + T.clock(info.pos) + (info.dur ? ' dari ' + T.clock(info.dur) : '') + '. Anda dapat berhenti dan melanjutkan nanti.' : 'Putar video sampai selesai.')) + '</p>';
          };
          const player = T.videoPlayer(host, {
            url: c.video, free: preview, state: preview ? {} : db.video(u.nik, c.id),
            onSave: function (patch) { db.saveVideo(u.nik, c.id, patch); refreshSide(); },
            onStatus: paint,
            onDone: function () {
              T.toast(hasQuiz ? 'Video selesai ditonton. Baca materi lalu tandai selesai untuk membuka kuis.' : 'Video selesai ditonton.', 'success');
              refreshSide();
            }
          });
          T.cleanups.push(player.destroy);
        }
      }
    };
  };

  /* ======================================================================
     KUIS DAN EVALUASI
     ====================================================================== */
  const LETTERS = ['A', 'B', 'C', 'D'];

  P.quiz = function (ctx) {
    const u = ctx.user, c = db.course(ctx.args[0]);
    if (!c) return T.notFound('Materi tidak ditemukan', '#/catalog', 'Kembali ke Katalog');
    if (u.role === 'admin') {
      return { title: 'Kuis', html: '<div class="empty card"><div class="empty-ic">' + icon('quiz', 36) + '</div><h2>Kuis dikerjakan oleh karyawan</h2><p>Kelola soal melalui menu Manajemen Kuis.</p><a class="btn btn-primary" href="#/admin/quizzes">Ke Manajemen Kuis</a></div>' };
    }
    const quiz = db.quiz(c.id), total = quiz.questions.length;
    if (!total) return { title: 'Kuis', html: '<div class="empty card"><div class="empty-ic">' + icon('quiz', 36) + '</div><h2>Kuis belum tersedia</h2><p>Materi ini belum memiliki soal kuis.</p><a class="btn btn-primary" href="#/course/' + c.id + '">Kembali ke Materi</a></div>' };
    const p = db.prog(u.nik, c.id);
    const lockedMat = !p || !p.materialDone;
    const hasVid = db.videoRequired(c.id);
    const lockedVid = !(p && p.passed) && !db.videoOk(u.nik, c.id);
    if (lockedMat || lockedVid) {
      const vf = Math.round(db.videoFrac(u.nik, c.id) * 100);
      const li = (ok, ic, text) => '<li class="' + (ok ? 'ok' : 'todo') + '">' + icon(ok ? 'checkCircle' : ic, 18) + '<span>' + text + '</span></li>';
      return {
        title: 'Kuis',
        html: '<a class="back-link" href="#/course/' + c.id + '">' + icon('arrowLeft', 16) + ' Kembali ke Materi</a>' +
          '<div class="empty card"><div class="empty-ic">' + icon('lock', 36) + '</div><h2>Kuis belum dapat dibuka</h2><p>Selesaikan langkah berikut terlebih dahulu:</p>' +
          '<ul class="req-list">' + (hasVid ? li(!lockedVid, 'play', 'Tonton video pembelajaran sampai selesai' + (lockedVid ? ' (' + vf + '%)' : '')) : '') +
          li(!lockedMat, 'book', 'Baca seluruh submateri lalu tekan Tandai Selesai') + '</ul>' +
          '<div class="btn-row center">' + (lockedVid ? '<a class="btn btn-primary" href="#/course/' + c.id + '/video">' + icon('play', 16) + ' ' + (vf > 0 ? 'Lanjutkan Video' : 'Tonton Video') + '</a>' : '') +
          '<a class="btn ' + (lockedVid ? 'btn-secondary' : 'btn-primary') + '" href="#/course/' + c.id + '">Buka Materi</a></div></div>'
      };
    }

    const state = { phase: 'intro', idx: 0, answers: new Array(total).fill(null), result: null };
    const passScore = db.passScoreFor(c.id);

    const html = '<a class="back-link" href="#/course/' + c.id + '">' + icon('arrowLeft', 16) + ' Kembali ke Materi</a><div id="quizRoot"></div>';

    return {
      title: 'Kuis: ' + c.title, html: html,
      after: function (root) {
        const box = T.$('#quizRoot', root);
        window.scrollTo(0, 0);

        function head(extra) {
          return '<div class="quiz-head"><div><p class="eyebrow">Kuis dan Evaluasi</p><h1>' + esc(c.title) + '</h1></div>' + (extra || '') + '</div>';
        }

        function renderIntro() {
          const pr = db.prog(u.nik, c.id);
          const left = db.attemptsLeft(u.nik, c.id), max = db.maxAttemptsFor(c.id);
          const passed = pr.passed;
          let action;
          if (passed) action = '<div class="callout ok">' + icon('checkCircle', 18) + '<div>Anda sudah lulus kuis ini dengan nilai terbaik <strong>' + T.fmtScore(pr.bestScore) + '</strong>.</div></div><a class="btn btn-primary" href="#/catalog">Kembali ke Katalog</a> <a class="btn btn-secondary" href="#/history">Lihat Riwayat</a>';
          else if (left <= 0) action = '<div class="callout warn">' + icon('alert', 18) + '<div>Kesempatan mengerjakan kuis sudah habis. Silakan hubungi tim HRD/L&amp;D untuk membuka kesempatan berikutnya.</div></div><a class="btn btn-secondary" href="#/course/' + c.id + '/1">Pelajari Kembali</a>';
          else action = '<button type="button" class="btn btn-primary btn-lg" data-start>' + icon('play', 16) + ' Mulai Kuis</button>';
          box.innerHTML = '<div class="card quiz-intro">' + head() +
            '<div class="quiz-facts">' +
            '<div><span>Jumlah soal</span><strong>' + total + '</strong></div>' +
            '<div><span>Nilai minimum lulus</span><strong>' + passScore + '</strong></div>' +
            '<div><span>Sisa kesempatan</span><strong>' + (left === Infinity ? 'Tidak terbatas' : left + ' dari ' + max) + '</strong></div>' +
            '<div><span>Nilai terakhir</span><strong>' + T.fmtScore(pr.lastScore) + '</strong></div></div>' +
            '<ul class="tips"><li>Soal berupa pilihan ganda A, B, C, dan D. Satu soal ditampilkan per layar.</li><li>Anda dapat berpindah antarsoal dan mengubah jawaban sebelum menekan Submit Jawaban.</li><li>Soal yang tidak dijawab dihitung salah. Kunci jawaban tidak ditampilkan sebelum kuis selesai.</li></ul>' +
            '<div class="quiz-actions">' + action + '</div></div>';
        }

        function renderRun() {
          const q = quiz.questions[state.idx];
          const answered = state.answers.filter(a => a !== null).length;
          const opts = q.options.map(function (o, k) {
            const sel = state.answers[state.idx] === k;
            return '<button type="button" class="option' + (sel ? ' selected' : '') + '" role="radio" aria-checked="' + sel + '" data-opt="' + k + '"><span class="opt-key">' + LETTERS[k] + '</span><span class="opt-text">' + esc(o) + '</span></button>';
          }).join('');
          const nums = quiz.questions.map(function (_, i) {
            const cls = (i === state.idx ? ' current' : '') + (state.answers[i] !== null ? ' answered' : '');
            return '<button type="button" class="qnum' + cls + '" data-go="' + i + '" aria-label="Soal ' + (i + 1) + (state.answers[i] !== null ? ', sudah dijawab' : ', belum dijawab') + '"' + (i === state.idx ? ' aria-current="true"' : '') + '>' + (i + 1) + '</button>';
          }).join('');
          box.innerHTML = head('<div class="quiz-counter">Soal <strong>' + (state.idx + 1) + '</strong> dari ' + total + '</div>') +
            '<div class="quiz-progress">' + T.progressBar(answered / total * 100) + '<span>' + answered + ' dari ' + total + ' terjawab</span></div>' +
            '<div class="quiz-layout"><div class="card quiz-card"><p class="q-label">Soal ' + (state.idx + 1) + '</p><h2 class="q-text">' + esc(q.q) + '</h2>' +
            '<div class="options" role="radiogroup" aria-label="Pilihan jawaban">' + opts + '</div>' +
            '<div class="quiz-nav"><button type="button" class="btn btn-secondary" data-prev' + (state.idx === 0 ? ' disabled' : '') + '>' + icon('arrowLeft', 16) + ' Sebelumnya</button>' +
            '<button type="button" class="btn btn-secondary" data-next' + (state.idx === total - 1 ? ' disabled' : '') + '>Berikutnya ' + icon('arrowRight', 16) + '</button></div></div>' +
            '<aside class="card quiz-side"><h3>Nomor Soal</h3><div class="qnums">' + nums + '</div>' +
            '<div class="legend"><span><i class="lg lg-cur"></i> Saat ini</span><span><i class="lg lg-ans"></i> Terjawab</span><span><i class="lg"></i> Belum</span></div>' +
            '<button type="button" class="btn btn-primary btn-block" data-submit>' + icon('check', 16) + ' Submit Jawaban</button></aside></div>';
        }

        function renderResult() {
          const r = state.result, left = db.attemptsLeft(u.nik, c.id);
          const review = quiz.questions.map(function (q, i) {
            const d = r.details[i];
            const mine = d.chosen === null ? '<em>Tidak dijawab</em>' : LETTERS[d.chosen] + '. ' + esc(q.options[d.chosen]);
            return '<li class="' + (d.correct ? 'ok' : 'bad') + '"><div class="rv-q"><span class="rv-no">' + (i + 1) + '</span>' + esc(q.q) + '</div>' +
              '<div class="rv-a">Jawaban Anda: ' + mine + ' ' + (d.correct ? T.badge('Benar', 'badge-green') : T.badge('Salah', 'badge-red')) + '</div>' +
              (r.passed && !d.correct ? '<div class="rv-k">Jawaban benar: ' + LETTERS[q.answer] + '. ' + esc(q.options[q.answer]) + '</div>' : '') + '</li>';
          }).join('');
          let actions;
          if (r.passed) actions = '<a class="btn btn-primary" href="#/catalog">Kembali ke Katalog</a> <a class="btn btn-secondary" href="#/history">Lihat Riwayat</a>';
          else actions = '<a class="btn btn-secondary" href="#/course/' + c.id + '/1">' + icon('book', 16) + ' Pelajari Kembali</a> ' +
            (left > 0 ? '<button type="button" class="btn btn-primary" data-retry>' + icon('refresh', 16) + ' Ulangi Kuis</button>' : '<button type="button" class="btn btn-primary" disabled>Ulangi Kuis</button>');
          box.innerHTML = '<div class="card result-card ' + (r.passed ? 'pass' : 'fail') + '">' +
            '<div class="result-top"><div class="score-circle"><strong>' + r.score + '</strong><span>Nilai Akhir</span></div>' +
            '<div><p class="eyebrow">Hasil Evaluasi</p><h1>' + (r.passed ? 'Selamat, Anda Lulus!' : 'Belum Lulus') + '</h1>' +
            '<p class="muted">' + (r.passed ? 'Anda telah menyelesaikan materi ini.' : 'Nilai minimum kelulusan adalah ' + r.passScore + '. Pelajari kembali materinya lalu coba lagi.') + '</p>' +
            '<div>' + (r.passed ? T.badge('Lulus', 'badge-green') : T.badge('Belum Lulus', 'badge-red')) + '</div></div></div>' +
            '<dl class="result-grid"><div><dt>Nama Materi</dt><dd>' + esc(c.title) + '</dd></div><div><dt>Jumlah Soal</dt><dd>' + r.total + '</dd></div>' +
            '<div><dt>Jawaban Benar</dt><dd class="txt-green">' + r.correct + '</dd></div><div><dt>Jawaban Salah</dt><dd class="txt-red">' + r.wrong + '</dd></div>' +
            '<div><dt>Nilai Akhir</dt><dd>' + r.score + '</dd></div><div><dt>Status</dt><dd>' + (r.passed ? 'Lulus' : 'Belum Lulus') + '</dd></div></dl>' +
            (!r.passed && left <= 0 ? '<div class="callout warn">' + icon('alert', 18) + '<div>Kesempatan mengerjakan kuis sudah habis. Hubungi tim HRD/L&amp;D untuk membuka kesempatan berikutnya.</div></div>' : '') +
            (!r.passed && left > 0 && left !== Infinity ? '<p class="muted-sm">Sisa kesempatan: ' + left + '.</p>' : '') +
            '<div class="quiz-actions">' + actions + '</div>' +
            '<details class="review"><summary>Tinjau jawaban Anda</summary>' + (r.passed ? '' : '<p class="muted-sm">Kunci jawaban baru ditampilkan setelah Anda lulus.</p>') + '<ul class="review-list">' + review + '</ul></details></div>';
          window.scrollTo(0, 0);
        }

        function paint() {
          if (state.phase === 'intro') renderIntro();
          else if (state.phase === 'run') renderRun();
          else renderResult();
        }

        function submit() {
          const empty = state.answers.filter(a => a === null).length;
          const msg = empty ? 'Masih ada ' + empty + ' soal yang belum dijawab dan akan dihitung salah. Kirim jawaban sekarang?' : 'Kirim jawaban sekarang? Jawaban tidak dapat diubah setelah dikirim.';
          T.confirm(msg, { title: 'Submit Jawaban', okLabel: 'Ya, Kirim' }).then(function (ok) {
            if (!ok) return;
            state.result = db.submitQuiz(u.nik, c.id, state.answers);
            if (!state.result) { T.toast('Kuis terkunci. Selesaikan video dan materi terlebih dahulu.', 'error'); return; }
            state.phase = 'result';
            paint();
          });
        }

        T.on(box, 'click', '[data-start]', function () { state.phase = 'run'; paint(); window.scrollTo(0, 0); });
        T.on(box, 'click', '[data-retry]', function () { state.answers = new Array(total).fill(null); state.idx = 0; state.phase = 'run'; paint(); window.scrollTo(0, 0); });
        T.on(box, 'click', '[data-opt]', function (e, el) { state.answers[state.idx] = Number(el.getAttribute('data-opt')); renderRun(); });
        T.on(box, 'click', '[data-go]', function (e, el) { state.idx = Number(el.getAttribute('data-go')); renderRun(); });
        T.on(box, 'click', '[data-prev]', function () { if (state.idx > 0) { state.idx--; renderRun(); } });
        T.on(box, 'click', '[data-next]', function () { if (state.idx < total - 1) { state.idx++; renderRun(); } });
        T.on(box, 'click', '[data-submit]', submit);
        paint();
      }
    };
  };

  /* ======================================================================
     RIWAYAT PEMBELAJARAN
     ====================================================================== */
  const historyState = { q: '', cat: '', kel: '' };

  function historyRows(u) {
    return db.courses().map(function (c) {
      const p = db.prog(u.nik, c.id);
      if (!p || !p.startedAt) return null;
      const noQuizDone = !db.hasQuiz(c.id) && p.materialDone;
      const kel = (p.passed || noQuizDone) ? 'lulus' : (p.attempts > 0 ? 'belum-lulus' : 'belum-kuis');
      return { c: c, p: p, kel: kel, completedAt: db.completedAt(u.nik, c.id) };
    }).filter(Boolean).sort((a, b) => (b.p.startedAt || '').localeCompare(a.p.startedAt || ''));
  }
  const KEL = {
    'lulus': ['Lulus', 'badge-green'], 'belum-lulus': ['Belum Lulus', 'badge-red'], 'belum-kuis': ['Belum Kuis', 'badge-gray']
  };

  P.history = function (ctx) {
    const u = ctx.user;
    const opt = (v, l, cur) => '<option value="' + esc(v) + '"' + (cur === v ? ' selected' : '') + '>' + esc(l) + '</option>';
    const html =
      '<div class="page-head"><div><h1>Riwayat Pembelajaran</h1><p class="muted">Seluruh aktivitas belajar Anda, lengkap dengan nilai kuis dan status kelulusan.</p></div></div>' +
      '<div class="toolbar card"><div class="search-box">' + icon('search', 18) + '<input id="hQ" type="search" placeholder="Cari nama materi..." aria-label="Cari materi" value="' + esc(historyState.q) + '" /></div>' +
      '<select id="hCat" aria-label="Filter kategori">' + opt('', 'Semua Kategori', historyState.cat) + T.CATEGORIES.map(c => opt(c.id, c.name, historyState.cat)).join('') + '</select>' +
      '<select id="hKel" aria-label="Filter status kelulusan">' + opt('', 'Semua Status', historyState.kel) + opt('lulus', 'Lulus', historyState.kel) + opt('belum-lulus', 'Belum Lulus', historyState.kel) + opt('belum-kuis', 'Belum Kuis', historyState.kel) + '</select></div>' +
      '<div class="card"><div class="table-wrap"><table class="data-table"><thead><tr><th>Nama Materi</th><th>Kategori</th><th>Tanggal Mulai</th><th>Tanggal Selesai</th><th class="num">Nilai Kuis</th><th>Status Kelulusan</th></tr></thead><tbody id="hBody"></tbody></table></div><p class="result-count" id="hCount"></p></div>';
    return {
      title: 'Riwayat Pembelajaran', html: html,
      after: function (root) {
        const body = T.$('#hBody', root), count = T.$('#hCount', root);
        const all = historyRows(u);
        function render() {
          const q = historyState.q.trim().toLowerCase();
          const rows = all.filter(r => (!q || r.c.title.toLowerCase().indexOf(q) !== -1) && (!historyState.cat || r.c.cat === historyState.cat) && (!historyState.kel || r.kel === historyState.kel));
          body.innerHTML = rows.length ? rows.map(function (r) {
            const k = KEL[r.kel];
            return '<tr><td data-label="Nama Materi"><a class="link" href="#/course/' + r.c.id + '">' + esc(r.c.title) + '</a></td><td data-label="Kategori">' + esc(T.catOf(r.c.cat).name) + '</td>' +
              '<td data-label="Tanggal Mulai">' + T.fmtDate(r.p.startedAt) + '</td><td data-label="Tanggal Selesai">' + T.fmtDate(r.completedAt) + '</td>' +
              '<td data-label="Nilai Kuis" class="num">' + T.fmtScore(r.p.bestScore) + '</td><td data-label="Status Kelulusan">' + T.badge(k[0], k[1]) + '</td></tr>';
          }).join('') : '<tr><td colspan="6" class="empty-cell">' + (all.length ? 'Tidak ada riwayat yang sesuai filter.' : 'Belum ada riwayat belajar. Mulai dari katalog pembelajaran.') + '</td></tr>';
          count.textContent = rows.length + ' dari ' + all.length + ' riwayat ditampilkan';
        }
        T.$('#hQ', root).addEventListener('input', e => { historyState.q = e.target.value; render(); });
        T.$('#hCat', root).addEventListener('change', e => { historyState.cat = e.target.value; render(); });
        T.$('#hKel', root).addEventListener('change', e => { historyState.kel = e.target.value; render(); });
        render();
      }
    };
  };

  /* ======================================================================
     PROFIL KARYAWAN (juga dipakai admin)
     ====================================================================== */
  P.profile = function (ctx) {
    const u = ctx.user;
    const item = (ic, label, val) => '<div class="info-item"><span class="info-ic">' + icon(ic, 18) + '</span><div><dt>' + label + '</dt><dd>' + esc(val) + '</dd></div></div>';
    const html =
      '<div class="page-head"><div><h1>Profil Karyawan</h1><p class="muted">Informasi akun dan keamanan Anda.</p></div></div>' +
      '<div class="profile-grid"><section class="card profile-card"><div class="profile-top"><div class="avatar avatar-lg">' + esc(T.initials(u.name)) + '</div>' +
      '<div><h2>' + esc(u.name) + '</h2><p class="muted">' + esc(u.jabatan) + '</p>' + T.badge(u.role === 'admin' ? 'Admin HRD/L&D' : 'Karyawan', u.role === 'admin' ? 'badge-orange' : 'badge-gray') + '</div></div>' +
      '<dl class="info-grid">' + item('user', 'Nama Lengkap', u.name) + item('file', 'NIK', u.nik) + item('briefcase', 'Jabatan', u.jabatan) + item('users', 'Departemen / Divisi', u.divisi) +
      item('pin', 'Lokasi Kerja', u.lokasi) + item('calendar', 'Tanggal Bergabung', T.fmtDate(u.joinDate)) + item('star', 'Level Pembelajaran', u.level) + '</dl>' +
      '<div class="callout">' + icon('info', 18) + '<div>Data kepegawaian hanya dapat diubah oleh admin HRD/L&amp;D. Hubungi tim HRD/L&amp;D jika ada data yang tidak sesuai.</div></div></section>' +
      '<div class="profile-side"><section class="card"><h2>Ubah Password</h2>' +
      '<form id="pwForm" novalidate><div class="field"><label for="pwOld">Password Lama</label><input id="pwOld" type="password" autocomplete="current-password" required /></div>' +
      '<div class="field"><label for="pwNew">Password Baru</label><input id="pwNew" type="password" autocomplete="new-password" minlength="6" required /><small>Minimal 6 karakter.</small></div>' +
      '<div class="field"><label for="pwNew2">Konfirmasi Password Baru</label><input id="pwNew2" type="password" autocomplete="new-password" required /></div>' +
      '<div id="pwMsg" class="form-error" role="alert" hidden></div><button type="submit" class="btn btn-primary">Simpan Password</button></form></section>' +
      '<section class="card"><h2>Informasi Akun</h2><ul class="kv"><li><span>Status akun</span><strong>' + (u.active ? 'Aktif' : 'Nonaktif') + '</strong></li><li><span>Hak akses</span><strong>' + (u.role === 'admin' ? 'Admin HRD/L&amp;D' : 'Karyawan') + '</strong></li><li><span>Metode login</span><strong>NIK dan password</strong></li></ul></section></div></div>';
    return {
      title: 'Profil', html: html,
      after: function (root) {
        const msg = T.$('#pwMsg', root);
        T.$('#pwForm', root).addEventListener('submit', function (e) {
          e.preventDefault();
          const o = T.$('#pwOld', root).value, n = T.$('#pwNew', root).value, n2 = T.$('#pwNew2', root).value;
          msg.hidden = false; msg.className = 'form-error';
          if (!o || !n || !n2) { msg.textContent = 'Semua kolom wajib diisi.'; return; }
          if (n !== n2) { msg.textContent = 'Konfirmasi password baru tidak sama.'; return; }
          const r = db.changePassword(u.nik, o, n);
          if (!r.ok) { msg.textContent = r.error; return; }
          msg.hidden = true;
          e.target.reset();
          T.toast('Password berhasil diubah.', 'success');
        });
      }
    };
  };

  T.courseCard = courseCard;
})(window.TLC = window.TLC || {});
