/* ==========================================================================
   Palie's Catering & Decor  |  script.js
   WhatsApp automation, 3D gallery, animations, mobile navigation.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- Settings: change the number or messages here ---------- */
  var CFG = {
    number: '27662675917',
    brand: "Palie's Catering & Decor",
    email: 'ptshirema4@gmail.com'
  };

  /* One automatic message per thing the visitor can click.
     The greeting (morning / afternoon / evening) is added automatically. */
  var MSG = {
    general:   "I found your website and would like to make an enquiry. Could you please assist me?",
    book:      "I would like to book your services for an upcoming event. Please let me know your availability and the next steps.",
    quote:     "I would like a quote for my event. Please let me know which details you need from me.",
    wedding:   "I would like to enquire about wedding catering. Please share your packages and whether you are available on my date.",
    corporate: "I would like to enquire about corporate event catering. Please share your options, and what you need to know about my event to give a quote.",
    funeral:   "I would like to enquire about funeral catering. Please contact me as soon as you can so we can discuss the arrangements.",
    party:     "I would like to enquire about party catering (birthday, graduation or other celebration). Please share your options and availability.",
    decor:     "I would like to enquire about decor and event setup. Please tell me what you offer and how we can plan it together.",
    equipment: "I would like to enquire about equipment hire (chafing dishes, serving stands and similar). Please share what is available and the hire terms.",
    freezer:   "I would like to hire your mobile freezer. Please share the availability, rates and delivery options for my area.",
    call:      "I would like to speak to someone about my event. Please call me back when you are free.",
    flyer:     "I saw your flyer and would like to know more about your services.",
    reel:      "I watched your videos on your website and would like to enquire about catering for my event.",
    facebook:  "I came across your Facebook page and would like to enquire about your services."
  };

  var page = (document.body.getAttribute('data-page') || 'Home');

  function greet() {
    var h = new Date().getHours();
    return h < 12 ? 'Good morning' : (h < 18 ? 'Good afternoon' : 'Good evening');
  }
  function compose(body) {
    return greet() + ', ' + CFG.brand + '.\n' + body + '\n\n(Sent from your website, ' + page + ' page)';
  }
  function waURL(text) { return 'https://wa.me/' + CFG.number + '?text=' + encodeURIComponent(text); }
  function keyURL(key) { return waURL(compose(MSG[key] || MSG.general)); }

  /* Every element with data-wa="key" gets its own automatic message.
     data-wa-text="..." can supply a custom sentence (used by the gallery). */
  function wireWA(root) {
    (root || document).querySelectorAll('[data-wa]').forEach(function (el) {
      if (el.__wa) return; el.__wa = true;
      function set() {
        var custom = el.getAttribute('data-wa-text');
        el.href = custom ? waURL(compose(custom)) : keyURL(el.getAttribute('data-wa'));
      }
      set();
      el.target = '_blank'; el.rel = 'noopener noreferrer';
      el.addEventListener('click', set); /* refresh greeting at click time */
    });
  }
  wireWA();

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Loader ---------- */
  function hideLoader() { var l = $('.loader'); if (l) l.classList.add('done'); document.body.classList.add('ready'); }
  window.addEventListener('load', function () { setTimeout(hideLoader, 350); });
  setTimeout(hideLoader, 3000);

  /* ---------- Header, progress bar, drawer ---------- */
  var header = $('.site-header'), bar = $('.progress');
  function onScroll() {
    var y = window.scrollY || 0;
    if (header) header.classList.toggle('scrolled', y > 30);
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    }
    parallax(y);
  }
  var parallaxEls = $$('[data-parallax]');
  function parallax(y) {
    if (reduce) return;
    parallaxEls.forEach(function (el) {
      var host = el.parentElement, r = host.getBoundingClientRect();
      if (r.bottom < -100 || r.top > window.innerHeight + 100) return;
      var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      el.style.transform = 'translate3d(0,' + (p * -60) + 'px,0)';
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  var burger = $('.burger'), drawer = $('.drawer');
  function setDrawer(open) {
    if (!burger || !drawer) return;
    drawer.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) {
    burger.addEventListener('click', function () { setDrawer(!drawer.classList.contains('open')); });
    $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setDrawer(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setDrawer(false); });
  }

  /* ---------- Scroll reveal and counters ---------- */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('in'); io.unobserve(en.target);
      if (en.target.hasAttribute('data-count')) countUp(en.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }) : null;
  $$('.reveal, [data-count]').forEach(function (el) {
    if (io) io.observe(el); else el.classList.add('in');
  });
  /* clipped images can report no visibility, so watch their parent instead */
  $$('.img-reveal').forEach(function (el) {
    var host = el.parentElement;
    if (!io) { el.classList.add('in'); return; }
    var o = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { el.classList.add('in'); o.disconnect(); }
    }, { threshold: 0.15 });
    o.observe(host);
  });
  function countUp(el) {
    var end = parseFloat(el.getAttribute('data-count')), dec = parseInt(el.getAttribute('data-dec') || '0', 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = end.toFixed(dec) + suffix; return; }
    var t0 = performance.now(), dur = 1600;
    (function tick(t) {
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (end * e).toFixed(dec) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }

  /* ---------- 3D tilt on cards, flyer and phones ---------- */
  if (finePointer && !reduce) {
    $$('[data-tilt]').forEach(function (el) {
      var max = parseFloat(el.getAttribute('data-tilt')) || 8;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--rx', ((0.5 - py) * max * 1.4).toFixed(2) + 'deg');
        el.style.setProperty('--ry', ((px - 0.5) * max * 2).toFixed(2) + 'deg');
        el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
      });
    });
    var stack = $('[data-stack]');
    if (stack) {
      var host = stack.parentElement;
      host.addEventListener('pointermove', function (e) {
        var r = host.getBoundingClientRect();
        stack.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 22).toFixed(2) + 'deg');
        stack.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 16).toFixed(2) + 'deg');
      });
      host.addEventListener('pointerleave', function () { stack.style.setProperty('--ry', '0deg'); stack.style.setProperty('--rx', '0deg'); });
    }
    var glow = $('.glow-cursor');
    if (glow) {
      window.addEventListener('pointermove', function (e) {
        glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; glow.classList.add('on');
      });
      document.addEventListener('pointerleave', function () { glow.classList.remove('on'); });
    }
  }

  /* ---------- Gold sparkles (hero) ---------- */
  var cv = $('#sparkles');
  if (cv && !reduce) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), parts = [], visible = true;
    var count = window.innerWidth < 700 ? 22 : 46;
    function size() {
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn(initial) {
      return {
        x: Math.random() * W, y: initial ? Math.random() * H : H + 20,
        r: 1 + Math.random() * 2.6, vy: 0.12 + Math.random() * 0.4, vx: (Math.random() - 0.5) * 0.18,
        tw: Math.random() * Math.PI * 2, sp: 0.01 + Math.random() * 0.03, star: Math.random() < 0.28
      };
    }
    function star(x, y, r, a) {
      ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.fillStyle = '#f6dd96'; ctx.shadowColor = '#f3da93'; ctx.shadowBlur = 12;
      ctx.beginPath();
      for (var i = 0; i < 8; i++) { var rad = i % 2 ? r * 0.22 : r * 3.2, ang = i * Math.PI / 4 - Math.PI / 2; ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    function frame() {
      if (visible) {
        ctx.clearRect(0, 0, W, H);
        parts.forEach(function (p, i) {
          p.y -= p.vy; p.x += p.vx; p.tw += p.sp;
          var a = 0.25 + 0.6 * Math.abs(Math.sin(p.tw));
          if (p.star) star(p.x, p.y, p.r, a);
          else { ctx.globalAlpha = a * 0.8; ctx.fillStyle = '#e6c46a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.7, 0, 6.283); ctx.fill(); }
          if (p.y < -30) parts[i] = spawn(false);
        });
        ctx.globalAlpha = 1;
      }
      requestAnimationFrame(frame);
    }
    size(); for (var i = 0; i < count; i++) parts.push(spawn(true));
    window.addEventListener('resize', size);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(cv);
    frame();
  }

  /* ---------- Lightbox (also offers an automatic WhatsApp message per photo) ---------- */
  var lb = $('.lb'), lbItems = [], lbIdx = 0;
  if (lb) {
    var lbImg = $('.lb__stage img', lb), lbCap = $('.lb__cap', lb), lbWA = $('.lb__wa', lb);
    lbItems = $$('[data-lb]');
    var show = function (i) {
      lbIdx = (i + lbItems.length) % lbItems.length;
      var it = lbItems[lbIdx], cap = it.getAttribute('data-cap') || 'Palie\'s event';
      lbImg.src = it.getAttribute('data-lb'); lbImg.alt = cap; lbCap.textContent = cap;
      lbWA.setAttribute('data-wa-text', 'I saw the photo "' + cap + '" on your website and would like something similar for my event. Please can we talk about it?');
      lbWA.__wa = false; wireWA(lb);
    };
    var open = function (i) { show(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.setAttribute('aria-hidden', 'false'); };
    var close = function () { lb.classList.remove('open'); document.body.style.overflow = ''; lb.setAttribute('aria-hidden', 'true'); };
    window.PaliesLightbox = { open: function (el) { open(lbItems.indexOf(el)); } };
    lbItems.forEach(function (el, i) {
      if (el.closest('.ring3d')) return; /* ring handles its own click so dragging does not open it */
      el.addEventListener('click', function (e) { e.preventDefault(); open(i); });
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); open(i); } });
    });
    $('.lb__x', lb).addEventListener('click', close);
    $('.lb__prev', lb).addEventListener('click', function () { show(lbIdx - 1); });
    $('.lb__next', lb).addEventListener('click', function () { show(lbIdx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb__stage')) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(lbIdx - 1); if (e.key === 'ArrowRight') show(lbIdx + 1);
    });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return; var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) show(lbIdx + (dx < 0 ? 1 : -1)); sx = null;
    });
  }

  /* ---------- 3D gallery ring ---------- */
  var ringEl = $('.ring3d');
  if (ringEl) {
    var rot = $('.ring3d__rot', ringEl), items = $$('.ring3d__item', ringEl), n = items.length, step = 360 / n;
    var angle = 0, vel = 0, R = 400, dragging = false, lastX = 0, moved = 0, auto = true, inView = true, resumeT, target = null, downItem = null;
    function layout() {
      var cw = items[0].offsetWidth; R = Math.round((cw / 2) / Math.tan(Math.PI / n)) + (window.innerWidth < 700 ? 16 : 46);
      items.forEach(function (it, i) { it.style.transform = 'rotateY(' + (i * step) + 'deg) translateZ(' + R + 'px)'; });
    }
    function render() {
      rot.style.transform = 'translateZ(' + (-R) + 'px) rotateY(' + angle.toFixed(3) + 'deg)';
      items.forEach(function (it, i) {
        var rel = (((i * step + angle) % 360) + 540) % 360 - 180, c = Math.max(0, Math.cos(rel * Math.PI / 180));
        it.style.setProperty('--b', (0.28 + 0.72 * c).toFixed(3));
        it.style.setProperty('--cap', c > 0.93 ? '1' : '0');
      });
    }
    function loop() {
      if (inView) {
        if (target !== null) { angle += (target - angle) * 0.12; if (Math.abs(target - angle) < 0.05) { angle = target; target = null; } }
        else if (!dragging) {
          if (Math.abs(vel) > 0.02) { angle += vel; vel *= 0.95; }
          else if (auto && !reduce) angle -= 0.14;
        }
        render();
      }
      requestAnimationFrame(loop);
    }
    function pause() { auto = false; clearTimeout(resumeT); resumeT = setTimeout(function () { auto = true; }, 3500); }
    ringEl.addEventListener('pointerdown', function (e) {
      dragging = true; moved = 0; lastX = e.clientX; vel = 0; target = null; downItem = e.target.closest('.ring3d__item');
      ringEl.classList.add('dragging'); pause();
    });
    window.addEventListener('pointermove', function (e) {
      if (!dragging) return; var dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
      angle += dx * 0.32; vel = dx * 0.32;
    });
    function end() {
      if (!dragging) return; dragging = false; ringEl.classList.remove('dragging'); pause();
      if (moved < 7 && downItem) {
        /* a tap: bring side photos to the front, open the front one */
        var i = items.indexOf(downItem), rel = (((i * step + angle) % 360) + 540) % 360 - 180;
        if (Math.abs(rel) < step / 2 + 4) { if (window.PaliesLightbox) window.PaliesLightbox.open($('[data-lb]', downItem)); }
        else { target = angle - rel; vel = 0; }
      }
      downItem = null;
    }
    window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    function go(dir) {
      pause(); vel = 0; var base = target !== null ? target : angle;
      target = Math.round(base / step) * step + dir * step;
    }
    var prev = $('[data-ring="prev"]'), next = $('[data-ring="next"]');
    if (prev) prev.addEventListener('click', function () { go(1); });
    if (next) next.addEventListener('click', function () { go(-1); });
    window.addEventListener('resize', layout);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { inView = e[0].isIntersecting; }, { rootMargin: '100px' }).observe(ringEl);
    layout(); render(); loop();
  }

  /* ---------- Video reels ---------- */
  $$('.phone video').forEach(function (v) {
    var wrap = v.closest('.phone'), snd = $('[data-sound]', wrap), playBtn = $('[data-play]', wrap);
    function sync() {
      if (snd) snd.querySelector('span').textContent = v.muted ? 'Sound on' : 'Sound off';
      if (playBtn) playBtn.querySelector('span').textContent = v.paused ? 'Play' : 'Pause';
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        if (e[0].isIntersecting && !wrap.__paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
        sync();
      }, { threshold: 0.6 }).observe(v);
    }
    if (snd) snd.addEventListener('click', function () { v.muted = !v.muted; if (!v.muted) v.play().catch(function () {}); sync(); });
    if (playBtn) playBtn.addEventListener('click', function () {
      if (v.paused) { wrap.__paused = false; v.play().catch(function () {}); } else { wrap.__paused = true; v.pause(); } sync();
    });
    v.addEventListener('play', sync); v.addEventListener('pause', sync); sync();
  });

  /* ---------- Floating WhatsApp menu ---------- */
  var fab = $('.wa-fab');
  if (fab) {
    var fbtn = $('.wa-fab__btn', fab), panel = $('.wa-panel', fab), nudge = $('.wa-fab__nudge', fab);
    function setPanel(o) {
      panel.classList.toggle('open', o); fbtn.setAttribute('aria-expanded', o ? 'true' : 'false');
      if (o && nudge) nudge.classList.remove('show');
    }
    fbtn.addEventListener('click', function () { setPanel(!panel.classList.contains('open')); });
    $('.wa-panel__close', fab).addEventListener('click', function () { setPanel(false); });
    document.addEventListener('click', function (e) { if (!fab.contains(e.target)) setPanel(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setPanel(false); });
    var seen = false; try { seen = sessionStorage.getItem('palies-nudge') === '1'; } catch (e) {}
    if (!seen && nudge) setTimeout(function () {
      if (!panel.classList.contains('open')) { nudge.classList.add('show'); try { sessionStorage.setItem('palies-nudge', '1'); } catch (e) {} setTimeout(function () { nudge.classList.remove('show'); }, 6000); }
    }, 9000);
  }

  /* ---------- Enquiry form -> WhatsApp / email ---------- */
  var form = $('#enquiryForm');
  if (form) {
    function val(id) { var el = form.elements[id]; return el ? el.value.trim() : ''; }
    function build() {
      var services = $$('input[name="services"]:checked', form).map(function (c) { return c.value; });
      var lines = ['My name is ' + val('name') + '.', 'Event type: ' + val('event')];
      if (val('date')) lines.push('Event date: ' + val('date'));
      if (val('guests')) lines.push('Number of guests: ' + val('guests'));
      if (val('venue')) lines.push('Venue or area: ' + val('venue'));
      if (services.length) lines.push('Services needed: ' + services.join(', '));
      if (val('phone')) lines.push('Best number to reach me: ' + val('phone'));
      if (val('notes')) lines.push('Extra details: ' + val('notes'));
      lines.push('Please let me know your availability and a quote.');
      return lines.join('\n');
    }
    function valid() {
      var ok = true;
      ['name', 'event'].forEach(function (id) {
        var f = form.elements[id], box = f.closest('.field'), bad = !f.value.trim();
        box.classList.toggle('invalid', bad); if (bad) ok = false;
      });
      return ok;
    }
    var today = new Date(); var iso = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
    if (form.elements.date) form.elements.date.min = iso;
    $$('input, select', form).forEach(function (f) { f.addEventListener('input', function () { f.closest('.field').classList.remove('invalid'); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); if (!valid()) return;
      var url = waURL(compose(build()));
      var w = window.open(url, '_blank', 'noopener'); if (!w) window.location.href = url;
    });
    var mail = $('#sendEmail');
    if (mail) mail.addEventListener('click', function (e) {
      e.preventDefault(); if (!valid()) return;
      window.location.href = 'mailto:' + CFG.email + '?subject=' + encodeURIComponent('Event enquiry: ' + val('event')) + '&body=' + encodeURIComponent(greet() + ', ' + CFG.brand + '.\n\n' + build());
    });
  }

  /* ---------- Services sub-navigation highlight ---------- */
  var sub = $$('.subnav a');
  if (sub.length && 'IntersectionObserver' in window) {
    var map = {}; sub.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { sub.forEach(function (a) { a.classList.remove('on'); }); var a = map[en.target.id]; if (a) { a.classList.add('on'); a.scrollIntoView({ block: 'nearest', inline: 'center' }); } }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) so.observe(s); });
  }

  /* ---------- Flip cards on touch ---------- */
  $$('.flip').forEach(function (f) { f.addEventListener('click', function () { f.classList.toggle('flipped'); }); });

  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
