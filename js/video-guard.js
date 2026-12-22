/* ==========================================================================
   Tigalapan Learning Center - Pemutar video terkunci
   Aturan untuk karyawan:
   - tidak dapat dipercepat (kecepatan selalu 1x)
   - boleh dimundurkan, tetapi tidak boleh melompat ke bagian yang belum ditonton
   - posisi terakhir tersimpan sehingga dapat dilanjutkan
   - dinyatakan selesai setelah video ditonton sampai akhir

   CATATAN PROTOTYPE: pembatasan ini berjalan di peramban sehingga masih bisa
   dilewati oleh pengguna yang paham teknis. Untuk penegakan yang kuat, catat
   dan validasi progres tontonan di server.
   ========================================================================== */
(function (T) {
  'use strict';
  const icon = T.icon;

  /* ---------- Pengenalan jenis video ---------- */
  const YT_RE = /(?:youtube\.com\/watch\?(?:[^#\s]*&)?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/i;

  T.youtubeId = function (url) {
    const m = String(url || '').match(YT_RE);
    return m ? m[1] : '';
  };
  // 'youtube' | 'file' | '' (tidak didukung)
  T.videoKind = function (url) {
    url = String(url || '').trim();
    if (!url) return '';
    if (/^https?:\/\//i.test(url) && YT_RE.test(url)) return 'youtube';
    if (/^https?:\/\/\S+\.(mp4|webm|ogg)(\?\S*)?$/i.test(url)) return 'file';
    if (/^[\w][\w\-./]*\.(mp4|webm|ogg)$/i.test(url) && url.indexOf('..') === -1) return 'file'; // path relatif, mis. videos/materi.mp4
    return '';
  };

  T.clock = function (sec) {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    const mm = (h ? String(m).padStart(2, '0') : String(m)), ss = String(s).padStart(2, '0');
    return (h ? h + ':' : '') + mm + ':' + ss;
  };

  /* ---------- YouTube IFrame API (dimuat sekali) ---------- */
  let ytPromise = null;
  function loadYT() {
    if (ytPromise) return ytPromise;
    ytPromise = new Promise(function (resolve, reject) {
      if (window.YT && window.YT.Player) { resolve(); return; }
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { if (typeof prev === 'function') prev(); resolve(); };
      const sc = document.createElement('script');
      sc.src = 'https://www.youtube.com/iframe_api';
      sc.onerror = function () { ytPromise = null; reject(new Error('yt-load')); };
      document.head.appendChild(sc);
      setTimeout(function () { if (!(window.YT && window.YT.Player)) { ytPromise = null; reject(new Error('yt-timeout')); } }, 15000);
    });
    return ytPromise;
  }

  /* ----------------------------------------------------------------------
     T.videoPlayer(host, opts)
       opts.url       alamat video (YouTube atau berkas)
       opts.state     { pos, max, dur, done } progres tersimpan
       opts.free      true = tanpa pembatasan dan tanpa pencatatan (pratinjau admin)
       opts.onSave    fn(patch) dipanggil berkala untuk menyimpan progres
       opts.onStatus  fn(info) dipanggil saat tampilan progres perlu diperbarui
       opts.onDone    fn() dipanggil sekali saat video selesai ditonton
     Mengembalikan { destroy }
     ---------------------------------------------------------------------- */
  T.videoPlayer = function (host, opts) {
    const free = !!opts.free;
    const s0 = opts.state || {};
    const st = { max: Number(s0.max) || 0, pos: Number(s0.pos) || 0, dur: Number(s0.dur) || 0, done: !!s0.done };
    let lastSave = 0, destroyed = false, engine = null;
    const cleanup = [];

    const limit = () => (st.done || free ? Infinity : st.max);

    // Batas berbasis jam dinding: posisi tontonan terdepan hanya boleh maju sebesar waktu nyata yang berlalu.
    // Jadi walau kecepatan diubah lewat ekstensi/trik lain, bagian yang "tersalip" ditolak dan video dikembalikan.
    let allow = st.max, lastTick = 0;
    function frontierOk(t, playing) {
      const now = Date.now();
      const dt = lastTick ? Math.min((now - lastTick) / 1000, 1.5) : 0;
      lastTick = now;
      if (!playing) { lastTick = 0; return true; }
      if (t >= st.max - 1) allow += dt;
      if (t > allow + 2.5) return false;
      if (t > st.max) st.max = t;
      allow = Math.min(allow, st.max + 2);
      return true;
    }
    const resetTick = () => { lastTick = 0; };
    function emit() { if (opts.onStatus) opts.onStatus({ pos: st.pos, max: st.max, dur: st.dur, done: st.done }); }
    function save(force) {
      if (free || !opts.onSave) return;
      const now = Date.now();
      if (!force && now - lastSave < 3000) return;
      lastSave = now;
      opts.onSave({ pos: st.pos, max: st.max, dur: st.dur, done: st.done });
    }
    function finish() {
      if (st.done || free) return;
      st.done = true;
      if (st.dur) { st.max = st.dur; st.pos = st.dur; }
      save(true); emit();
      if (opts.onDone) opts.onDone();
    }
    function fail(msg) {
      host.innerHTML = '<div class="video-error">' + icon('alert', 22) + '<div><strong>Video tidak dapat dimuat.</strong><p>' + T.esc(msg || 'Periksa koneksi internet Anda lalu muat ulang halaman. Jika masih bermasalah, hubungi tim HRD/L&amp;D.') + '</p></div></div>';
    }
    function onHide() { if (document.hidden && engine && engine.pause) engine.pause(); }
    function onPageHide() { save(true); }
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onPageHide);
    cleanup.push(function () { document.removeEventListener('visibilitychange', onHide); window.removeEventListener('pagehide', onPageHide); });

    /* ----- Mesin: berkas video HTML5 ----- */
    function mountFile() {
      host.innerHTML = '<div class="video-wrap"><video preload="metadata" playsinline></video></div>';
      const v = host.querySelector('video');
      v.controls = true;
      if (!free) {
        v.setAttribute('controlsList', 'nodownload noplaybackrate noremoteplayback');
        v.disablePictureInPicture = true;
      }
      v.src = opts.url;
      v.addEventListener('error', function () { fail(); });
      if (!free) {
        v.defaultPlaybackRate = 1;
        v.addEventListener('contextmenu', function (e) { e.preventDefault(); });
        v.addEventListener('ratechange', function () { if (v.playbackRate !== 1) v.playbackRate = 1; });
        v.addEventListener('seeking', function () {
          if (v.currentTime > limit() + 0.25) v.currentTime = st.max; // dilarang melompat ke depan
        });
        ['pause', 'waiting', 'seeking', 'playing'].forEach(ev => v.addEventListener(ev, resetTick));
        v.addEventListener('timeupdate', function () {
          if (v.seeking) return;
          const t = v.currentTime;
          if (t > limit() + (v.paused ? 0.25 : 1.5)) { v.playbackRate = 1; v.currentTime = st.max; return; }
          if (!st.done && !frontierOk(t, !v.paused && v.readyState >= 3)) {
            v.playbackRate = 1; v.currentTime = st.max; resetTick(); return; // terlalu cepat: kembalikan
          }
          st.pos = t;
          if (!st.done && st.dur && st.max >= st.dur - 0.6 && !v.paused) { /* menunggu ended */ }
          save(false); emit();
        });
        v.addEventListener('pause', function () { save(true); emit(); });
        v.addEventListener('ended', function () { finish(); });
      }
      v.addEventListener('loadedmetadata', function () {
        if (v.duration && isFinite(v.duration)) st.dur = v.duration;
        if (!free) {
          const start = Math.min(st.pos, limit());
          if (!st.done && start > 1 && start < st.dur - 1) v.currentTime = start; // lanjutkan dari posisi terakhir
        }
        emit();
      });
      engine = { pause: function () { v.pause(); }, destroy: function () { v.pause(); } };
    }

    /* ----- Mesin: YouTube ----- */
    function mountYouTube() {
      const id = T.youtubeId(opts.url);
      const uid = 'ytp-' + Math.random().toString(36).slice(2, 9);
      host.innerHTML = '<div class="video-wrap"><div id="' + uid + '"></div></div>' + (free ? '' : '<div class="btn-row yt-controls"><button type="button" class="btn btn-secondary btn-sm" data-yt="play">Putar</button><button type="button" class="btn btn-secondary btn-sm" data-yt="back">Mundur 10 detik</button><button type="button" class="btn btn-secondary btn-sm" data-yt="full">Layar penuh</button></div>') + '<p class="muted-sm video-yt-note">Pemutar YouTube. Pembatasan tetap berlaku: tanpa percepatan dan tanpa melompat maju.</p>';
      loadYT().then(function () {
        if (destroyed) return;
        let timer = null, state = -1;
        const vars = { rel: 0, modestbranding: 1, playsinline: 1, disablekb: free ? 0 : 1, controls: free ? 1 : 0 };
        if (!free) vars.start = Math.floor(Math.min(st.pos, limit()));
        if (/^https?:$/.test(location.protocol)) vars.origin = location.origin;
        const player = new window.YT.Player(uid, {
          videoId: id, width: '100%', height: '100%', playerVars: vars,
          events: {
            onReady: function () {
              const d = player.getDuration();
              if (d && isFinite(d)) st.dur = d;
              if (!free) player.setPlaybackRate(1);
              emit();
            },
            onPlaybackRateChange: function (e) { if (!free && e.data !== 1) player.setPlaybackRate(1); },
            onStateChange: function (e) {
              state = e.data;
              if (free) return;
              if (state !== 1) resetTick();
              const pb = host.querySelector('[data-yt="play"]');
              if (pb) pb.textContent = state === 1 ? 'Jeda' : 'Putar';
              if (state === 0) finish();
              if (state === 2 || state === 0) { save(true); emit(); }
            },
            onError: function () { fail('Video YouTube ini tidak dapat diputar. Hubungi tim HRD/L&D.'); }
          }
        });
        if (!free) {
          timer = setInterval(function () {
            if (!player || typeof player.getCurrentTime !== 'function') return;
            const t = player.getCurrentTime();
            if (!st.dur) { const d = player.getDuration(); if (d) st.dur = d; }
            const playing = state === 1;
            if (t > limit() + (playing ? 1.5 : 0.75)) { player.setPlaybackRate(1); player.seekTo(st.max, true); return; }
            if (!st.done && !frontierOk(t, playing)) { player.setPlaybackRate(1); player.seekTo(st.max, true); resetTick(); return; }
            st.pos = t;
            save(false); emit();
          }, 500);
        }
        if (!free) {
          const onCtl = function (e) {
            const b = e.target.closest && e.target.closest('[data-yt]');
            if (!b) return;
            const a = b.getAttribute('data-yt');
            try {
              if (a === 'play') { if (state === 1) player.pauseVideo(); else player.playVideo(); }
              else if (a === 'back') { player.seekTo(Math.max(0, player.getCurrentTime() - 10), true); resetTick(); }
              else if (a === 'full') { const f = player.getIframe(); if (f && f.requestFullscreen) f.requestFullscreen(); }
            } catch (err) { /* abaikan */ }
          };
          host.addEventListener('click', onCtl);
          cleanup.push(function () { host.removeEventListener('click', onCtl); });
        }
        engine = {
          pause: function () { try { player.pauseVideo(); } catch (e) { /* abaikan */ } },
          destroy: function () { if (timer) clearInterval(timer); try { player.destroy(); } catch (e) { /* abaikan */ } }
        };
      }).catch(function () { if (!destroyed) fail('Pemutar YouTube tidak dapat dimuat. Pastikan perangkat terhubung ke internet.'); });
    }

    const kind = T.videoKind(opts.url);
    if (kind === 'youtube') mountYouTube();
    else if (kind === 'file') mountFile();
    else fail('Format video tidak dikenali.');
    emit();

    return {
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        save(true);
        if (engine && engine.destroy) engine.destroy();
        cleanup.forEach(function (fn) { fn(); });
      }
    };
  };
})(window.TLC = window.TLC || {});
