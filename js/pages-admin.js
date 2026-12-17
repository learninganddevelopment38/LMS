/* ==========================================================================
   Tigalapan Learning Center - Halaman Admin HRD/L&D
   Dashboard, Manajemen Karyawan/Materi/Kuis, Monitoring, Laporan
   ========================================================================== */
(function (T) {
  'use strict';
  const db = T.db, esc = T.esc, icon = T.icon, P = T.pages = T.pages || {};

  const opts = (list, cur, allLabel) =>
    (allLabel != null ? '<option value="">' + esc(allLabel) + '</option>' : '') +
    list.map(v => '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(v) + '</option>').join('');
  // Daftar Departemen/Divisi dan Penempatan berasal dari Data Master (dikelola admin)
  const lokasiList = () => db.master('lokasi');
  const divisiList = () => db.master('divisi');
  // Pastikan nilai yang sudah tersimpan tetap muncul di dropdown
  const uniq0 = (list, cur) => (cur && list.indexOf(cur) === -1 ? list.concat(cur) : list);
  const field = (label, id, control, hint) =>
    '<div class="field"><label for="' + id + '">' + label + '</label>' + control + (hint ? '<small>' + hint + '</small>' : '') + '</div>';

  function groupStats(keyFn) {
    const map = {};
    db.activeEmployees().forEach(function (u) {
      const k = keyFn(u), s = db.userStats(u);
      const g = map[k] || (map[k] = { name: k, count: 0, pctSum: 0, done: 0, total: 0, scores: [] });
      g.count++; g.pctSum += s.pct; g.done += s.selesai; g.total += s.total;
      if (s.avgScore != null) g.scores.push(s.avgScore);
    });
    return Object.keys(map).map(function (k) {
      const g = map[k];
      return { name: g.name, count: g.count, pct: g.count ? Math.round(g.pctSum / g.count) : 0, doneRate: g.total ? Math.round(g.done / g.total * 100) : 0, avgScore: T.avg(g.scores) };
    }).sort((a, b) => b.pct - a.pct);
  }
  function barRows(rows) {
    if (!rows.length) return '<p class="muted">Belum ada data.</p>';
    return '<div class="bars">' + rows.map(r =>
      '<div class="bar-row"><span class="bar-label">' + esc(r.name) + ' <small>(' + r.count + ')</small></span>' +
      '<div class="bar"><span style="width:' + r.pct + '%"></span></div><span class="bar-val">' + r.pct + '%</span></div>').join('') + '</div>';
  }

  /* ======================================================================
     DASHBOARD ADMIN
     ====================================================================== */
  function adminDashboard() {
    const g = db.globalStats();
    // Distribusi status seluruh penugasan materi
    let selesai = 0, progress = 0, belum = 0;
    db.activeEmployees().forEach(u => { const s = db.userStats(u); selesai += s.selesai; progress += s.progress; belum += s.belumMulai; });
    const tot = selesai + progress + belum || 1;
    const seg = (n, cls, label) => '<span class="seg ' + cls + '" style="width:' + (n / tot * 100) + '%" title="' + label + ': ' + n + '"></span>';

    const attention = db.activeEmployees().map(u => ({ u: u, s: db.userStats(u) }))
      .filter(x => x.s.wajibTotal > 0)
      .sort((a, b) => (a.s.wajibSelesai / a.s.wajibTotal) - (b.s.wajibSelesai / b.s.wajibTotal)).slice(0, 5);

    const html =
      '<div class="page-head"><div><h1>Dashboard Admin HRD/L&amp;D</h1><p class="muted">Ringkasan kegiatan pembelajaran seluruh karyawan.</p></div></div>' +
      '<section class="stats-grid stats-6">' +
      T.statCard('users', 'Total Karyawan Terdaftar', g.employees, 'akun karyawan aktif') +
      T.statCard('book', 'Total Materi Pembelajaran', g.courses, 'di seluruh kategori') +
      T.statCard('play', 'Karyawan Aktif Belajar', g.aktif, 'memiliki materi berjalan') +
      T.statCard('checkCircle', 'Karyawan Menyelesaikan Materi', g.menyelesaikan, 'minimal 1 materi selesai') +
      T.statCard('quiz', 'Rata-rata Nilai Evaluasi', g.avgScore == null ? '-' : Math.round(g.avgScore), 'nilai terbaik per materi') +
      T.statCard('chart', 'Persentase Penyelesaian', g.completion + '%', '', T.progressBar(g.completion)) + '</section>' +

      '<div class="grid-2">' +
      '<section class="card"><div class="card-head"><h2>Progres per Level Posisi</h2></div>' + barRows(groupStats(u => u.jabatan)) + '</section>' +
      '<section class="card"><div class="card-head"><h2>Progres per Penempatan</h2></div>' + barRows(groupStats(u => u.lokasi)) + '</section></div>' +

      '<div class="grid-2">' +
      '<section class="card"><div class="card-head"><h2>Distribusi Status Materi</h2></div><div class="stack-bar" role="img" aria-label="Distribusi status materi">' +
      seg(selesai, 'seg-green', 'Selesai') + seg(progress, 'seg-orange', 'Sedang Dipelajari') + seg(belum, 'seg-gray', 'Belum Dimulai') + '</div>' +
      '<ul class="stack-legend"><li><i class="lg-dot seg-green"></i> Selesai <strong>' + selesai + '</strong></li><li><i class="lg-dot seg-orange"></i> Sedang Dipelajari <strong>' + progress + '</strong></li><li><i class="lg-dot seg-gray"></i> Belum Dimulai <strong>' + belum + '</strong></li></ul>' +
      '<div class="quick-links"><a class="btn btn-secondary btn-sm" href="#/admin/monitoring">' + icon('chart', 15) + ' Monitoring</a><a class="btn btn-secondary btn-sm" href="#/admin/reports">' + icon('download', 15) + ' Laporan</a></div></section>' +
      '<section class="card"><div class="card-head"><h2>Perlu Perhatian</h2><span class="muted-sm">Penyelesaian materi wajib terendah</span></div>' +
      (attention.length ? '<ul class="attn-list">' + attention.map(x => {
        const pc = Math.round(x.s.wajibSelesai / x.s.wajibTotal * 100);
        return '<li><div><strong>' + esc(x.u.name) + '</strong><span class="muted-sm">' + esc(x.u.jabatan) + ' - ' + esc(x.u.lokasi) + '</span></div><div class="attn-prog">' + T.progressBar(pc) + '<span>' + x.s.wajibSelesai + '/' + x.s.wajibTotal + '</span></div></li>';
      }).join('') + '</ul>' : '<p class="muted">Belum ada data.</p>') + '</section></div>' +

      '<section class="card"><div class="card-head"><h2>' + icon('megaphone', 20) + ' Pengumuman untuk Karyawan</h2></div>' +
      '<form id="annForm" class="ann-form" novalidate><input id="annTitle" type="text" placeholder="Judul pengumuman" maxlength="100" aria-label="Judul pengumuman" />' +
      '<input id="annBody" type="text" placeholder="Isi singkat pengumuman" maxlength="300" aria-label="Isi pengumuman" /><button class="btn btn-primary" type="submit">' + icon('plus', 16) + ' Tambah</button></form>' +
      '<ul class="ann-list ann-admin" id="annList"></ul></section>';

    return {
      title: 'Dashboard Admin', html: html,
      after: function (root) {
        const list = T.$('#annList', root);
        function renderAnn() {
          const a = db.announcements();
          list.innerHTML = a.length ? a.map(x => '<li><div><strong>' + esc(x.title) + '</strong><p>' + esc(x.body) + '</p><span class="muted-sm">' + T.fmtDate(x.at) + '</span></div><button type="button" class="icon-btn danger" data-del-ann="' + esc(x.id) + '" aria-label="Hapus pengumuman">' + icon('trash', 18) + '</button></li>').join('') : '<li class="muted">Belum ada pengumuman.</li>';
        }
        T.$('#annForm', root).addEventListener('submit', function (e) {
          e.preventDefault();
          const t = T.$('#annTitle', root).value.trim(), b = T.$('#annBody', root).value.trim();
          if (!t || !b) { T.toast('Judul dan isi pengumuman wajib diisi.', 'error'); return; }
          db.addAnnouncement(t, b); e.target.reset(); renderAnn(); T.toast('Pengumuman ditambahkan.', 'success');
        });
        T.on(root, 'click', '[data-del-ann]', function (e, el) {
          T.confirm('Hapus pengumuman ini?', { danger: true, okLabel: 'Hapus' }).then(function (ok) {
            if (ok) { db.deleteAnnouncement(el.getAttribute('data-del-ann')); renderAnn(); }
          });
        });
        renderAnn();
      }
    };
  }

  /* ======================================================================
     MANAJEMEN KARYAWAN
     ====================================================================== */
  const empState = { q: '', jab: '', div: '', lok: '', st: '' };

  function adminEmployees(ctx) {
    const me = ctx.user;
    const html =
      '<div class="page-head"><div><h1>Manajemen Karyawan</h1><p class="muted">Tambah, ubah, dan atur akun karyawan: posisi, level posisi, departemen, penempatan, dan tanggal bergabung.</p></div>' +
      '<button type="button" class="btn btn-primary" id="addEmp">' + icon('plus', 16) + ' Tambah Karyawan</button></div>' +
      '<div class="toolbar card"><div class="search-box">' + icon('search', 18) + '<input id="eQ" type="search" placeholder="Cari NIK atau nama..." aria-label="Cari karyawan" value="' + esc(empState.q) + '" /></div>' +
      '<select id="eJab" aria-label="Filter level posisi">' + opts(T.JABATAN_ALL, empState.jab, 'Semua Level Posisi') + '</select>' +
      '<select id="eDiv" aria-label="Filter departemen">' + opts(divisiList(), empState.div, 'Semua Departemen') + '</select>' +
      '<select id="eLok" aria-label="Filter penempatan">' + opts(lokasiList(), empState.lok, 'Semua Penempatan') + '</select>' +
      '<select id="eSt" aria-label="Filter status akun"><option value="">Semua Status</option><option value="aktif"' + (empState.st === 'aktif' ? ' selected' : '') + '>Aktif</option><option value="nonaktif"' + (empState.st === 'nonaktif' ? ' selected' : '') + '>Nonaktif</option></select></div>' +
      '<div class="card"><div class="table-wrap"><table class="data-table"><thead><tr><th>NIK</th><th>Nama</th><th>Posisi</th><th>Departemen</th><th>Penempatan</th><th>Bergabung / Lama Bekerja</th><th>Hak Akses</th><th>Status</th><th class="actions-col">Aksi</th></tr></thead><tbody id="eBody"></tbody></table></div><p class="result-count" id="eCount"></p></div>';

    return {
      title: 'Manajemen Karyawan', html: html,
      after: function (root) {
        const body = T.$('#eBody', root), count = T.$('#eCount', root);

        function render() {
          const q = empState.q.trim().toLowerCase();
          const all = db.users();
          const rows = all.filter(u =>
            (!q || (u.nik + ' ' + u.name).toLowerCase().indexOf(q) !== -1) &&
            (!empState.jab || u.jabatan === empState.jab) && (!empState.div || u.divisi === empState.div) && (!empState.lok || u.lokasi === empState.lok) &&
            (!empState.st || (empState.st === 'aktif') === !!u.active));
          body.innerHTML = rows.length ? rows.map(u =>
            '<tr class="' + (u.active ? '' : 'row-off') + '"><td data-label="NIK">' + esc(u.nik) + '</td><td data-label="Nama"><strong>' + esc(u.name) + '</strong></td><td data-label="Posisi">' + esc(u.posisi || u.jabatan) + '<span class="muted-sm block">' + esc(u.jabatan) + '</span></td>' +
            '<td data-label="Departemen">' + esc(u.divisi) + '</td><td data-label="Penempatan">' + esc(u.lokasi) + '</td>' +
            '<td data-label="Bergabung">' + esc(T.fmtDate(u.joinDate)) + '<span class="muted-sm block">' + esc(T.tenure(u.joinDate)) + '</span></td>' +
            '<td data-label="Hak Akses">' + T.badge(u.role === 'admin' ? 'Admin HRD/L&D' : 'Karyawan', u.role === 'admin' ? 'badge-orange' : 'badge-gray') + '</td>' +
            '<td data-label="Status">' + T.badge(u.active ? 'Aktif' : 'Nonaktif', u.active ? 'badge-green' : 'badge-red') + '</td>' +
            '<td class="actions-col"><div class="row-actions">' +
            '<button type="button" class="icon-btn" data-edit="' + esc(u.nik) + '" aria-label="Edit ' + esc(u.name) + '" title="Edit">' + icon('edit', 18) + '</button>' +
            '<button type="button" class="icon-btn" data-toggle="' + esc(u.nik) + '" aria-label="' + (u.active ? 'Nonaktifkan' : 'Aktifkan') + ' ' + esc(u.name) + '" title="' + (u.active ? 'Nonaktifkan' : 'Aktifkan') + '">' + icon(u.active ? 'lock' : 'checkCircle', 18) + '</button>' +
            '<button type="button" class="icon-btn danger" data-del="' + esc(u.nik) + '" aria-label="Hapus ' + esc(u.name) + '" title="Hapus">' + icon('trash', 18) + '</button></div></td></tr>').join('')
            : '<tr><td colspan="9" class="empty-cell">Tidak ada karyawan yang sesuai.</td></tr>';
          count.textContent = rows.length + ' dari ' + all.length + ' akun ditampilkan';
        }

        const otherActiveAdmin = nik => db.users().some(x => x.role === 'admin' && x.active && x.nik !== nik);

        function openForm(nik) {
          const e = nik ? db.userByNik(nik) : null;
          const v = e || { nik: '', name: '', role: 'karyawan', posisi: '', jabatan: T.JABATAN[0], divisi: divisiList()[0] || '', lokasi: lokasiList()[0] || '', level: T.LEVELS[0], joinDate: T.todayISO(), active: true };
          const self = e && e.nik === me.nik;
          const body =
            '<form id="empForm" novalidate class="form-grid">' +
            field('NIK <span class="req">*</span>', 'e-nik', '<input id="e-nik" type="text" value="' + esc(v.nik) + '" maxlength="30" autocomplete="off" />') +
            field('Nama Lengkap <span class="req">*</span>', 'e-name', '<input id="e-name" type="text" value="' + esc(v.name) + '" maxlength="80" />') +
            field('Password' + (e ? '' : ' <span class="req">*</span>'), 'e-pw', '<input id="e-pw" type="text" autocomplete="off" placeholder="' + (e ? 'Kosongkan jika tidak diubah' : 'Minimal 6 karakter') + '" />', 'Password hanya disimpan lokal pada prototype ini.') +
            field('Hak Akses', 'e-role', '<select id="e-role"' + (self ? ' disabled' : '') + '><option value="karyawan"' + (v.role === 'karyawan' ? ' selected' : '') + '>Karyawan</option><option value="admin"' + (v.role === 'admin' ? ' selected' : '') + '>Admin HRD/L&amp;D</option></select>') +
            field('Posisi <span class="req">*</span>', 'e-pos', '<input id="e-pos" type="text" value="' + esc(v.posisi || '') + '" maxlength="80" placeholder="Ketik posisi, mis. Staff Gudang" autocomplete="off" />', 'Diisi bebas oleh admin.') +
            field('Level Posisi', 'e-jab', '<select id="e-jab">' + opts(T.JABATAN_ALL, v.jabatan) + '</select>', 'Bersama departemen, menentukan materi yang diterima.') +
            field('Departemen / Divisi', 'e-div', '<select id="e-div">' + opts(uniq0(divisiList(), v.divisi), v.divisi) + '</select>', 'Daftar dikelola di menu Data Master.') +
            field('Penempatan', 'e-lok', '<select id="e-lok">' + opts(uniq0(lokasiList(), v.lokasi), v.lokasi) + '</select>', 'Daftar dikelola di menu Data Master.') +
            field('Level Pembelajaran', 'e-level', '<select id="e-level">' + opts(T.LEVELS, v.level) + '</select>') +
            field('Tanggal Bergabung <span class="req">*</span>', 'e-join', '<input id="e-join" type="date" value="' + esc(v.joinDate) + '" max="' + T.todayISO() + '" />', 'Lama bekerja: <strong id="e-tenure">' + esc(T.tenure(v.joinDate)) + '</strong>') +
            field('Status Akun', 'e-active', '<select id="e-active"' + (self ? ' disabled' : '') + '><option value="1"' + (v.active ? ' selected' : '') + '>Aktif</option><option value="0"' + (!v.active ? ' selected' : '') + '>Nonaktif</option></select>') +
            '<div id="e-err" class="form-error form-full" role="alert" hidden></div></form>';
          T.modal({
            title: e ? 'Edit Karyawan' : 'Tambah Karyawan', size: 'lg', body: body,
            actions: [
              { label: 'Batal', cls: 'btn-secondary' },
              {
                label: 'Simpan', cls: 'btn-primary', onClick: function (h) {
                  const g = id => T.$('#' + id, h.el);
                  const err = T.$('#e-err', h.el);
                  const data = {
                    nik: g('e-nik').value.trim(), name: g('e-name').value.trim(), posisi: g('e-pos').value.trim(), password: g('e-pw').value.trim(),
                    role: self ? v.role : g('e-role').value, jabatan: g('e-jab').value, level: g('e-level').value,
                    divisi: g('e-div').value, lokasi: g('e-lok').value, joinDate: g('e-join').value,
                    active: self ? true : g('e-active').value === '1'
                  };
                  const fail = m => { err.textContent = m; err.hidden = false; return false; };
                  if (!data.nik) return fail('NIK wajib diisi.');
                  if (!/^[A-Za-z0-9._-]+$/.test(data.nik)) return fail('NIK hanya boleh berisi huruf, angka, titik, garis bawah, atau strip.');
                  if (!data.name) return fail('Nama lengkap wajib diisi.');
                  if (!e && data.password.length < 6) return fail('Password awal minimal 6 karakter.');
                  if (e && data.password && data.password.length < 6) return fail('Password baru minimal 6 karakter.');
                  if (!data.posisi) return fail('Posisi wajib diisi.');
                  if (!data.divisi) return fail('Departemen wajib dipilih. Tambahkan dulu di menu Data Master jika belum ada.');
                  if (!data.lokasi) return fail('Penempatan wajib dipilih. Tambahkan dulu di menu Data Master jika belum ada.');
                  if (!data.joinDate) return fail('Tanggal bergabung wajib diisi.');
                  if (data.joinDate > T.todayISO()) return fail('Tanggal bergabung tidak boleh di masa depan.');
                  if (e && e.role === 'admin' && e.active && (data.role !== 'admin' || !data.active) && !otherActiveAdmin(e.nik)) return fail('Minimal harus ada satu admin aktif.');
                  const r = db.saveUser(data, e ? e.nik : null);
                  if (!r.ok) return fail(r.error);
                  T.toast(e ? 'Data karyawan diperbarui.' : 'Karyawan ditambahkan. Akun ini hanya bisa login di peramban (browser) yang sama selama masih versi prototype.', 'success');
                  T.refresh();
                }
              }
            ]
          });
        }

        T.$('#addEmp', root).addEventListener('click', () => openForm(null));
        // Lama bekerja diperbarui langsung saat tanggal bergabung diubah
        const modalRoot = document.getElementById('modal-root');
        const onJoinInput = function (ev) {
          if (!ev.target.matches || !ev.target.matches('#e-join')) return;
          const el = document.getElementById('e-tenure');
          if (el) el.textContent = T.tenure(ev.target.value);
        };
        modalRoot.addEventListener('input', onJoinInput);
        T.cleanups.push(function () { modalRoot.removeEventListener('input', onJoinInput); });
        T.on(root, 'click', '[data-edit]', (e, el) => openForm(el.getAttribute('data-edit')));
        T.on(root, 'click', '[data-toggle]', function (e, el) {
          const u = db.userByNik(el.getAttribute('data-toggle'));
          if (u.nik === me.nik) { T.toast('Anda tidak dapat menonaktifkan akun sendiri.', 'error'); return; }
          if (u.role === 'admin' && u.active && !otherActiveAdmin(u.nik)) { T.toast('Minimal harus ada satu admin aktif.', 'error'); return; }
          db.saveUser({ active: !u.active }, u.nik);
          T.toast('Akun ' + u.name + (u.active ? ' dinonaktifkan.' : ' diaktifkan.'), 'success');
          render();
        });
        T.on(root, 'click', '[data-del]', function (e, el) {
          const u = db.userByNik(el.getAttribute('data-del'));
          if (u.nik === me.nik) { T.toast('Anda tidak dapat menghapus akun sendiri.', 'error'); return; }
          if (u.role === 'admin' && u.active && !otherActiveAdmin(u.nik)) { T.toast('Minimal harus ada satu admin aktif.', 'error'); return; }
          T.confirm('Hapus akun ' + u.name + ' (NIK ' + u.nik + ')? Seluruh progres dan riwayat belajarnya ikut terhapus. Untuk menghentikan akses sementara, gunakan Nonaktifkan.', { title: 'Hapus Karyawan', danger: true, okLabel: 'Hapus' }).then(function (ok) {
            if (ok) { db.deleteUser(u.nik); T.toast('Akun dihapus.', 'success'); render(); }
          });
        });
        T.$('#eQ', root).addEventListener('input', e => { empState.q = e.target.value; render(); });
        T.$('#eJab', root).addEventListener('change', e => { empState.jab = e.target.value; render(); });
        T.$('#eDiv', root).addEventListener('change', e => { empState.div = e.target.value; render(); });
        T.$('#eLok', root).addEventListener('change', e => { empState.lok = e.target.value; render(); });
        T.$('#eSt', root).addEventListener('change', e => { empState.st = e.target.value; render(); });
        render();
      }
    };
  }

  /* ======================================================================
     MANAJEMEN MATERI
     ====================================================================== */
  const courseState = { q: '', cat: '' };

  function adminCourses() {
    const html =
      '<div class="page-head"><div><h1>Manajemen Materi</h1><p class="muted">Kelola materi, kategori, urutan, serta target level posisi dan departemen.</p></div>' +
      '<button type="button" class="btn btn-primary" id="addCourse">' + icon('plus', 16) + ' Tambah Materi</button></div>' +
      '<div class="toolbar card"><div class="search-box">' + icon('search', 18) + '<input id="cQ" type="search" placeholder="Cari materi..." aria-label="Cari materi" value="' + esc(courseState.q) + '" /></div>' +
      '<select id="cCat" aria-label="Filter kategori"><option value="">Semua Kategori</option>' + T.CATEGORIES.map(c => '<option value="' + c.id + '"' + (courseState.cat === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') + '</select></div>' +
      '<div id="cList"></div>';

    return {
      title: 'Manajemen Materi', html: html,
      after: function (root) {
        const list = T.$('#cList', root);

        function render() {
          const q = courseState.q.trim().toLowerCase();
          const all = db.courses();
          const out = T.CATEGORIES.map(function (cat) {
            if (courseState.cat && courseState.cat !== cat.id) return '';
            const inCat = all.filter(c => c.cat === cat.id);
            const rows = inCat.filter(c => !q || (c.title + ' ' + c.desc).toLowerCase().indexOf(q) !== -1);
            if (!rows.length && (q || courseState.cat)) return '';
            return '<section class="card cat-card"><div class="cat-head"><span class="cat-ic">' + icon(cat.icon, 20) + '</span><h2>' + esc(cat.name) + '</h2><span class="count-pill">' + inCat.length + '</span></div>' +
              '<div class="table-wrap"><table class="data-table"><thead><tr><th>Urutan</th><th>Judul Materi</th><th>Level Posisi</th><th>Departemen</th><th>Wajib untuk</th><th class="num">Durasi</th><th class="num">Submateri</th><th class="num">Soal</th><th class="actions-col">Aksi</th></tr></thead><tbody>' +
              (rows.length ? rows.map(function (c) {
                const pos = inCat.findIndex(x => x.id === c.id);
                return '<tr><td data-label="Urutan"><div class="row-actions"><button type="button" class="icon-btn" data-up="' + c.id + '" aria-label="Naikkan urutan ' + esc(c.title) + '"' + (pos === 0 ? ' disabled' : '') + '>' + icon('arrowUp', 16) + '</button>' +
                  '<button type="button" class="icon-btn" data-down="' + c.id + '" aria-label="Turunkan urutan ' + esc(c.title) + '"' + (pos === inCat.length - 1 ? ' disabled' : '') + '>' + icon('arrowDown', 16) + '</button></div></td>' +
                  '<td data-label="Judul"><strong>' + esc(c.title) + '</strong>' + (c.draft ? ' ' + T.badge('Draf', 'badge-amber') : '') + (c.video && T.videoKind(c.video) ? ' ' + T.badge('Video', 'badge-orange-soft') : '') + '</td>' +
                  '<td data-label="Level Posisi"><div class="tag-list">' + (c.roles || []).map(r => '<span class="tag">' + esc(r) + '</span>').join('') + '</div></td>' +
                  '<td data-label="Departemen"><div class="tag-list">' + ((c.depts || []).length ? c.depts.map(r => '<span class="tag">' + esc(r) + '</span>').join('') : '<span class="muted-sm">Semua departemen</span>') + '</div></td>' +
                  '<td data-label="Wajib untuk"><div class="tag-list">' + ((c.wajib || []).length ? c.wajib.map(r => '<span class="tag tag-req">' + esc(r) + '</span>').join('') : '<span class="muted-sm">-</span>') + '</div></td>' +
                  '<td data-label="Durasi" class="num">' + c.dur + ' mnt</td><td data-label="Submateri" class="num">' + c.sections.length + '</td><td data-label="Soal" class="num">' + db.quiz(c.id).questions.length + '</td>' +
                  '<td class="actions-col"><div class="row-actions"><a class="icon-btn" href="#/course/' + c.id + '" title="Pratinjau" aria-label="Pratinjau ' + esc(c.title) + '">' + icon('eye', 18) + '</a>' +
                  '<button type="button" class="icon-btn" data-edit="' + c.id + '" title="Edit" aria-label="Edit ' + esc(c.title) + '">' + icon('edit', 18) + '</button>' +
                  '<button type="button" class="icon-btn danger" data-del="' + c.id + '" title="Hapus" aria-label="Hapus ' + esc(c.title) + '">' + icon('trash', 18) + '</button></div></td></tr>';
              }).join('') : '<tr><td colspan="8" class="empty-cell">Belum ada materi pada kategori ini.</td></tr>') + '</tbody></table></div></section>';
          }).join('');
          list.innerHTML = out || '<div class="empty card"><h2>Materi tidak ditemukan</h2></div>';
        }

        function openForm(id) {
          const c = id ? db.course(id) : null;
          const v = c || { title: '', cat: courseState.cat || T.CATEGORIES[0].id, desc: '', dur: 20, roles: T.JABATAN.slice(), depts: [], wajib: [], video: '', draft: false, sections: [{ title: '', body: '' }] };
          const secs = v.sections.map(s => ({ title: s.title, body: s.body }));
          const checks = (name, selected) => T.JABATAN.map(j => '<label class="check"><input type="checkbox" data-' + name + ' value="' + esc(j) + '"' + (selected.indexOf(j) !== -1 ? ' checked' : '') + ' /> ' + esc(j) + '</label>').join('');
          const deptChecks = selected => divisiList().concat((selected || []).filter(d => divisiList().indexOf(d) === -1)).map(d => '<label class="check"><input type="checkbox" data-dept value="' + esc(d) + '"' + (selected.indexOf(d) !== -1 ? ' checked' : '') + ' /> ' + esc(d) + '</label>').join('');
          const body =
            '<form id="courseForm" novalidate class="form-grid">' +
            field('Judul Materi <span class="req">*</span>', 'c-title', '<input id="c-title" type="text" maxlength="120" value="' + esc(v.title) + '" />') +
            field('Kategori', 'c-cat', '<select id="c-cat">' + T.CATEGORIES.map(k => '<option value="' + k.id + '"' + (v.cat === k.id ? ' selected' : '') + '>' + esc(k.name) + '</option>').join('') + '</select>') +
            '<div class="field form-full"><label for="c-desc">Deskripsi Singkat <span class="req">*</span></label><textarea id="c-desc" rows="2" maxlength="240">' + esc(v.desc) + '</textarea></div>' +
            field('Estimasi Durasi (menit)', 'c-dur', '<input id="c-dur" type="number" min="1" max="600" value="' + esc(v.dur) + '" />') +
            field('Video Pembelajaran (opsional)', 'c-video', '<input id="c-video" type="text" placeholder="https://www.youtube.com/watch?v=... atau videos/nama-file.mp4" value="' + esc(v.video || '') + '" autocomplete="off" />', 'Jika diisi, video wajib ditonton sampai selesai (tidak bisa dipercepat atau dilompati) sebelum kuis terbuka. Mendukung YouTube dan berkas .mp4 / .webm / .ogg (URL atau path di folder videos/). Mengganti video mengharuskan karyawan menonton ulang.') +
            '<div class="field"><span class="label">Target Level Posisi</span><div class="check-row">' + checks('role', v.roles || []) + '</div></div>' +
            '<div class="field"><span class="label">Target Departemen</span><div class="check-row">' + deptChecks(v.depts || []) + '</div><small>Kosongkan semua centang = materi untuk seluruh departemen.</small></div>' +
            '<div class="field"><span class="label">Materi Wajib untuk</span><div class="check-row">' + checks('wajib', v.wajib || []) + '</div><small>Hanya berlaku untuk level posisi yang menjadi target.</small></div>' +
            '<div class="field form-full"><label class="check"><input type="checkbox" id="c-draft"' + (v.draft ? ' checked' : '') + ' /> Tandai sebagai materi draf (menampilkan catatan bahwa isi belum final)</label></div>' +
            '<div class="form-full"><div class="sec-head"><h3>Submateri</h3><button type="button" class="btn btn-secondary btn-sm" id="addSec">' + icon('plus', 15) + ' Tambah Submateri</button></div>' +
            '<p class="muted-sm">Format isi: <code>## Judul</code>, <code>- poin</code>, <code>1. langkah</code>, <code>| kolom | kolom |</code> (tabel), <code>&gt; catatan</code>, <code>!flow A &gt; B &gt; C</code>, <code>!img images/foto.jpg | keterangan</code> (gambar), dan <code>**tebal**</code>.</p>' +
            '<div id="secList"></div></div><div id="c-err" class="form-error form-full" role="alert" hidden></div></form>';

          const h = T.modal({
            title: c ? 'Edit Materi' : 'Tambah Materi', size: 'xl', body: body,
            actions: [
              { label: 'Batal', cls: 'btn-secondary' },
              {
                label: 'Simpan', cls: 'btn-primary', onClick: function (hh) {
                  const g = i => T.$('#' + i, hh.el);
                  const err = T.$('#c-err', hh.el);
                  const fail = m => { err.textContent = m; err.hidden = false; return false; };
                  const roles = T.$$('[data-role]:checked', hh.el).map(x => x.value);
                  const wajib = T.$$('[data-wajib]:checked', hh.el).map(x => x.value).filter(x => roles.indexOf(x) !== -1);
                  const video = g('c-video').value.trim();
                  const dur = parseInt(g('c-dur').value, 10);
                  if (!g('c-title').value.trim()) return fail('Judul materi wajib diisi.');
                  if (!g('c-desc').value.trim()) return fail('Deskripsi singkat wajib diisi.');
                  if (!dur || dur < 1) return fail('Estimasi durasi minimal 1 menit.');
                  if (!roles.length) return fail('Pilih minimal satu level posisi target.');
                  if (video && !T.videoKind(video)) return fail('Video harus berupa tautan YouTube atau berkas .mp4 / .webm / .ogg (URL lengkap atau path seperti videos/nama.mp4).');
                  if (!secs.length) return fail('Tambahkan minimal satu submateri.');
                  for (let i = 0; i < secs.length; i++) {
                    if (!secs[i].title.trim() || !secs[i].body.trim()) return fail('Submateri ' + (i + 1) + ' belum lengkap (judul dan isi wajib diisi).');
                  }
                  db.saveCourse({
                    id: c ? c.id : undefined, title: g('c-title').value.trim(), cat: g('c-cat').value, desc: g('c-desc').value.trim(),
                    dur: dur, roles: roles, depts: T.$$('[data-dept]:checked', hh.el).map(x => x.value), wajib: wajib, video: video, draft: g('c-draft').checked,
                    sections: secs.map(s => ({ title: s.title.trim(), body: s.body.trim() }))
                  });
                  T.toast(c ? 'Materi diperbarui.' : 'Materi ditambahkan.', 'success');
                  render();
                }
              }
            ]
          });

          const secBox = T.$('#secList', h.el);
          function renderSecs() {
            secBox.innerHTML = secs.map((s, i) =>
              '<div class="sec-item" data-i="' + i + '"><div class="sec-item-head"><strong>Submateri ' + (i + 1) + '</strong><div class="row-actions">' +
              '<button type="button" class="icon-btn" data-sec-up aria-label="Naikkan submateri"' + (i === 0 ? ' disabled' : '') + '>' + icon('arrowUp', 16) + '</button>' +
              '<button type="button" class="icon-btn" data-sec-down aria-label="Turunkan submateri"' + (i === secs.length - 1 ? ' disabled' : '') + '>' + icon('arrowDown', 16) + '</button>' +
              '<button type="button" class="icon-btn danger" data-sec-del aria-label="Hapus submateri"' + (secs.length === 1 ? ' disabled' : '') + '>' + icon('trash', 16) + '</button></div></div>' +
              '<input type="text" data-sec-title placeholder="Judul submateri" aria-label="Judul submateri ' + (i + 1) + '" value="' + esc(s.title) + '" />' +
              '<textarea data-sec-body rows="7" placeholder="Isi submateri" aria-label="Isi submateri ' + (i + 1) + '">' + esc(s.body) + '</textarea></div>').join('');
          }
          const idxOf = el => Number(el.closest('.sec-item').getAttribute('data-i'));
          secBox.addEventListener('input', function (e) {
            const i = idxOf(e.target);
            if (e.target.matches('[data-sec-title]')) secs[i].title = e.target.value;
            else if (e.target.matches('[data-sec-body]')) secs[i].body = e.target.value;
          });
          T.on(secBox, 'click', '[data-sec-del]', (e, el) => { secs.splice(idxOf(el), 1); renderSecs(); });
          T.on(secBox, 'click', '[data-sec-up]', (e, el) => { const i = idxOf(el); if (i > 0) { secs.splice(i - 1, 0, secs.splice(i, 1)[0]); renderSecs(); } });
          T.on(secBox, 'click', '[data-sec-down]', (e, el) => { const i = idxOf(el); if (i < secs.length - 1) { secs.splice(i + 1, 0, secs.splice(i, 1)[0]); renderSecs(); } });
          T.$('#addSec', h.el).addEventListener('click', function () { secs.push({ title: '', body: '' }); renderSecs(); const t = secBox.querySelectorAll('[data-sec-title]'); t[t.length - 1].focus(); });
          renderSecs();
        }

        T.$('#addCourse', root).addEventListener('click', () => openForm(null));
        T.$('#cQ', root).addEventListener('input', e => { courseState.q = e.target.value; render(); });
        T.$('#cCat', root).addEventListener('change', e => { courseState.cat = e.target.value; render(); });
        T.on(root, 'click', '[data-edit]', (e, el) => openForm(el.getAttribute('data-edit')));
        T.on(root, 'click', '[data-up]', (e, el) => { db.moveCourse(el.getAttribute('data-up'), -1); render(); });
        T.on(root, 'click', '[data-down]', (e, el) => { db.moveCourse(el.getAttribute('data-down'), 1); render(); });
        T.on(root, 'click', '[data-del]', function (e, el) {
          const c = db.course(el.getAttribute('data-del'));
          T.confirm('Hapus materi "' + c.title + '"? Soal kuis dan progres karyawan pada materi ini ikut terhapus.', { title: 'Hapus Materi', danger: true, okLabel: 'Hapus' }).then(function (ok) {
            if (ok) { db.deleteCourse(c.id); T.toast('Materi dihapus.', 'success'); render(); }
          });
        });
        render();
      }
    };
  }

  /* ======================================================================
     MANAJEMEN KUIS
     ====================================================================== */
  let quizSel = '';
  const LET = ['A', 'B', 'C', 'D'];

  function adminQuizzes() {
    const courses = db.courses();
    if (!quizSel || !db.course(quizSel)) quizSel = courses.length ? courses[0].id : '';
    const st = db.settings();
    const html =
      '<div class="page-head"><div><h1>Manajemen Kuis</h1><p class="muted">Kelola soal pilihan ganda, kunci jawaban, nilai minimum kelulusan, dan kesempatan mengulang.</p></div></div>' +
      '<section class="card"><div class="card-head"><h2>Pengaturan Umum</h2></div><div class="form-grid">' +
      field('Nilai Minimum Kelulusan (default)', 'g-pass', '<input id="g-pass" type="number" min="0" max="100" value="' + st.passScore + '" />', 'Nilai 0 sampai 100. Dapat ditimpa per materi.') +
      field('Kesempatan Mengerjakan Kuis (default)', 'g-att', '<input id="g-att" type="number" min="0" max="99" value="' + (st.defaultAttempts == null ? 3 : st.defaultAttempts) + '" />', 'Isi 0 untuk tidak terbatas.') +
      '</div><button type="button" class="btn btn-primary" id="saveGlobal">Simpan Pengaturan</button></section>' +
      '<section class="card"><div class="card-head"><h2>Soal per Materi</h2></div>' +
      '<div class="field"><label for="qCourse">Pilih Materi</label><select id="qCourse">' + courses.map(c => '<option value="' + c.id + '"' + (c.id === quizSel ? ' selected' : '') + '>' + esc(T.catOf(c.cat).name + ' - ' + c.title) + ' (' + db.quiz(c.id).questions.length + ' soal)</option>').join('') + '</select></div>' +
      '<div id="qPanel"></div></section>';

    return {
      title: 'Manajemen Kuis', html: html,
      after: function (root) {
        const panel = T.$('#qPanel', root);

        function renderPanel() {
          const c = db.course(quizSel);
          if (!c) { panel.innerHTML = '<p class="muted">Belum ada materi.</p>'; return; }
          const quiz = db.quiz(c.id);
          panel.innerHTML =
            '<div class="form-grid">' +
            field('Nilai Minimum Lulus (materi ini)', 'q-pass', '<input id="q-pass" type="number" min="0" max="100" placeholder="Default: ' + st.passScore + '" value="' + (typeof quiz.passScore === 'number' ? quiz.passScore : '') + '" />', 'Kosongkan untuk memakai nilai default.') +
            field('Kesempatan Mengulang (materi ini)', 'q-att', '<input id="q-att" type="number" min="0" max="99" placeholder="Default: ' + (st.defaultAttempts == null ? 3 : st.defaultAttempts) + '" value="' + (typeof quiz.maxAttempts === 'number' ? quiz.maxAttempts : '') + '" />', 'Isi 0 untuk tidak terbatas. Kosongkan untuk default.') +
            '</div><div class="btn-row"><button type="button" class="btn btn-secondary" id="saveQuizSet">Simpan Pengaturan Materi</button><button type="button" class="btn btn-primary" id="addQ">' + icon('plus', 16) + ' Tambah Soal</button></div>' +
            (quiz.questions.length ? '' : '<div class="callout warn">' + icon('alert', 18) + '<div>Materi ini belum memiliki soal. Karyawan dianggap selesai setelah menandai materi selesai (tanpa kuis).</div></div>') +
            '<ol class="q-list">' + quiz.questions.map(function (q, i) {
              return '<li class="q-item"><div class="q-item-head"><p class="q-item-text">' + esc(q.q) + '</p><div class="row-actions"><button type="button" class="icon-btn" data-qedit="' + i + '" aria-label="Edit soal ' + (i + 1) + '">' + icon('edit', 18) + '</button>' +
                '<button type="button" class="icon-btn danger" data-qdel="' + i + '" aria-label="Hapus soal ' + (i + 1) + '">' + icon('trash', 18) + '</button></div></div>' +
                '<ul class="q-opts">' + q.options.map((o, k) => '<li class="' + (k === q.answer ? 'correct' : '') + '"><span class="opt-key">' + LET[k] + '</span>' + esc(o) + (k === q.answer ? ' <span class="badge badge-green">Jawaban benar</span>' : '') + '</li>').join('') + '</ul></li>';
            }).join('') + '</ol>';
        }

        function openQ(i) {
          const c = db.course(quizSel), quiz = db.quiz(c.id);
          const q = i != null ? quiz.questions[i] : { q: '', options: ['', '', '', ''], answer: 0 };
          const body = '<form id="qForm" novalidate>' +
            '<div class="field"><label for="qq">Pertanyaan <span class="req">*</span></label><textarea id="qq" rows="3" maxlength="400">' + esc(q.q) + '</textarea></div>' +
            q.options.map((o, k) => '<div class="field opt-field"><label for="qo' + k + '">Pilihan ' + LET[k] + ' <span class="req">*</span></label><div class="opt-line"><input id="qo' + k + '" type="text" maxlength="200" value="' + esc(o) + '" />' +
              '<label class="radio" title="Jadikan jawaban benar"><input type="radio" name="qa" value="' + k + '"' + (q.answer === k ? ' checked' : '') + ' /> Benar</label></div></div>').join('') +
            '<div id="q-err" class="form-error" role="alert" hidden></div></form>';
          T.modal({
            title: i != null ? 'Edit Soal' : 'Tambah Soal', size: 'lg', body: body,
            actions: [
              { label: 'Batal', cls: 'btn-secondary' },
              {
                label: 'Simpan', cls: 'btn-primary', onClick: function (h) {
                  const err = T.$('#q-err', h.el);
                  const fail = m => { err.textContent = m; err.hidden = false; return false; };
                  const text = T.$('#qq', h.el).value.trim();
                  const options = [0, 1, 2, 3].map(k => T.$('#qo' + k, h.el).value.trim());
                  const ans = T.$('input[name=qa]:checked', h.el);
                  if (!text) return fail('Pertanyaan wajib diisi.');
                  if (options.some(o => !o)) return fail('Keempat pilihan jawaban wajib diisi.');
                  if (new Set(options.map(o => o.toLowerCase())).size < 4) return fail('Pilihan jawaban tidak boleh sama.');
                  if (!ans) return fail('Tentukan jawaban yang benar.');
                  const entry = { id: i != null ? q.id : c.id + '-q' + Date.now().toString(36), q: text, options: options, answer: Number(ans.value) };
                  const next = Object.assign({}, quiz, { questions: quiz.questions.slice() });
                  if (i != null) next.questions[i] = entry; else next.questions.push(entry);
                  db.saveQuiz(c.id, next);
                  T.toast('Soal disimpan.', 'success');
                  refreshSelect(); renderPanel();
                }
              }
            ]
          });
        }

        function refreshSelect() {
          const sel = T.$('#qCourse', root);
          Array.from(sel.options).forEach(function (o) {
            const c = db.course(o.value);
            o.textContent = T.catOf(c.cat).name + ' - ' + c.title + ' (' + db.quiz(c.id).questions.length + ' soal)';
          });
        }

        const numOrNull = v => (String(v).trim() === '' ? null : Math.max(0, parseInt(v, 10)));

        T.$('#qCourse', root).addEventListener('change', e => { quizSel = e.target.value; renderPanel(); });
        T.$('#saveGlobal', root).addEventListener('click', function () {
          const ps = parseInt(T.$('#g-pass', root).value, 10), at = parseInt(T.$('#g-att', root).value, 10);
          if (isNaN(ps) || ps < 0 || ps > 100) { T.toast('Nilai minimum harus antara 0 dan 100.', 'error'); return; }
          if (isNaN(at) || at < 0) { T.toast('Jumlah kesempatan tidak valid.', 'error'); return; }
          db.saveSettings({ passScore: ps, defaultAttempts: at });
          T.toast('Pengaturan umum disimpan.', 'success');
          location.hash = '#/admin/quizzes';
          T.refresh();
        });
        T.on(root, 'click', '#saveQuizSet', function () {
          const c = db.course(quizSel), quiz = db.quiz(c.id);
          const ps = numOrNull(T.$('#q-pass', root).value), at = numOrNull(T.$('#q-att', root).value);
          if (ps != null && (isNaN(ps) || ps > 100)) { T.toast('Nilai minimum harus antara 0 dan 100.', 'error'); return; }
          if (at != null && isNaN(at)) { T.toast('Jumlah kesempatan tidak valid.', 'error'); return; }
          db.saveQuiz(c.id, Object.assign({}, quiz, { passScore: ps, maxAttempts: at }));
          T.toast('Pengaturan kuis materi disimpan.', 'success');
        });
        T.on(root, 'click', '#addQ', () => openQ(null));
        T.on(root, 'click', '[data-qedit]', (e, el) => openQ(Number(el.getAttribute('data-qedit'))));
        T.on(root, 'click', '[data-qdel]', function (e, el) {
          const i = Number(el.getAttribute('data-qdel')), c = db.course(quizSel), quiz = db.quiz(c.id);
          T.confirm('Hapus soal nomor ' + (i + 1) + '?', { title: 'Hapus Soal', danger: true, okLabel: 'Hapus' }).then(function (ok) {
            if (!ok) return;
            const next = Object.assign({}, quiz, { questions: quiz.questions.filter((_, k) => k !== i) });
            db.saveQuiz(c.id, next); T.toast('Soal dihapus.', 'success'); refreshSelect(); renderPanel();
          });
        });
        renderPanel();
      }
    };
  }

  /* ======================================================================
     MONITORING PEMBELAJARAN
     ====================================================================== */
  const monState = { q: '', jab: '', div: '', lok: '', group: 'jabatan' };

  function adminMonitoring() {
    const html =
      '<div class="page-head"><div><h1>Monitoring Pembelajaran</h1><p class="muted">Pantau progres, hasil evaluasi, dan status kelulusan setiap karyawan.</p></div></div>' +
      '<section class="card"><div class="card-head"><h2>Perkembangan Berdasarkan</h2><div class="seg-toggle" role="tablist"><button type="button" role="tab" data-group="jabatan">Level Posisi</button><button type="button" role="tab" data-group="divisi">Departemen</button><button type="button" role="tab" data-group="lokasi">Penempatan</button></div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Kelompok</th><th class="num">Karyawan</th><th>Rata-rata Progres</th><th class="num">Penyelesaian</th><th class="num">Rata-rata Nilai</th></tr></thead><tbody id="mGroup"></tbody></table></div></section>' +
      '<div class="toolbar card"><div class="search-box">' + icon('search', 18) + '<input id="mQ" type="search" placeholder="Cari NIK atau nama..." aria-label="Cari karyawan" value="' + esc(monState.q) + '" /></div>' +
      '<select id="mJab" aria-label="Filter level posisi">' + opts(T.JABATAN, monState.jab, 'Semua Level Posisi') + '</select>' +
      '<select id="mDiv" aria-label="Filter departemen">' + opts(divisiList(), monState.div, 'Semua Departemen') + '</select>' +
      '<select id="mLok" aria-label="Filter penempatan">' + opts(lokasiList(), monState.lok, 'Semua Penempatan') + '</select></div>' +
      '<div class="card"><div class="table-wrap"><table class="data-table"><thead><tr><th>NIK</th><th>Nama</th><th>Posisi</th><th>Departemen</th><th>Penempatan</th><th>Progres</th><th class="num">Selesai</th><th class="num">Rata-rata Nilai</th><th>Aktivitas Terakhir</th><th class="actions-col">Aksi</th></tr></thead><tbody id="mBody"></tbody></table></div><p class="result-count" id="mCount"></p></div>';

    return {
      title: 'Monitoring Pembelajaran', html: html,
      after: function (root) {
        const body = T.$('#mBody', root), grp = T.$('#mGroup', root), count = T.$('#mCount', root);

        function renderGroup() {
          T.$$('[data-group]', root).forEach(b => b.classList.toggle('active', b.getAttribute('data-group') === monState.group));
          const rows = groupStats(monState.group === 'jabatan' ? u => u.jabatan : monState.group === 'divisi' ? u => u.divisi : u => u.lokasi);
          grp.innerHTML = rows.length ? rows.map(r => '<tr><td data-label="Kelompok"><strong>' + esc(r.name) + '</strong></td><td data-label="Karyawan" class="num">' + r.count + '</td><td data-label="Rata-rata Progres"><div class="course-prog">' + T.progressBar(r.pct) + '<span>' + r.pct + '%</span></div></td><td data-label="Penyelesaian" class="num">' + r.doneRate + '%</td><td data-label="Rata-rata Nilai" class="num">' + (r.avgScore == null ? '-' : Math.round(r.avgScore)) + '</td></tr>').join('') : '<tr><td colspan="5" class="empty-cell">Belum ada data.</td></tr>';
        }

        function renderRows() {
          const q = monState.q.trim().toLowerCase();
          const emps = db.employees().filter(u =>
            (!q || (u.nik + ' ' + u.name).toLowerCase().indexOf(q) !== -1) && (!monState.jab || u.jabatan === monState.jab) && (!monState.div || u.divisi === monState.div) && (!monState.lok || u.lokasi === monState.lok));
          body.innerHTML = emps.length ? emps.map(function (u) {
            const s = db.userStats(u), last = db.lastActivityOf(u.nik);
            return '<tr class="' + (u.active ? '' : 'row-off') + '"><td data-label="NIK">' + esc(u.nik) + '</td><td data-label="Nama"><strong>' + esc(u.name) + '</strong>' + (u.active ? '' : ' ' + T.badge('Nonaktif', 'badge-red')) + '</td><td data-label="Posisi">' + esc(u.posisi || u.jabatan) + '<span class="muted-sm block">' + esc(u.jabatan) + '</span></td><td data-label="Departemen">' + esc(u.divisi) + '</td><td data-label="Penempatan">' + esc(u.lokasi) + '</td>' +
              '<td data-label="Progres"><div class="course-prog">' + T.progressBar(s.pct) + '<span>' + s.pct + '%</span></div></td><td data-label="Selesai" class="num">' + s.selesai + '/' + s.total + '</td><td data-label="Rata-rata Nilai" class="num">' + (s.avgScore == null ? '-' : Math.round(s.avgScore)) + '</td><td data-label="Aktivitas Terakhir">' + (last ? T.relTime(last) : '-') + '</td>' +
              '<td class="actions-col"><button type="button" class="btn btn-secondary btn-sm" data-detail="' + esc(u.nik) + '">Detail</button></td></tr>';
          }).join('') : '<tr><td colspan="10" class="empty-cell">Tidak ada karyawan yang sesuai.</td></tr>';
          count.textContent = emps.length + ' karyawan ditampilkan';
        }

        function detailHTML(u) {
          const s = db.userStats(u);
          const rows = db.assigned(u).map(function (c) {
            const p = db.prog(u.nik, c.id), stt = db.statusOf(u.nik, c.id);
            const kel = p && p.passed ? T.badge('Lulus', 'badge-green') : (p && p.attempts > 0 ? T.badge('Belum Lulus', 'badge-red') : T.badge('-', 'badge-gray'));
            const canReset = p && !p.passed && p.attempts > 0;
            const vReq = db.videoRequired(c.id), vDone = vReq && db.videoDone(u.nik, c.id);
            const vcell = !vReq ? '<span class="muted-sm">-</span>' : (vDone ? T.badge('Selesai', 'badge-green') : T.badge(Math.round(db.videoFrac(u.nik, c.id) * 100) + '%', 'badge-orange'));
            return '<tr><td data-label="Materi">' + esc(c.title) + (db.isRequired(u, c) ? ' <span class="chip chip-req-inline">Wajib</span>' : '') + '</td><td data-label="Kategori">' + esc(T.catOf(c.cat).name) + '</td><td data-label="Status">' + T.statusBadge(stt) + '</td>' +
              '<td data-label="Progres" class="num">' + db.pctOf(u.nik, c.id) + '%</td><td data-label="Video">' + vcell + '</td><td data-label="Percobaan" class="num">' + (p ? p.attempts : 0) + '</td><td data-label="Nilai Terbaik" class="num">' + (p ? T.fmtScore(p.bestScore) : '-') + '</td><td data-label="Kelulusan">' + kel + '</td>' +
              '<td>' + (vReq && !vDone ? '<button type="button" class="btn btn-ghost btn-sm" data-vdone="' + c.id + '" title="Gunakan hanya bila ada kendala teknis">' + icon('play', 14) + ' Tandai video selesai</button>' : '') + (canReset ? '<button type="button" class="btn btn-ghost btn-sm" data-reset="' + c.id + '" title="Beri kesempatan kuis baru">' + icon('refresh', 14) + ' Reset kesempatan</button>' : '') + '</td></tr>';
          }).join('');
          return '<div class="detail-head"><div class="avatar avatar-lg">' + esc(T.initials(u.name)) + '</div><div><h3>' + esc(u.name) + '</h3><p class="muted">NIK ' + esc(u.nik) + ' - ' + esc(u.jabatan) + ' - ' + esc(u.lokasi) + ' - ' + esc(u.divisi) + '</p><p class="muted-sm">Posisi ' + esc(u.posisi || u.jabatan) + ' - bergabung ' + esc(T.fmtDate(u.joinDate)) + ' (' + esc(T.tenure(u.joinDate)) + ')</p></div></div>' +
            '<div class="mini-stats"><div><span>Total Materi</span><strong>' + s.total + '</strong></div><div><span>Selesai</span><strong>' + s.selesai + '</strong></div><div><span>Belum Selesai</span><strong>' + s.belumSelesai + '</strong></div><div><span>Rata-rata Nilai</span><strong>' + (s.avgScore == null ? '-' : Math.round(s.avgScore)) + '</strong></div><div><span>Progres</span><strong>' + s.pct + '%</strong></div></div>' +
            '<div class="table-wrap"><table class="data-table"><thead><tr><th>Materi</th><th>Kategori</th><th>Status</th><th class="num">Progres</th><th>Video</th><th class="num">Percobaan</th><th class="num">Nilai Terbaik</th><th>Kelulusan</th><th></th></tr></thead><tbody>' + (rows || '<tr><td colspan="8" class="empty-cell">Belum ada materi untuk jabatan ini.</td></tr>') + '</tbody></table></div>';
        }

        T.on(root, 'click', '[data-detail]', function (e, el) {
          const nik = el.getAttribute('data-detail');
          const h = T.modal({ title: 'Detail Pembelajaran Karyawan', size: 'xl', body: detailHTML(db.userByNik(nik)), actions: [{ label: 'Tutup', cls: 'btn-secondary' }], onClose: renderRows });
          T.on(h.el, 'click', '[data-vdone]', function (ev, btn) {
            T.confirm('Tandai video selesai untuk karyawan ini? Gunakan hanya bila ada kendala teknis pada video.', { title: 'Tandai Video Selesai', okLabel: 'Tandai Selesai' }).then(function (ok) {
              if (!ok) return;
              db.saveVideo(nik, btn.getAttribute('data-vdone'), { done: true });
              T.toast('Video ditandai selesai.', 'success');
              T.$('.modal-body', h.el).innerHTML = detailHTML(db.userByNik(nik));
            });
          });
          T.on(h.el, 'click', '[data-reset]', function (ev, btn) {
            db.resetAttempts(nik, btn.getAttribute('data-reset'));
            T.toast('Kesempatan kuis direset.', 'success');
            T.$('.modal-body', h.el).innerHTML = detailHTML(db.userByNik(nik));
          });
        });
        T.on(root, 'click', '[data-group]', function (e, el) { monState.group = el.getAttribute('data-group'); renderGroup(); });
        T.$('#mQ', root).addEventListener('input', e => { monState.q = e.target.value; renderRows(); });
        T.$('#mJab', root).addEventListener('change', e => { monState.jab = e.target.value; renderRows(); });
        T.$('#mDiv', root).addEventListener('change', e => { monState.div = e.target.value; renderRows(); });
        T.$('#mLok', root).addEventListener('change', e => { monState.lok = e.target.value; renderRows(); });
        renderGroup(); renderRows();
      }
    };
  }

  /* ======================================================================
     LAPORAN PEMBELAJARAN
     ====================================================================== */
  const repState = { type: 'progres', from: '', to: '', jab: '', div: '', lok: '', onlyWajib: true };
  const REPORTS = {
    progres: { label: 'Rekap Progres Pembelajaran', slug: 'rekap-progres' },
    kuis: { label: 'Rekap Hasil Kuis', slug: 'rekap-hasil-kuis' },
    belum: { label: 'Karyawan yang Belum Menyelesaikan Materi', slug: 'belum-selesai' }
  };

  function inRange(iso) {
    const f = repState.from, t = repState.to;
    if (!f && !t) return true;
    if (!iso) return false; // belum pernah aktif: hanya tampil bila filter tanggal kosong
    const d = iso.slice(0, 10);
    return (!f || d >= f) && (!t || d <= t);
  }

  function buildReport() {
    const emps = db.activeEmployees().filter(u => (!repState.jab || u.jabatan === repState.jab) && (!repState.div || u.divisi === repState.div) && (!repState.lok || u.lokasi === repState.lok));
    const base = u => [u.nik, u.name, u.posisi || u.jabatan, u.jabatan, u.divisi, u.lokasi, u.joinDate ? T.fmtDate(u.joinDate) : '-', T.tenure(u.joinDate)];
    const BH = ['NIK', 'Nama', 'Posisi', 'Level Posisi', 'Departemen', 'Penempatan', 'Tanggal Bergabung', 'Lama Bekerja'];
    let headers, rows = [];
    if (repState.type === 'progres') {
      headers = BH.concat(['Level Pembelajaran', 'Total Materi', 'Selesai', 'Sedang Dipelajari', 'Belum Dimulai', 'Persentase Progres', 'Materi Wajib Selesai', 'Aktivitas Terakhir']);
      emps.forEach(function (u) {
        const s = db.userStats(u), last = db.lastActivityOf(u.nik);
        if (!inRange(last)) return;
        rows.push(base(u).concat([u.level, s.total, s.selesai, s.progress, s.belumMulai, s.pct + '%', s.wajibSelesai + '/' + s.wajibTotal, last ? T.fmtDate(last) : '-']));
      });
    } else if (repState.type === 'kuis') {
      headers = BH.concat(['Materi', 'Kategori', 'Jumlah Percobaan', 'Nilai Terbaik', 'Nilai Terakhir', 'Status Kelulusan', 'Tanggal Kuis Terakhir']);
      emps.forEach(function (u) {
        db.assigned(u).forEach(function (c) {
          const p = db.prog(u.nik, c.id);
          if (!p || !p.attempts) return;
          const lastAt = p.history.length ? p.history[p.history.length - 1].at : p.lastActivityAt;
          if (!inRange(lastAt)) return;
          rows.push(base(u).concat([c.title, T.catOf(c.cat).name, p.attempts, T.fmtScore(p.bestScore), T.fmtScore(p.lastScore), p.passed ? 'Lulus' : 'Belum Lulus', T.fmtDate(lastAt)]));
        });
      });
    } else {
      headers = BH.concat(['Materi', 'Kategori', 'Wajib', 'Status', 'Progres', 'Aktivitas Terakhir']);
      emps.forEach(function (u) {
        db.assigned(u).forEach(function (c) {
          const stt = db.statusOf(u.nik, c.id), req = db.isRequired(u, c);
          if (stt === 'selesai' || (repState.onlyWajib && !req)) return;
          const p = db.prog(u.nik, c.id), last = p ? p.lastActivityAt : null;
          if (!inRange(last)) return;
          rows.push(base(u).concat([c.title, T.catOf(c.cat).name, req ? 'Ya' : 'Tidak', T.STATUS[stt].label, db.pctOf(u.nik, c.id) + '%', last ? T.fmtDate(last) : '-']));
        });
      });
    }
    return { headers: headers, rows: rows };
  }

  function adminReports() {
    const html =
      '<div class="page-head"><div><h1>Laporan Pembelajaran</h1><p class="muted">Rekap progres dan hasil kuis, lengkap dengan filter dan ekspor ke Excel atau CSV.</p></div></div>' +
      '<section class="card"><div class="form-grid form-grid-3">' +
      field('Jenis Laporan', 'r-type', '<select id="r-type">' + Object.keys(REPORTS).map(k => '<option value="' + k + '"' + (repState.type === k ? ' selected' : '') + '>' + esc(REPORTS[k].label) + '</option>').join('') + '</select>') +
      field('Level Posisi', 'r-jab', '<select id="r-jab">' + opts(T.JABATAN, repState.jab, 'Semua Level Posisi') + '</select>') +
      field('Departemen', 'r-div', '<select id="r-div">' + opts(divisiList(), repState.div, 'Semua Departemen') + '</select>') +
      field('Penempatan', 'r-lok', '<select id="r-lok">' + opts(lokasiList(), repState.lok, 'Semua Penempatan') + '</select>') +
      field('Tanggal Aktivitas Dari', 'r-from', '<input id="r-from" type="date" value="' + esc(repState.from) + '" />') +
      field('Tanggal Aktivitas Sampai', 'r-to', '<input id="r-to" type="date" value="' + esc(repState.to) + '" />') +
      '<div class="field" id="wajibWrap"><span class="label">Opsi</span><label class="check"><input type="checkbox" id="r-wajib"' + (repState.onlyWajib ? ' checked' : '') + ' /> Hanya materi wajib</label></div>' +
      '</div><p class="muted-sm">Filter tanggal menyaring aktivitas terakhir. Karyawan atau materi yang belum pernah aktif hanya muncul bila filter tanggal dikosongkan.</p>' +
      '<div class="btn-row"><button type="button" class="btn btn-primary" id="expXls">' + icon('download', 16) + ' Ekspor Excel (.xls)</button><button type="button" class="btn btn-secondary" id="expCsv">' + icon('download', 16) + ' Ekspor CSV</button></div>' +
      '<p class="muted-sm">CSV memakai pemisah titik koma (;) agar langsung terbaca rapi di Excel versi Indonesia.</p></section>' +
      '<section class="card"><div class="card-head"><h2 id="rTitle"></h2><span class="count-pill" id="rCount"></span></div><div class="table-wrap"><table class="data-table report-table"><thead id="rHead"></thead><tbody id="rBody"></tbody></table></div><p class="result-count" id="rNote"></p></section>';

    return {
      title: 'Laporan Pembelajaran', html: html,
      after: function (root) {
        const PREVIEW = 100;
        let current = null;
        function render() {
          T.$('#wajibWrap', root).hidden = repState.type !== 'belum';
          current = buildReport();
          T.$('#rTitle', root).textContent = REPORTS[repState.type].label;
          T.$('#rCount', root).textContent = current.rows.length + ' baris';
          T.$('#rHead', root).innerHTML = '<tr>' + current.headers.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr>';
          T.$('#rBody', root).innerHTML = current.rows.length ? current.rows.slice(0, PREVIEW).map(r => '<tr>' + r.map((v, i) => '<td data-label="' + esc(current.headers[i]) + '">' + esc(v) + '</td>').join('') + '</tr>').join('') : '<tr><td colspan="' + current.headers.length + '" class="empty-cell">Tidak ada data untuk filter ini.</td></tr>';
          T.$('#rNote', root).textContent = current.rows.length > PREVIEW ? 'Pratinjau menampilkan ' + PREVIEW + ' baris pertama. File ekspor berisi seluruh ' + current.rows.length + ' baris.' : '';
        }
        const bind = (id, key, ev) => T.$('#' + id, root).addEventListener(ev || 'change', e => { repState[key] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; render(); });
        bind('r-type', 'type'); bind('r-jab', 'jab'); bind('r-div', 'div'); bind('r-lok', 'lok'); bind('r-from', 'from'); bind('r-to', 'to'); bind('r-wajib', 'onlyWajib');
        function fname(ext) { return 'laporan-' + REPORTS[repState.type].slug + '-' + T.todayISO().replace(/-/g, '') + '.' + ext; }
        T.$('#expCsv', root).addEventListener('click', function () {
          if (!current.rows.length) { T.toast('Tidak ada data untuk diekspor.', 'error'); return; }
          T.download(fname('csv'), T.toCSV(current.headers, current.rows), 'text/csv;charset=utf-8');
          T.toast('Laporan CSV diunduh.', 'success');
        });
        T.$('#expXls', root).addEventListener('click', function () {
          if (!current.rows.length) { T.toast('Tidak ada data untuk diekspor.', 'error'); return; }
          T.download(fname('xls'), T.toXLS(REPORTS[repState.type].label, current.headers, current.rows), 'application/vnd.ms-excel;charset=utf-8');
          T.toast('Laporan Excel diunduh.', 'success');
        });
        render();
      }
    };
  }

  /* ======================================================================
     DATA MASTER: Departemen / Divisi dan Penempatan
     ====================================================================== */
  const MASTER = {
    jabatan: { title: 'Level Posisi', single: 'Level posisi', hint: 'Menentukan materi yang diterima. Contoh: Supervisor, Manager.' },
    divisi: { title: 'Departemen / Divisi', single: 'Departemen', hint: 'Dipakai pada data karyawan dan sebagai target materi.' },
    lokasi: { title: 'Penempatan', single: 'Penempatan', hint: 'Lokasi kerja karyawan: kantor, konveksi, distribution center, toko, dan sebagainya.' }
  };

  function adminMaster() {
    const panel = kind =>
      '<section class="card" data-panel="' + kind + '"><div class="card-head"><div><h2>' + MASTER[kind].title + '</h2><p class="muted-sm">' + MASTER[kind].hint + '</p></div>' +
      '<button type="button" class="btn btn-primary btn-sm" data-add="' + kind + '">' + icon('plus', 15) + ' Tambah</button></div>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th class="num">No</th><th>Nama</th><th class="num">Karyawan</th><th class="actions-col">Aksi</th></tr></thead><tbody data-body="' + kind + '"></tbody></table></div></section>';
    const html =
      '<div class="page-head"><div><h1>Data Master</h1><p class="muted">Kelola daftar level posisi, departemen, dan penempatan yang muncul pada data karyawan, target materi, filter, dan laporan.</p></div></div>' +
      '<div class="grid-2">' + panel('jabatan') + panel('divisi') + panel('lokasi') + '</div>';

    return {
      title: 'Data Master', html: html,
      after: function (root) {
        function render() {
          ['jabatan', 'divisi', 'lokasi'].forEach(function (kind) {
            const list = db.master(kind);
            T.$('[data-body="' + kind + '"]', root).innerHTML = list.length ? list.map(function (name, i) {
              const n = db.masterUsage(kind, name);
              return '<tr><td data-label="No" class="num">' + (i + 1) + '</td><td data-label="Nama"><strong>' + esc(name) + '</strong></td><td data-label="Karyawan" class="num">' + n + '</td>' +
                '<td class="actions-col"><div class="row-actions">' +
                '<button type="button" class="icon-btn" data-ren="' + kind + '" data-name="' + esc(name) + '" title="Ubah nama" aria-label="Ubah nama ' + esc(name) + '">' + icon('edit', 18) + '</button>' +
                '<button type="button" class="icon-btn danger" data-rm="' + kind + '" data-name="' + esc(name) + '" title="Hapus" aria-label="Hapus ' + esc(name) + '">' + icon('trash', 18) + '</button></div></td></tr>';
            }).join('') : '<tr><td colspan="4" class="empty-cell">Belum ada data.</td></tr>';
          });
        }
        function nameDialog(kind, current) {
          T.modal({
            title: (current ? 'Ubah ' : 'Tambah ') + MASTER[kind].single, size: 'sm',
            body: '<form id="mForm" novalidate>' + field('Nama ' + MASTER[kind].single + ' <span class="req">*</span>', 'm-name', '<input id="m-name" type="text" maxlength="80" value="' + esc(current || '') + '" autocomplete="off" />') +
              '<div id="m-err" class="form-error" role="alert" hidden></div></form>',
            actions: [
              { label: 'Batal', cls: 'btn-secondary' },
              {
                label: 'Simpan', cls: 'btn-primary', onClick: function (h) {
                  const val = T.$('#m-name', h.el).value;
                  const r = current ? db.masterRename(kind, current, val) : db.masterAdd(kind, val);
                  if (!r.ok) { const e = T.$('#m-err', h.el); e.textContent = r.error; e.hidden = false; return false; }
                  T.toast(current ? 'Nama diperbarui.' : MASTER[kind].single + ' ditambahkan.', 'success');
                  render();
                }
              }
            ]
          });
        }
        T.on(root, 'click', '[data-add]', (e, el) => nameDialog(el.getAttribute('data-add'), null));
        T.on(root, 'click', '[data-ren]', (e, el) => nameDialog(el.getAttribute('data-ren'), el.getAttribute('data-name')));
        T.on(root, 'click', '[data-rm]', function (e, el) {
          const kind = el.getAttribute('data-rm'), name = el.getAttribute('data-name');
          const n = db.masterUsage(kind, name);
          if (n) { T.toast(MASTER[kind].single + ' "' + name + '" masih dipakai ' + n + ' akun. Pindahkan karyawannya dulu.', 'error'); return; }
          T.confirm('Hapus ' + MASTER[kind].single.toLowerCase() + ' "' + name + '"?' + (kind === 'divisi' ? ' Departemen ini juga dilepas dari target materi.' : kind === 'jabatan' ? ' Level ini juga dilepas dari target dan materi wajib.' : ''), { title: 'Hapus ' + MASTER[kind].single }).then(function (ok) {
            if (!ok) return;
            const r = db.masterDelete(kind, name);
            T.toast(r.ok ? 'Data dihapus.' : r.error, r.ok ? 'success' : 'error');
            render();
          });
        });
        render();
      }
    };
  }

  /* ---------- Dispatcher ---------- */
  P.admin = function (ctx) {
    const sub = ctx.args[0] || '';
    switch (sub) {
      case '': return adminDashboard(ctx);
      case 'employees': return adminEmployees(ctx);
      case 'courses': return adminCourses(ctx);
      case 'quizzes': return adminQuizzes(ctx);
      case 'monitoring': return adminMonitoring(ctx);
      case 'reports': return adminReports(ctx);
      case 'master': return adminMaster(ctx);
      default: return T.notFound('Halaman admin tidak ditemukan', '#/admin', 'Ke Dashboard Admin');
    }
  };
})(window.TLC = window.TLC || {});
