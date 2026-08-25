/* ==========================================================================
   تِبْيان / Tibyan، site behaviour
   Vanilla JS, no build step, no dependencies. Every module below guards its
   own DOM so a single file can serve every page.
   ========================================================================== */
(function () {
  'use strict';

  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var CFG = window.TIBYAN || {};

  /* =========================================================================
     1. Language, Arabic first, English on demand.
     Text lives in data-ar / data-en attributes so both languages sit side by
     side in the HTML and stay easy to edit.
     ========================================================================= */
  var LANG_KEY = 'tibyan.lang';
  var lang = 'ar';

  function readStoredLang() {
    try { return localStorage.getItem(LANG_KEY); } catch (e) { return null; }
  }
  function storeLang(v) {
    try { localStorage.setItem(LANG_KEY, v); } catch (e) { /* private mode */ }
  }

  function applyLang(next) {
    lang = (next === 'en') ? 'en' : 'ar';
    var html = document.documentElement;
    html.setAttribute('lang', lang);
    html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

    $$('[data-ar]').forEach(function (el) {
      var v = el.getAttribute('data-' + lang);
      if (v !== null) el.textContent = v;
    });
    $$('[data-ar-html]').forEach(function (el) {
      var v = el.getAttribute('data-' + lang + '-html');
      if (v !== null) el.innerHTML = v;
    });
    $$('[data-ar-ph]').forEach(function (el) {
      var v = el.getAttribute('data-' + lang + '-ph');
      if (v !== null) el.setAttribute('placeholder', v);
    });
    $$('[data-ar-aria]').forEach(function (el) {
      var v = el.getAttribute('data-' + lang + '-aria');
      if (v !== null) el.setAttribute('aria-label', v);
    });

    $$('.lang-switch button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    });

    document.dispatchEvent(new CustomEvent('tibyan:lang', { detail: { lang: lang } }));
  }

  function initLang() {
    applyLang(readStoredLang() || 'ar');
    $$('.lang-switch button').forEach(function (b) {
      b.addEventListener('click', function () {
        storeLang(b.dataset.lang);
        applyLang(b.dataset.lang);
      });
    });
  }

  /* Small helpers other modules use for bilingual strings */
  function t(pair) { return pair ? (pair[lang] !== undefined ? pair[lang] : pair.ar) : ''; }
  function cur() { return t(CFG.currency || { ar: 'د.أ', en: 'JOD' }); }
  /* Arabic counts a noun differently at 1, 2, 3-10 and 11+; English just needs a plural s. */
  function sessionCount(n) {
    if (lang !== 'ar') return n + (n === 1 ? ' session' : ' sessions');
    if (n === 1) return 'حصة واحدة';
    if (n === 2) return 'حصتان';
    if (n <= 10) return n + ' حصص';
    return n + ' حصة';
  }
  function money(n) {
    var v = Math.round(n * 100) / 100;
    var s = (v % 1 === 0) ? String(v) : v.toFixed(2);
    return lang === 'ar' ? s + ' ' + cur() : cur() + ' ' + s;
  }

  /* =========================================================================
     2. Header, sticky state + mobile drawer
     ========================================================================= */
  function initHeader() {
    var head = $('.site-head');
    var nav = $('.nav');
    var burger = $('.burger');
    if (!head) return;

    var onScroll = function () { head.classList.toggle('is-stuck', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    if (burger && nav) {
      burger.addEventListener('click', function () {
        var open = nav.classList.toggle('is-open');
        burger.setAttribute('aria-expanded', String(open));
      });
      nav.addEventListener('click', function (e) {
        if (e.target.tagName === 'A') {
          nav.classList.remove('is-open');
          burger.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  /* =========================================================================
     3. Reveal on scroll
     ========================================================================= */
  function initReveal() {
    var items = $$('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) { items.forEach(function (n) { n.classList.add('in'); }); return; }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    items.forEach(function (n) { io.observe(n); });
  }

  /* =========================================================================
     4. Audio player, telawa playlist
     ========================================================================= */
  function initPlayer() {
    var root = $('.player');
    if (!root) return;

    var audio   = new Audio();
    audio.preload = 'metadata';
    var btn     = $('.play-btn', root);
    var titleEl = $('.player__title', root);
    var subEl   = $('.player__sub', root);
    var curEl   = $('.js-cur', root);
    var durEl   = $('.js-dur', root);
    var fill    = $('.seek__fill', root);
    var knob    = $('.seek__knob', root);
    var bar     = $('.seek__bar', root);
    var tracks  = $$('.track', root);
    var idx     = -1;

    function fmt(s) {
      if (!isFinite(s) || s < 0) return '0:00';
      var m = Math.floor(s / 60), r = Math.floor(s % 60);
      return m + ':' + (r < 10 ? '0' : '') + r;
    }

    function paintMeta() {
      if (idx < 0) return;
      var tr = tracks[idx];
      titleEl.setAttribute('data-ar', tr.dataset.ar);
      titleEl.setAttribute('data-en', tr.dataset.en);
      titleEl.textContent = tr.dataset[lang] || tr.dataset.ar;
      subEl.setAttribute('data-ar', tr.dataset.subAr);
      subEl.setAttribute('data-en', tr.dataset.subEn);
      subEl.textContent = tr.dataset[lang === 'ar' ? 'subAr' : 'subEn'] || tr.dataset.subAr;
      tracks.forEach(function (n, i) { n.setAttribute('aria-current', String(i === idx)); });
    }

    function load(i, autoplay) {
      if (i < 0 || i >= tracks.length) return;
      idx = i;
      audio.src = tracks[i].dataset.src;
      paintMeta();
      fill.style.inlineSize = '0%';
      curEl.textContent = '0:00';
      if (autoplay) play();
    }

    function play() {
      var p = audio.play();
      if (p && p.catch) p.catch(function () { root.classList.remove('is-playing'); });
      root.classList.add('is-playing');
    }
    function pause() { audio.pause(); root.classList.remove('is-playing'); }

    btn.addEventListener('click', function () {
      if (idx < 0) { load(0, true); return; }
      if (audio.paused) play(); else pause();
    });

    tracks.forEach(function (n, i) {
      n.addEventListener('click', function () {
        if (i === idx) { audio.paused ? play() : pause(); }
        else load(i, true);
      });
    });

    audio.addEventListener('loadedmetadata', function () { durEl.textContent = fmt(audio.duration); });
    audio.addEventListener('timeupdate', function () {
      if (!audio.duration) return;
      var pct = (audio.currentTime / audio.duration) * 100;
      fill.style.inlineSize = pct + '%';
      knob.style.insetInlineStart = pct + '%';
      curEl.textContent = fmt(audio.currentTime);
    });
    audio.addEventListener('ended', function () {
      if (idx + 1 < tracks.length) load(idx + 1, true); else pause();
    });
    audio.addEventListener('error', function () {
      pause();
      subEl.textContent = lang === 'ar' ? 'تعذّر تشغيل الملف' : 'Could not play this file';
    });

    function seekTo(clientX) {
      var r = bar.getBoundingClientRect();
      var ratio = (clientX - r.left) / r.width;
      if (document.documentElement.dir === 'rtl') ratio = 1 - ratio;
      ratio = Math.min(1, Math.max(0, ratio));
      if (idx < 0) load(0, false);
      if (audio.duration) audio.currentTime = ratio * audio.duration;
    }
    bar.addEventListener('click', function (e) { seekTo(e.clientX); });
    bar.setAttribute('tabindex', '0');
    bar.setAttribute('role', 'slider');
    bar.addEventListener('keydown', function (e) {
      if (!audio.duration) return;
      var step = (e.key === 'ArrowRight' || e.key === 'ArrowUp') ? 5
               : (e.key === 'ArrowLeft' || e.key === 'ArrowDown') ? -5 : 0;
      if (!step) return;
      e.preventDefault();
      audio.currentTime = Math.min(audio.duration, Math.max(0, audio.currentTime + step));
    });

    document.addEventListener('tibyan:lang', paintMeta);
  }

  /* =========================================================================
     5. Media library, filter chips
     ========================================================================= */
  function initFilters() {
    var chips = $$('.chip[data-filter]');
    if (!chips.length) return;
    var items = $$('[data-cat]');

    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
        var f = c.dataset.filter;
        items.forEach(function (n) {
          var show = (f === 'all' || n.dataset.cat === f);
          n.style.display = show ? '' : 'none';
        });
      });
    });
  }

  /* =========================================================================
     6. Video modal
     ========================================================================= */
  function initModal() {
    var modal = $('#videoModal');
    if (!modal) return;
    var frame = $('.modal__frame', modal);
    var soon  = $('.soon', modal);
    var ttl   = $('.modal__hd h3', modal);
    var last  = null;

    function open(btn) {
      last = btn;
      var id = btn.dataset.video || '';
      ttl.textContent = btn.dataset[lang === 'ar' ? 'ar' : 'en'] || btn.dataset.ar || '';
      if (id) {
        frame.style.display = '';
        soon.style.display = 'none';
        frame.innerHTML = '<iframe src="https://www.youtube.com/embed/' + id +
          '?rel=0&autoplay=1" title="video" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      } else {
        frame.style.display = 'none';
        frame.innerHTML = '';
        soon.style.display = 'grid';
      }
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      $('.modal__x', modal).focus();
    }
    function close() {
      modal.classList.remove('is-open');
      frame.innerHTML = '';
      document.body.style.overflow = '';
      if (last) last.focus();
    }

    $$('.vid').forEach(function (b) { b.addEventListener('click', function () { open(b); }); });
    $('.modal__x', modal).addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
    });
  }

  /* =========================================================================
     7. Pricing, session ⇄ monthly toggle on the services page
     ========================================================================= */
  function initBilling() {
    var toggle = $('.bill-toggle');
    if (!toggle) return;
    var btns = $$('button', toggle);
    var groups = $$('[data-bill]');

    function set(kind) {
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.bill === kind)); });
      groups.forEach(function (g) { g.hidden = (g.dataset.bill !== kind); });
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { set(b.dataset.bill); }); });
    set('session');
  }

  /* =========================================================================
     8. Copy to clipboard
     ========================================================================= */
  function initCopy() {
    $$('.copy-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var val = b.dataset.copy || '';
        var done = function () {
          b.classList.add('is-done');
          var label = $('.js-copy-label', b);
          var prevAr = label.getAttribute('data-ar'), prevEn = label.getAttribute('data-en');
          label.textContent = lang === 'ar' ? 'تم النسخ' : 'Copied';
          setTimeout(function () {
            b.classList.remove('is-done');
            label.textContent = lang === 'ar' ? prevAr : prevEn;
          }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(val).then(done, done);
        } else {
          var ta = document.createElement('textarea');
          ta.value = val; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); } catch (e) { /* noop */ }
          document.body.removeChild(ta); done();
        }
      });
    });
  }

  /* =========================================================================
     9. Booking + CliQ payment page
     ========================================================================= */
  function initBooking() {
    var form = $('#bookForm');
    if (!form || !CFG.programs) return;

    var progWrap = $('#progOpts');
    var planWrap = $('#planOpts');
    var state = { program: 'tilawa', plan: 'pack8' };

    /* ---- payment destination, printed from config.js -------------------- */
    function paintPay() {
      var p = CFG.pay;
      if (!p) return;
      var put = function (sel, val, copySel) {
        var el = $(sel); if (el) el.textContent = val;
        if (copySel) { var c = $(copySel); if (c) c.dataset.copy = val; }
      };
      put('#payAlias', p.cliqAlias, '#copyAlias');
      put('#payPhone', p.cliqPhone, '#copyPhone');
      put('#payIban',  p.iban,      '#copyIban');
      put('#payHolder', t(p.holder));
      put('#payBank',   t(p.bank));

    }

    /* ---- rendering ---------------------------------------------------- */
    function progList() { return CFG.programOrder || Object.keys(CFG.programs); }

    function renderPrograms() {
      progWrap.innerHTML = progList().map(function (key) {
        var p = CFG.programs[key];
        var from = p.free ? null : Math.min.apply(null, Object.keys(p.prices).map(function (k) {
          return p.prices[k] / (planById(k) ? planById(k).sessions : 1);
        }));
        return '' +
        '<label class="opt-card">' +
          '<input type="radio" name="program" value="' + key + '"' + (key === state.program ? ' checked' : '') + '>' +
          '<span class="opt-card__in">' +
            '<span class="opt-card__dot"></span>' +
            '<span class="opt-card__body">' +
              '<span class="opt-card__t">' + t(p.name) +
                (p.free ? ' <span class="save-badge">' + (lang === 'ar' ? 'مجانية' : 'Free') + '</span>' : '') +
              '</span>' +
              '<span class="opt-card__d">' + p.minutes + (lang === 'ar' ? ' دقيقة لكل حصة' : ' minutes per session') + '</span>' +
            '</span>' +
            '<span class="opt-card__p">' +
              (p.free
                ? '<span class="amt">0</span><span class="per">' + (lang === 'ar' ? 'بدون رسوم' : 'no charge') + '</span>'
                : '<span class="amt">' + money(from) + '</span><span class="per">' + (lang === 'ar' ? 'للحصة، ابتداءً من' : 'per session, from') + '</span>') +
            '</span>' +
          '</span>' +
        '</label>';
      }).join('');
    }

    function planById(id) {
      for (var i = 0; i < CFG.plans.length; i++) if (CFG.plans[i].id === id) return CFG.plans[i];
      return null;
    }

    function renderPlans() {
      var p = CFG.programs[state.program];

      if (p.free) {
        planWrap.innerHTML = '<div class="note"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.01" stroke-linecap="round"/></svg>' +
          '<p>' + (lang === 'ar'
            ? 'الحصة التعريفية مجانية بالكامل ولا تتطلب أي دفع. أكمل بياناتك أدناه وسنؤكد لك موعدًا خلال ' + CFG.policy.replyHours + ' ساعة.'
            : 'The placement session is completely free and needs no payment. Fill in your details below and we confirm a time within ' + CFG.policy.replyHours + ' hours.') + '</p></div>';
        state.plan = 'single';
        paintSummary();
        return;
      }

      var available = CFG.plans.filter(function (pl) { return p.prices[pl.id] !== undefined; });
      if (!available.some(function (pl) { return pl.id === state.plan; })) state.plan = available[0].id;

      var base = p.prices.single;

      planWrap.innerHTML = available.map(function (pl) {
        var total = p.prices[pl.id];
        var per = total / pl.sessions;
        var save = base ? Math.round((1 - per / base) * 100) : 0;
        var best = (pl.id === 'pack8');
        return '' +
        '<label class="opt-card">' +
          '<input type="radio" name="plan" value="' + pl.id + '"' + (pl.id === state.plan ? ' checked' : '') + '>' +
          '<span class="opt-card__in">' +
            '<span class="opt-card__dot"></span>' +
            '<span class="opt-card__body">' +
              '<span class="opt-card__t">' + t(pl.name) +
                (save > 0 ? ' <span class="save-badge">' + (lang === 'ar' ? 'توفير ' + save + '%' : 'save ' + save + '%') + '</span>' : '') +
                (best ? ' <span class="save-badge" style="background:var(--brand-50);border-color:var(--brand-100);color:var(--brand-700)">' + (lang === 'ar' ? 'الأكثر اختيارًا' : 'most chosen') + '</span>' : '') +
              '</span>' +
              '<span class="opt-card__d">' + t(pl.desc) + '</span>' +
            '</span>' +
            '<span class="opt-card__p">' +
              '<span class="amt">' + money(total) + '</span>' +
              '<span class="per">' + money(per) + (lang === 'ar' ? ' للحصة' : ' / session') + '</span>' +
            '</span>' +
          '</span>' +
        '</label>';
      }).join('');
      paintSummary();
    }

    /* ---- summary ------------------------------------------------------- */
    function paintSummary() {
      var p = CFG.programs[state.program];
      var pl = planById(state.plan) || CFG.plans[0];
      var total = p.free ? 0 : p.prices[state.plan];
      var sessions = p.free ? 1 : pl.sessions;

      $('#sumProgram').textContent = t(p.name);
      $('#sumPlan').textContent = p.free ? (lang === 'ar' ? 'حصة تعريفية واحدة' : 'One placement session') : t(pl.name);
      $('#sumSessions').textContent = sessionCount(sessions);
      $('#sumLength').textContent = p.minutes + (lang === 'ar' ? ' دقيقة' : ' min');
      $('#sumUnit').textContent = p.free ? (lang === 'ar' ? 'مجانًا' : 'Free') : money(total / sessions);
      $('#sumTotal').textContent = p.free ? (lang === 'ar' ? 'مجانًا' : 'Free') : money(total);

      var payBlock = $('#payBlock');
      if (payBlock) payBlock.hidden = !!p.free;
      var refBlock = $('#refBlock');
      if (refBlock) refBlock.hidden = !!p.free;
    }

    /* ---- events -------------------------------------------------------- */
    progWrap.addEventListener('change', function (e) {
      if (e.target.name !== 'program') return;
      state.program = e.target.value;
      renderPlans();
    });
    planWrap.addEventListener('change', function (e) {
      if (e.target.name !== 'plan') return;
      state.plan = e.target.value;
      paintSummary();
    });

    document.addEventListener('tibyan:lang', function () {
      renderPrograms(); renderPlans(); paintPay();
      var r = $('#refCode'); if (r) r.textContent = refCode;
    });

    /* ---- reference code ------------------------------------------------ */
    var refCode = (function () {
      var abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
      for (var i = 0; i < 5; i++) s += abc[Math.floor(Math.random() * abc.length)];
      return 'TB-' + s;
    })();
    var refEl = $('#refCode');
    if (refEl) {
      refEl.textContent = refCode;
      var refCopy = $('#refCopy');
      if (refCopy) refCopy.dataset.copy = refCode;
    }

    /* ---- validation + submit ------------------------------------------ */
    function fail(field, on) {
      var wrap = field.closest('.field');
      if (wrap) wrap.classList.toggle('has-err', on);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      var firstBad = null;

      $$('[data-required]', form).forEach(function (f) {
        var bad = !String(f.value || '').trim();
        if (!bad && f.type === 'email') bad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.value);
        if (!bad && f.dataset.required === 'phone') bad = String(f.value).replace(/\D/g, '').length < 8;
        fail(f, bad);
        if (bad) { ok = false; if (!firstBad) firstBad = f; }
      });

      var agree = $('#agree');
      var agreeWrap = $('#agreeWrap');
      if (agree && !agree.checked) {
        ok = false;
        agreeWrap.classList.add('has-err');
        if (!firstBad) firstBad = agree;
      } else if (agreeWrap) {
        agreeWrap.classList.remove('has-err');
      }

      if (!ok) { if (firstBad) firstBad.focus(); return; }

      /* Beta: nothing is transmitted. Show a confirmation and a WhatsApp
         hand-off so the request actually reaches a human. */
      var p = CFG.programs[state.program];
      var pl = planById(state.plan) || CFG.plans[0];
      var total = p.free ? 0 : p.prices[state.plan];

      $('#doneName').textContent = $('#fName').value.trim();
      $('#doneProgram').textContent = t(p.name);
      $('#donePlan').textContent = p.free ? (lang === 'ar' ? 'حصة تعريفية' : 'Placement session') : t(pl.name);
      $('#doneTotal').textContent = p.free ? (lang === 'ar' ? 'مجانًا' : 'Free') : money(total);
      $('#doneRef').textContent = refCode;

      var msg = (lang === 'ar')
        ? 'السلام عليكم، أرغب بالتسجيل.\nالاسم: ' + $('#fName').value.trim() +
          '\nالبرنامج: ' + t(p.name) +
          '\nالباقة: ' + (p.free ? 'حصة تعريفية' : t(pl.name)) +
          '\nالمبلغ: ' + (p.free ? 'مجانًا' : money(total)) +
          '\nالرمز المرجعي: ' + refCode
        : 'Hello, I would like to register.\nName: ' + $('#fName').value.trim() +
          '\nProgram: ' + t(p.name) +
          '\nPlan: ' + (p.free ? 'Placement session' : t(pl.name)) +
          '\nAmount: ' + (p.free ? 'Free' : money(total)) +
          '\nReference: ' + refCode;

      var wa = $('#doneWhats');
      if (wa) wa.href = 'https://wa.me/' + CFG.contact.whatsapp + '?text=' + encodeURIComponent(msg);

      $('#bookFlow').hidden = true;
      $('#bookDone').hidden = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    $$('[data-required]', form).forEach(function (f) {
      f.addEventListener('input', function () { fail(f, false); });
    });

    paintPay();
    renderPrograms();
    renderPlans();

    /* Deep link: booking.html?program=tahfeez&plan=mo8 */
    var q = new URLSearchParams(location.search);
    if (q.get('program') && CFG.programs[q.get('program')]) {
      state.program = q.get('program');
      renderPrograms();
      renderPlans();
    }
    if (q.get('plan') && planById(q.get('plan'))) {
      var radio = $('#planOpts input[value="' + q.get('plan') + '"]');
      if (radio) { radio.checked = true; state.plan = q.get('plan'); paintSummary(); }
    }
  }

  /* =========================================================================
     10. Contact, one number, written once in config.js
     ========================================================================= */
  function initContact() {
    var c = CFG.contact;
    if (!c) return;

    $$('.js-wa').forEach(function (a) {
      var pre = a.dataset.waText ? '?text=' + encodeURIComponent(a.dataset.waText) : '';
      a.href = 'https://wa.me/' + c.whatsapp + pre;
    });
    $$('.js-wa-num').forEach(function (n) { n.textContent = c.whatsappDisplay; });

    /* The flyer carries no name; if one is added to config it appears here. */
    var who = CFG.instructor && (CFG.instructor.name || CFG.instructor.title);
    $$('.js-teacher').forEach(function (n) {
      if (who) n.textContent = t(who);
    });
  }

  /* =========================================================================
     11. Year stamp
     ========================================================================= */
  function initYear() {
    $$('.js-year').forEach(function (n) { n.textContent = new Date().getFullYear(); });
  }

  /* =========================================================================
     12. The WhatsApp dock
     Injected rather than repeated in five files, so the number and the wording
     only ever live in one place. It is built before initLang() runs, which is
     what paints its two languages in.
     ========================================================================= */
  function initDock() {
    if (document.body.classList.contains('no-dock')) return;
    if ($('.wa-dock')) return;

    var num = (CFG.contact && CFG.contact.whatsapp) || '';
    if (!num) return;

    var a = document.createElement('a');
    a.className = 'wa-dock';
    a.href = 'https://wa.me/' + num;
    a.target = '_blank';
    a.rel = 'noopener';
    a.setAttribute('data-ar-aria', 'راسِلنا على واتساب');
    a.setAttribute('data-en-aria', 'Message us on WhatsApp');
    a.setAttribute('aria-label', 'راسِلنا على واتساب');
    a.innerHTML =
      '<span class="wa-dock__ico">' +
        '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a9.9 9.9 0 0 0-8.5 15L2 22l5.2-1.4A9.9 9.9 0 1 0 12 2Zm5.8 14.1c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1-.4-.1-1-.3-1.8-.6-3-1.3-5-4.4-5.2-4.6-.1-.2-1.2-1.6-1.2-3s.7-2.1 1-2.4c.2-.3.5-.4.7-.4h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.3 0 .5l-.4.6c-.1.1-.3.3-.1.6.1.3.7 1.2 1.5 1.9 1 .9 1.8 1.2 2.1 1.3.3.1.4.1.6-.1l.9-1c.2-.2.4-.2.6-.1l2 1c.2.1.4.2.4.3.1.1.1.6-.1 1.2Z"/></svg>' +
      '</span>' +
      '<span class="wa-dock__txt">' +
        '<span data-ar="راسِل المعلّم" data-en="Message the teacher">راسِل المعلّم</span>' +
        '<small data-ar="الرد عادةً خلال ساعات" data-en="Usually answers within hours">الرد عادةً خلال ساعات</small>' +
      '</span>';

    /* the teacher's name once it is in config */
    var who = CFG.instructor && (CFG.instructor.first || CFG.instructor.name);
    if (who && who.ar) {
      var lbl = a.querySelector('.wa-dock__txt span');
      lbl.setAttribute('data-ar', 'راسِل ' + who.ar);
      lbl.setAttribute('data-en', 'Message ' + (who.en || who.ar));
      lbl.textContent = 'راسِل ' + who.ar;
    }

    document.body.appendChild(a);

    /* appear once the hero is behind you, and stay */
    var on = false;
    function check() {
      var show = window.pageYOffset > 420;
      if (show !== on) { on = show; a.classList.toggle('is-on', show); }
    }
    check();
    window.addEventListener('scroll', check, { passive: true });
  }

  /* =========================================================================
     13. The introduction video
     The placeholder stays until the file actually loads, so a missing video
     never leaves a black rectangle on the page.
     ========================================================================= */
  function initIntro() {
    var box = $('.introvid');
    if (!box) return;
    var v = box.querySelector('video');
    if (!v) return;

    var cfg = CFG.intro || {};
    if (cfg.poster) v.setAttribute('poster', cfg.poster);
    if (!cfg.src) return;

    v.addEventListener('loadeddata', function () { box.classList.add('has-video'); });
    v.addEventListener('error', function () { box.classList.remove('has-video'); });

    var s = document.createElement('source');
    s.src = cfg.src;
    s.type = 'video/mp4';
    s.addEventListener('error', function () { box.classList.remove('has-video'); });
    v.appendChild(s);
    v.load();
  }

  /* =========================================================================
     14. Progress over time
     A small line chart drawn from config. One unit on one axis, one line per
     student, and the lines draw themselves in when the card scrolls up.
     ========================================================================= */
  function initGrowth() {
    var host = $('.js-chart');
    if (!host) return;
    var g = CFG.growth;
    if (!g || !g.series || !g.series.length) return;

    var W = 760, H = 280;
    var padL = 40, padR = 14, padT = 16, padB = 34;
    var n = g.months || g.series[0].points.length;

    var max = 0;
    g.series.forEach(function (s) {
      s.points.forEach(function (p) { if (p > max) max = p; });
    });
    max = Math.ceil(max / 10) * 10 || 10;

    var x = function (i) { return padL + (i * (W - padL - padR)) / (n - 1); };
    var y = function (v) { return H - padB - (v / max) * (H - padT - padB); };

    var svg = ['<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-hidden="true">'];

    /* four horizontal rules and their values */
    for (var r = 0; r <= 4; r++) {
      var val = (max / 4) * r;
      var yy = y(val);
      svg.push('<line class="axis" x1="' + padL + '" y1="' + yy + '" x2="' + (W - padR) + '" y2="' + yy + '"/>');
      svg.push('<text class="lbl" x="' + (padL - 8) + '" y="' + (yy + 4) + '" text-anchor="end">' + Math.round(val) + '</text>');
    }
    /* month numbers */
    for (var i = 0; i < n; i++) {
      svg.push('<text class="lbl" x="' + x(i) + '" y="' + (H - padB + 20) + '" text-anchor="middle">' + (i + 1) + '</text>');
    }
    /* one line per student */
    g.series.forEach(function (s, si) {
      var d = s.points.map(function (p, i) { return (i ? 'L' : 'M') + x(i) + ' ' + y(p); }).join(' ');
      svg.push('<path class="ln' + (si ? ' d' + (si + 1) : '') + '" d="' + d + '" stroke="' + s.color + '"/>');
      var last = s.points.length - 1;
      svg.push('<circle class="dot" cx="' + x(last) + '" cy="' + y(s.points[last]) + '" r="4.5" fill="' + s.color + '"/>');
    });
    svg.push('</svg>');
    host.innerHTML = svg.join('');

    /* each line needs its own length before it can draw itself in */
    $$('.ln', host).forEach(function (p) {
      p.style.setProperty('--len', p.getTotalLength());
    });

    /* legend */
    var leg = $('.js-legend');
    function paintLegend() {
      if (!leg) return;
      leg.innerHTML = g.series.map(function (s) {
        return '<span><i style="background:' + s.color + '"></i>' + t(s.label) + '</span>';
      }).join('');
    }
    paintLegend();

    /* axis caption and the "illustrative" notice */
    function paintMeta() {
      var cap = $('.js-chart-unit');
      if (cap) cap.textContent = t(g.unit);
      paintLegend();
    }
    paintMeta();
    document.addEventListener('tibyan:lang', paintMeta);

    if (!g.sample) $$('[data-sample]').forEach(function (el) { el.hidden = true; });
  }

  /* =========================================================================
     15. Parent screenshots
     Each frame probes for its file. Present, it shows; missing, the drop-in
     placeholder stays put with the file name it is waiting for.
     ========================================================================= */
  function initShots() {
    $$('.shot[data-img]').forEach(function (box) {
      var src = box.getAttribute('data-img');
      if (!src) return;
      var probe = new Image();
      probe.onload = function () {
        var img = document.createElement('img');
        img.src = src;
        img.alt = '';
        img.loading = 'lazy';
        box.insertBefore(img, box.firstChild);
        box.classList.add('has-img');
      };
      probe.src = src;
    });
  }

  /* ---- boot -------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    initDock();
    initLang();
    document.addEventListener('tibyan:lang', initContact);
    initHeader();
    initReveal();
    initPlayer();
    initFilters();
    initModal();
    initBilling();
    initCopy();
    initBooking();
    initContact();
    initIntro();
    initGrowth();
    initShots();
    initYear();
  });
})();
