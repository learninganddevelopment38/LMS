/* ==========================================================================
   Tigalapan Learning Center - Router, kerangka aplikasi, hak akses
   ========================================================================== */
(function (T) {
  'use strict';
  const db = T.db, esc = T.esc, icon = T.icon;
  const app = document.getElementById('app');

  const NAV_EMP = [
    { href: '#/dashboard', label: 'Dashboard', ic: 'home', key: 'dashboard' },
    { href: '#/catalog', label: 'Katalog Pembelajaran', ic: 'book', key: 'catalog' },
    { href: '#/history', label: 'Riwayat Pembelajaran', ic: 'clock', key: 'history' },
    { href: '#/profile', label: 'Profil', ic: 'user', key: 'profile' }
  ];
  const NAV_ADMIN = [
    { href: '#/admin', label: 'Dashboard Admin', ic: 'home', key: 'admin:' },
    { href: '#/admin/employees', label: 'Manajemen Karyawan', ic: 'users', key: 'admin:employees' },
    { href: '#/admin/courses', label: 'Manajemen Materi', ic: 'book', key: 'admin:courses' },
    { href: '#/admin/quizzes', label: 'Manajemen Kuis', ic: 'quiz', key: 'admin:quizzes' },
    { href: '#/admin/monitoring', label: 'Monitoring', ic: 'chart', key: 'admin:monitoring' },
    { href: '#/admin/reports', label: 'Laporan', ic: 'file', key: 'admin:reports' },
    { href: '#/admin/master', label: 'Data Master', ic: 'settings', key: 'admin:master' },
    { href: '#/profile', label: 'Profil', ic: 'user', key: 'profile' }
  ];

  function parse() {
    const raw = (location.hash || '').replace(/^#\/?/, '').split('?')[0];
    const parts = raw.split('/').filter(Boolean).map(decodeURIComponent);
    return { page: parts[0] || '', args: parts.slice(1) };
  }

  function activeKey(route) {
    if (route.page === 'admin') return 'admin:' + (route.args[0] || '');
    if (route.page === 'course') return db.currentUser() && db.currentUser().role === 'admin' ? 'admin:courses' : 'catalog';
    if (route.page === 'quiz') return 'catalog';
    return route.page;
  }

  function shell(user, route, view) {
    const nav = user.role === 'admin' ? NAV_ADMIN : NAV_EMP;
    const key = activeKey(route);
    const links = nav.map(n =>
      '<a class="nav-link' + (n.key === key ? ' active' : '') + '" href="' + n.href + '"' + (n.key === key ? ' aria-current="page"' : '') + '>' + icon(n.ic, 20) + '<span>' + n.label + '</span></a>').join('');
    return '<div class="shell">' +
      '<div class="sidebar-scrim" id="scrim"></div>' +
      '<aside class="sidebar" id="sidebar" aria-label="Menu utama">' +
      '<a class="brand brand-dark" href="' + (user.role === 'admin' ? '#/admin' : '#/dashboard') + '"><span class="brand-mark">T</span><span class="brand-text">Tigalapan<br>Learning Center</span></a>' +
      '<div class="nav-label">' + (user.role === 'admin' ? 'Admin HRD/L&amp;D' : 'Menu Belajar') + '</div><nav class="nav">' + links + '</nav>' +
      '<div class="sidebar-foot"><p class="tagline">Be Different, Be Better, Grow Together</p>' +
      '<div class="user-chip"><div class="avatar">' + esc(T.initials(user.name)) + '</div><div class="user-chip-text"><strong>' + esc(user.name) + '</strong><span>' + esc(user.jabatan) + '</span></div></div>' +
      '<button type="button" class="btn btn-ghost btn-block" id="logoutBtn">' + icon('logout', 18) + ' Keluar</button></div></aside>' +
      '<div class="content-wrap"><header class="topbar"><button type="button" class="icon-btn menu-btn" id="menuBtn" aria-label="Buka menu" aria-controls="sidebar" aria-expanded="false">' + icon('menu', 22) + '</button>' +
      '<div class="topbar-title">Tigalapan Learning Center</div><a class="topbar-user" href="#/profile" aria-label="Profil saya"><span>' + esc(user.name) + '</span><div class="avatar avatar-sm">' + esc(T.initials(user.name)) + '</div></a></header>' +
      '<main id="main" class="content" tabindex="-1">' + view.html + '</main>' +
      '<footer class="footer">Tigalapan Learning Center - Versi prototype. Data tersimpan di peramban ini (localStorage).</footer></div></div>';
  }

  function bindShell() {
    const sidebar = document.getElementById('sidebar'), scrim = document.getElementById('scrim'), btn = document.getElementById('menuBtn');
    if (!sidebar) return;
    const set = open => { sidebar.classList.toggle('open', open); scrim.classList.toggle('show', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); document.body.classList.toggle('nav-open', open); };
    btn.addEventListener('click', () => set(!sidebar.classList.contains('open')));
    scrim.addEventListener('click', () => set(false));
    sidebar.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    document.getElementById('logoutBtn').addEventListener('click', function () {
      db.logout(); location.hash = '#/login'; T.toast('Anda telah keluar.', 'info');
    });
  }

  function render() {
    T.runCleanups();
    T.closeAllModals();
    const route = parse();
    const user = db.currentUser();
    let page = route.page;
    const home = user ? (user.role === 'admin' ? '#/admin' : '#/dashboard') : '#/login';

    // Guard akses
    if (!user) {
      if (page !== 'login') { location.hash = '#/login'; return; }
    } else if (page === '' || page === 'login') {
      location.hash = home; return;
    } else if (page === 'admin' && user.role !== 'admin') {
      T.toast('Halaman ini hanya untuk Admin HRD/L&D.', 'error'); location.hash = home; return;
    } else if (user.role === 'admin' && ['dashboard', 'catalog', 'history'].indexOf(page) !== -1) {
      location.hash = home; return;
    }

    const handler = T.pages[page];
    const ctx = { user: user, args: route.args, route: route };
    const view = handler ? handler(ctx) : T.notFound('Halaman tidak ditemukan', home, 'Ke Beranda');
    document.title = (view.title ? view.title + ' | ' : '') + 'Tigalapan Learning Center';
    app.innerHTML = view.full ? view.html : shell(user, route, view);
    if (!view.full) bindShell();
    const root = view.full ? app : document.getElementById('main');
    if (view.after) view.after(root);
    if (!view.after || (route.page !== 'course' && route.page !== 'quiz')) window.scrollTo(0, 0);
  }

  // Render ulang halaman aktif tanpa mengubah hash
  T.refresh = function () {
    const y = window.scrollY;
    render();
    window.scrollTo(0, y);
  };

  window.addEventListener('hashchange', render);
  const start = function () {
    if (!location.hash) location.hash = db.currentUser() ? (db.currentUser().role === 'admin' ? '#/admin' : '#/dashboard') : '#/login';
    render();
  };
  if (T.REMOTE) app.innerHTML = '<p class="boot-loading" role="status">Memuat data...</p>';
  Promise.resolve(db.init()).then(start, start);
})(window.TLC = window.TLC || {});
