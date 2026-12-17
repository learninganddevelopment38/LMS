/* ==========================================================================
   Tigalapan Learning Center - Utilitas UI
   Ikon, renderer markdown ringan, thumbnail, modal, toast, format data.
   ========================================================================== */
(function (T) {
  'use strict';

  /* ---------- Ikon (stroke, viewBox 24) ---------- */
  const ICONS = {
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    chart: '<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    quiz: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    play: '<polygon points="5 3 19 12 5 21 5 3"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>',
    menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
    arrowLeft: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
    arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    arrowUp: '<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>',
    arrowDown: '<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>',
    megaphone: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    package: '<line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>',
    clipboard: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
    alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'
  };

  T.icon = function (name, size, cls) {
    size = size || 20;
    return '<svg class="ic ' + (cls || '') + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
  };

  /* ---------- Helper umum ---------- */
  T.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  const esc = T.esc;

  T.$ = (sel, root) => (root || document).querySelector(sel);
  T.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  // Event delegation: T.on(root, 'click', '[data-x]', (e, el) => ...)
  T.on = function (root, type, selector, handler) {
    root.addEventListener(type, function (e) {
      const el = e.target.closest(selector);
      if (el && root.contains(el)) handler(e, el);
    });
  };

  T.fmtDate = function (iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (isNaN(d)) return '-';
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  };
  T.fmtDateTime = function (iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (isNaN(d)) return '-';
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' +
      d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  };
  T.relTime = function (iso) {
    if (!iso) return '-';
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'Baru saja';
    if (m < 60) return m + ' menit lalu';
    const h = Math.floor(m / 60);
    if (h < 24) return h + ' jam lalu';
    const d = Math.floor(h / 24);
    if (d < 7) return d + ' hari lalu';
    return T.fmtDate(iso);
  };
  T.fmtDur = function (min) {
    min = Number(min) || 0;
    if (min < 60) return min + ' menit';
    const h = Math.floor(min / 60), r = min % 60;
    return h + ' jam' + (r ? ' ' + r + ' menit' : '');
  };
  T.initials = function (name) {
    const p = String(name || '?').trim().split(/\s+/);
    return ((p[0] || '')[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
  };
  // Lama bekerja dari tanggal bergabung, mis. "2 tahun 3 bulan"
  T.tenure = function (joinISO, nowDate) {
    const j = new Date(joinISO);
    if (!joinISO || isNaN(j)) return '-';
    const n = nowDate || new Date();
    let months = (n.getFullYear() - j.getFullYear()) * 12 + (n.getMonth() - j.getMonth());
    if (n.getDate() < j.getDate()) months--;
    if (months < 0) return 'Belum bergabung';
    if (months < 1) return 'Kurang dari 1 bulan';
    const y = Math.floor(months / 12), m = months % 12;
    return (y ? y + ' tahun' : '') + (y && m ? ' ' : '') + (m ? m + ' bulan' : '');
  };
  T.todayISO = () => new Date().toISOString().slice(0, 10);
  T.avg = function (arr) {
    const a = arr.filter(v => typeof v === 'number' && !isNaN(v));
    return a.length ? a.reduce((s, v) => s + v, 0) / a.length : null;
  };
  T.fmtScore = v => (v == null ? '-' : String(Math.round(v)));

  /* ---------- Status badge ---------- */
  const STATUS = {
    belum: { label: 'Belum Dimulai', cls: 'badge-gray' },
    progress: { label: 'Sedang Dipelajari', cls: 'badge-orange' },
    selesai: { label: 'Selesai', cls: 'badge-green' }
  };
  T.STATUS = STATUS;
  T.statusBadge = function (st) {
    const s = STATUS[st] || STATUS.belum;
    return '<span class="badge ' + s.cls + '">' + s.label + '</span>';
  };
  T.badge = (text, cls) => '<span class="badge ' + (cls || 'badge-gray') + '">' + esc(text) + '</span>';

  /* ---------- Renderer markdown ringan (aman: semua teks di-escape) ---------- */
  function inline(t) {
    return esc(t)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>');
  }
  function flowFig(steps) {
    return '<figure class="flow" aria-label="Alur langkah">' + steps.map(function (s, i) {
      return '<div class="flow-step"><span class="flow-num">' + (i + 1) + '</span><span class="flow-text">' + inline(s) + '</span></div>';
    }).join('') + '</figure>';
  }
  // Gambar: alamat https://... atau berkas di folder situs (mis. images/foto.jpg); hanya jpg/png/gif/webp/svg
  function safeImgUrl(u) {
    u = String(u || '').trim();
    if (!/\.(jpe?g|png|gif|webp|svg)(\?[^\s]*)?$/i.test(u)) return '';
    if (/^https:\/\//i.test(u)) return u;
    if (/^[A-Za-z0-9_\-\/. ]+$/.test(u) && u.indexOf('..') === -1 && u.charAt(0) !== '/') return u;
    return '';
  }
  function imgFig(spec) {
    const parts = spec.split('|').map(x => x.trim());
    const url = safeImgUrl(parts[0]);
    if (!url) return '<p class="img-bad">Gambar tidak valid: gunakan alamat https:// atau path seperti images/foto.jpg (jpg, png, gif, webp, svg).</p>';
    const cap = parts[1] || '';
    return '<figure class="md-img"><img src="' + esc(url) + '" alt="' + esc(cap || 'Gambar materi') + '" loading="lazy" onerror="this.parentNode.classList.add(\'img-fail\')" />' +
      (cap ? '<figcaption>' + inline(cap) + '</figcaption>' : '') + '</figure>';
  }
  const isSpecial = l => /^(#{2,3} |!flow |!img |> |\||- |\d+\.\s)/.test(l);

  T.md = function (src) {
    const lines = String(src || '').replace(/\r/g, '').split('\n');
    const out = [];
    let i = 0;
    while (i < lines.length) {
      const l = lines[i].trim();
      if (!l) { i++; continue; }
      if (l.indexOf('### ') === 0) { out.push('<h4>' + inline(l.slice(4)) + '</h4>'); i++; continue; }
      if (l.indexOf('## ') === 0) { out.push('<h3>' + inline(l.slice(3)) + '</h3>'); i++; continue; }
      if (l.indexOf('!img ') === 0) { out.push(imgFig(l.slice(5))); i++; continue; }
      if (l.indexOf('!flow ') === 0) {
        out.push(flowFig(l.slice(6).split('>').map(s => s.trim()).filter(Boolean)));
        i++; continue;
      }
      if (l.indexOf('> ') === 0) {
        const buf = [];
        while (i < lines.length && lines[i].trim().indexOf('> ') === 0) { buf.push(lines[i].trim().slice(2)); i++; }
        out.push('<div class="callout">' + T.icon('info', 18) + '<div>' + inline(buf.join(' ')) + '</div></div>');
        continue;
      }
      if (l.charAt(0) === '|') {
        const rows = [];
        while (i < lines.length && lines[i].trim().charAt(0) === '|') {
          const cells = lines[i].trim().split('|').slice(1, -1).map(c => c.trim());
          if (!cells.every(c => /^:?-{2,}:?$/.test(c))) rows.push(cells);
          i++;
        }
        if (rows.length) {
          let h = '<div class="table-wrap md-table"><table><thead><tr>' + rows[0].map(c => '<th>' + inline(c) + '</th>').join('') + '</tr></thead><tbody>';
          rows.slice(1).forEach(r => { h += '<tr>' + r.map(c => '<td>' + inline(c) + '</td>').join('') + '</tr>'; });
          out.push(h + '</tbody></table></div>');
        }
        continue;
      }
      if (/^- /.test(l)) {
        const items = [];
        while (i < lines.length && /^- /.test(lines[i].trim())) { items.push(lines[i].trim().slice(2)); i++; }
        out.push('<ul>' + items.map(t => '<li>' + inline(t) + '</li>').join('') + '</ul>');
        continue;
      }
      if (/^\d+\.\s/.test(l)) {
        const items = [];
        while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) { items.push(lines[i].trim().replace(/^\d+\.\s/, '')); i++; }
        out.push('<ol>' + items.map(t => '<li>' + inline(t) + '</li>').join('') + '</ol>');
        continue;
      }
      const buf = [];
      while (i < lines.length && lines[i].trim() && !isSpecial(lines[i].trim())) { buf.push(lines[i].trim()); i++; }
      if (!buf.length) { buf.push(l); i++; }
      out.push('<p>' + inline(buf.join(' ')) + '</p>');
    }
    return out.join('\n');
  };

  /* ---------- Thumbnail & ilustrasi (SVG) ---------- */
  T.catOf = id => T.CATEGORIES.find(c => c.id === id) || T.CATEGORIES[0];

  function illus(course, w, h, iconScale, extra) {
    const cat = T.catOf(course.cat);
    const gid = 'g-' + course.id + '-' + w;
    const iconPx = 24 * iconScale;
    const cx = w * 0.5 - iconPx / 2, cy = h * 0.5 - iconPx / 2;
    return '<svg class="thumb-svg" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Ilustrasi ' + esc(course.title) + '">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + cat.colors[0] + '"/><stop offset="1" stop-color="' + cat.colors[1] + '"/></linearGradient></defs>' +
      '<rect width="' + w + '" height="' + h + '" fill="url(#' + gid + ')"/>' +
      '<circle cx="' + (w * 0.88) + '" cy="' + (h * 0.15) + '" r="' + (h * 0.55) + '" fill="#fff" opacity="0.12"/>' +
      '<circle cx="' + (w * 0.08) + '" cy="' + (h * 1.0) + '" r="' + (h * 0.5) + '" fill="#fff" opacity="0.10"/>' +
      '<rect x="' + (w * 0.5 - iconPx * 0.9) + '" y="' + (h * 0.5 - iconPx * 0.9) + '" width="' + (iconPx * 1.8) + '" height="' + (iconPx * 1.8) + '" rx="' + (iconPx * 0.5) + '" fill="#fff" opacity="0.2"/>' +
      '<g transform="translate(' + cx + ',' + cy + ') scale(' + iconScale + ')" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICONS[cat.icon] + '</g>' +
      (extra || '') + '</svg>';
  }
  T.thumb = course => illus(course, 320, 160, 2.6);
  T.heroIllus = course => illus(course, 960, 220, 3.4);
  T.sectionIllus = function (course, idx, total) {
    const cat = T.catOf(course.cat);
    const gid = 'gs-' + course.id + '-' + idx;
    return '<svg class="section-illus" viewBox="0 0 800 90" preserveAspectRatio="xMinYMid slice" role="img" aria-label="Submateri ' + (idx + 1) + ' dari ' + total + '">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFF1E4"/><stop offset="1" stop-color="#FFE0C2"/></linearGradient></defs>' +
      '<rect width="800" height="90" fill="url(#' + gid + ')"/>' +
      '<circle cx="740" cy="20" r="70" fill="' + cat.colors[0] + '" opacity="0.18"/>' +
      '<circle cx="690" cy="95" r="45" fill="' + cat.colors[1] + '" opacity="0.15"/>' +
      '<g transform="translate(34,25) scale(1.7)" fill="none" stroke="' + cat.colors[1] + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICONS[cat.icon] + '</g>' +
      '<text x="94" y="40" font-family="inherit" font-size="13" font-weight="700" fill="' + cat.colors[1] + '" letter-spacing="1">SUBMATERI ' + (idx + 1) + ' / ' + total + '</text>' +
      '<text x="94" y="64" font-family="inherit" font-size="19" font-weight="700" fill="#3A2412">' + esc(course.sections[idx].title) + '</text>' +
      '</svg>';
  };

  /* ---------- Progress ring ---------- */
  T.ring = function (pct, size) {
    size = size || 120;
    const r = 52, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
    return '<div class="ring" style="width:' + size + 'px;height:' + size + 'px">' +
      '<svg viewBox="0 0 120 120" width="' + size + '" height="' + size + '" role="img" aria-label="Progres ' + pct + ' persen">' +
      '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="10"/>' +
      '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 60 60)"/></svg>' +
      '<div class="ring-label"><strong>' + pct + '%</strong><span>progres</span></div></div>';
  };

  T.progressBar = function (pct, cls) {
    pct = Math.max(0, Math.min(100, Math.round(pct || 0)));
    return '<div class="progress ' + (cls || '') + '" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div>';
  };

  /* ---------- Toast ---------- */
  T.toast = function (msg, type) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast toast-' + (type || 'info');
    el.setAttribute('role', 'status');
    el.innerHTML = T.icon(type === 'error' ? 'alert' : type === 'success' ? 'checkCircle' : 'info', 18) + '<span>' + esc(msg) + '</span>';
    root.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, 3200);
  };

  /* ---------- Modal ---------- */
  let modalStack = [];
  T.modal = function (opts) {
    const root = document.getElementById('modal-root');
    const wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.innerHTML =
      '<div class="modal ' + (opts.size ? 'modal-' + opts.size : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(opts.title || 'Dialog') + '">' +
      '<div class="modal-head"><h2>' + esc(opts.title || '') + '</h2><button type="button" class="icon-btn" data-close aria-label="Tutup">' + T.icon('x', 20) + '</button></div>' +
      '<div class="modal-body">' + (opts.body || '') + '</div>' +
      (opts.actions && opts.actions.length ? '<div class="modal-foot"></div>' : '') + '</div>';
    root.appendChild(wrap);
    document.body.classList.add('modal-open');
    const modalEl = wrap.querySelector('.modal');
    const handle = { el: modalEl, close: close };
    function close() {
      wrap.remove();
      modalStack = modalStack.filter(m => m !== handle);
      if (!modalStack.length) document.body.classList.remove('modal-open');
      if (opts.onClose) opts.onClose();
    }
    if (opts.actions) {
      const foot = wrap.querySelector('.modal-foot');
      opts.actions.forEach(function (a) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn ' + (a.cls || 'btn-secondary');
        b.textContent = a.label;
        b.addEventListener('click', function () {
          const r = a.onClick ? a.onClick(handle) : undefined;
          if (r !== false && a.close !== false) close();
        });
        foot.appendChild(b);
      });
    }
    wrap.addEventListener('mousedown', e => { if (e.target === wrap) close(); });
    wrap.querySelector('[data-close]').addEventListener('click', close);
    modalStack.push(handle);
    const first = wrap.querySelector('input:not([type=hidden]),select,textarea');
    setTimeout(() => (first || wrap.querySelector('.modal-foot .btn') || modalEl).focus && (first || wrap.querySelector('.modal-foot .btn') || modalEl).focus(), 30);
    return handle;
  };
  T.closeAllModals = function () {
    modalStack.slice().forEach(m => m.close());
  };
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modalStack.length) modalStack[modalStack.length - 1].close();
  });

  T.confirm = function (message, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      let answered = false;
      T.modal({
        title: opts.title || 'Konfirmasi',
        size: 'sm',
        body: '<p class="confirm-msg">' + esc(message) + '</p>',
        onClose: function () { if (!answered) resolve(false); },
        actions: [
          { label: opts.cancelLabel || 'Batal', cls: 'btn-secondary', onClick: function () { answered = true; resolve(false); } },
          { label: opts.okLabel || 'Ya, Lanjutkan', cls: opts.danger ? 'btn-danger' : 'btn-primary', onClick: function () { answered = true; resolve(true); } }
        ]
      });
    });
  };

  /* ---------- Unduh file ---------- */
  T.download = function (filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Mencegah formula injection saat dibuka di Excel
  function safeCell(v) {
    let s = v == null ? '' : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return s;
  }
  T.toCSV = function (headers, rows) {
    const q = v => '"' + safeCell(v).replace(/"/g, '""') + '"';
    return '﻿' + [headers].concat(rows).map(r => r.map(q).join(';')).join('\r\n');
  };
  T.toXLS = function (title, headers, rows) {
    const cell = v => '<td>' + esc(safeCell(v)) + '</td>';
    return '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8"><title>' + esc(title) + '</title></head><body><table border="1"><thead><tr>' +
      headers.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
      rows.map(r => '<tr>' + r.map(cell).join('') + '</tr>').join('') + '</tbody></table></body></html>';
  };

  /* ---------- Pembersih halaman (listener global per halaman) ---------- */
  T.cleanups = [];
  T.runCleanups = function () {
    T.cleanups.forEach(fn => { try { fn(); } catch (e) { /* abaikan */ } });
    T.cleanups = [];
  };
})(window.TLC = window.TLC || {});
