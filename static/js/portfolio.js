/* ── PORTFOLIO AUDIO ENGINE ─────────────────────────────── */
(function () {
  'use strict';

  var currentAudio = null;
  var currentCard  = null;

  function stopAll() {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
    if (currentCard) {
      currentCard.classList.remove('pf-playing');
      currentCard.querySelector('.pf-icon-play').style.display  = '';
      currentCard.querySelector('.pf-icon-pause').style.display = 'none';
      var bar = currentCard.querySelector('.pf-progress-bar');
      if (bar) bar.style.width = '0%';
    }
    currentAudio = null;
    currentCard  = null;
  }

  function bindAudioCard(card) {
    var src = card.getAttribute('data-audio');
    if (!src) {
      // No audio yet — show a helpful message on click
      card.addEventListener('click', function () {
        var h3 = card.querySelector('h3');
        if (h3) {
          var orig = h3.textContent;
          h3.textContent = 'Add audio path to data-audio attr';
          setTimeout(function () { h3.textContent = orig; }, 2000);
        }
      });
      return;
    }

    var audio   = new Audio(src);
    var playBtn = card.querySelector('.pf-play-btn');
    var iconPlay  = card.querySelector('.pf-icon-play');
    var iconPause = card.querySelector('.pf-icon-pause');
    var bar     = card.querySelector('.pf-progress-bar');

    audio.addEventListener('timeupdate', function () {
      if (!audio.duration) return;
      bar.style.width = (audio.currentTime / audio.duration * 100) + '%';
    });

    audio.addEventListener('ended', function () {
      stopAll();
    });

    card.addEventListener('click', function () {
      if (currentAudio === audio && !audio.paused) {
        stopAll();
        return;
      }
      stopAll();
      audio.play();
      currentAudio = audio;
      currentCard  = card;
      card.classList.add('pf-playing');
      iconPlay.style.display  = 'none';
      iconPause.style.display = '';
    });
  }

  function bindLinkCard(card) {
    var href = card.getAttribute('data-href');
    if (!href) return;
    card.addEventListener('click', function () {
      window.open(href, '_blank', 'noopener,noreferrer');
    });
  }

  /* ── PORTFOLIO HERO WAVEFORM ─────────────────────────── */
  var wf = document.getElementById('pf-waveform');
  if (wf) {
    var count = window.innerWidth < 640 ? 30 : 56;
    for (var i = 0; i < count; i++) {
      var span = document.createElement('span');
      var h = 20 + Math.abs(Math.sin(i * 0.45)) * 55 + Math.abs(Math.cos(i * 0.27)) * 20;
      span.style.height = h + '%';
      wf.appendChild(span);
    }
  }

  /* ── MEDIA PLAYER MODAL (video + audio) ──────────────── */
  var modal = document.getElementById('pf-modal');
  var lastFocus = null;

  function closeModal() {
    if (!modal || modal.hidden) return;
    var m = modal.querySelector('#pf-modal-media');
    var el = m.querySelector('video,audio');
    if (el) { el.pause(); el.removeAttribute('src'); el.load(); }
    m.innerHTML = '';
    modal.hidden = true;
    document.body.classList.remove('pf-modal-open');
    if (lastFocus) lastFocus.focus();
  }

  function openModal(card) {
    if (!modal) return;
    stopAll();
    lastFocus = card;
    var type = card.getAttribute('data-type');
    var src = card.getAttribute('data-src');
    var panel = modal.querySelector('.pf-modal-panel');
    var media = modal.querySelector('#pf-modal-media');
    panel.classList.toggle('pf-portrait', card.getAttribute('data-orient') === 'portrait');
    media.innerHTML = '';
    if (type === 'video') {
      var v = document.createElement('video');
      v.controls = true; v.autoplay = true; v.playsInline = true; v.preload = 'metadata';
      if (card.getAttribute('data-poster')) v.poster = card.getAttribute('data-poster');
      v.src = src;
      media.appendChild(v);
    } else if (type === 'youtube' || type === 'youtube-playlist') {
      var wrap = document.createElement('div');
      wrap.className = 'pf-yt';
      var f = document.createElement('iframe');
      f.src = type === 'youtube-playlist' ? 'https://www.youtube-nocookie.com/embed/videoseries?list=' + encodeURIComponent(src) + '&rel=0' : 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(src) + '?autoplay=1&rel=0';
      f.title = card.getAttribute('data-title') || 'YouTube video';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.allowFullscreen = true;
      wrap.appendChild(f);
      media.appendChild(wrap);
    } else {
      var img = document.createElement('img');
      var bg = card.style.backgroundImage.replace(/^url\(["']?/, '').replace(/["']?\)$/, '');
      img.src = bg; img.alt = '';
      var a = document.createElement('audio');
      a.controls = true; a.autoplay = true; a.preload = 'metadata'; a.src = src;
      media.appendChild(img); media.appendChild(a);
    }
    modal.querySelector('#pf-modal-tag').textContent = card.getAttribute('data-tag') || '';
    modal.querySelector('#pf-modal-title').textContent = card.getAttribute('data-title') || '';
    modal.querySelector('#pf-modal-desc').textContent = card.getAttribute('data-desc') || '';
    var credit = modal.querySelector('#pf-modal-credit');
    credit.textContent = card.getAttribute('data-credit') || '';
    var link = card.getAttribute('data-link');
    if (link) {
      var l = document.createElement('a');
      l.href = link; l.target = '_blank'; l.rel = 'noopener';
      l.textContent = (credit.textContent ? ' · ' : '') + 'Watch on YouTube';
      credit.appendChild(l);
    }
    credit.hidden = !credit.textContent;
    modal.hidden = false;
    document.body.classList.add('pf-modal-open');
    modal.querySelector('.pf-modal-close').focus();
  }

  if (modal) {
    modal.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', closeModal); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  }

  document.querySelectorAll('.pf-media-card').forEach(function (card) {
    card.addEventListener('click', function () { openModal(card); });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(card); }
    });
  });

  /* ── INIT ────────────────────────────────────────────── */
  document.querySelectorAll('.pf-audio-card').forEach(bindAudioCard);
  document.querySelectorAll('.pf-link-card').forEach(bindLinkCard);
})();
