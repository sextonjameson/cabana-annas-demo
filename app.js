/* Cabana Anna's — website concept by Supire AI. Vanilla JS, no dependencies. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var body = document.body;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------ Header state on scroll */
  var header = document.querySelector('[data-header]');
  var actionBar = document.querySelector('[data-action-bar]');
  var hero = document.querySelector('.hero, [data-hero]');

  function onScrollState() {
    var y = window.pageYOffset || doc.scrollTop;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (actionBar) {
      var threshold = hero ? hero.offsetHeight * 0.6 : 200;
      var nearBottom = (window.innerHeight + y) >= (doc.scrollHeight - 40);
      actionBar.classList.toggle('is-visible', y > threshold && !nearBottom);
    }
  }

  /* ------------------------------------------------ Mobile menu */
  var toggle = document.querySelector('[data-menu-toggle]');
  var menu = document.querySelector('[data-mobile-menu]');
  var lastFocus = null;

  function setMenu(open) {
    if (!toggle || !menu) return;
    body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.querySelector('.menu-toggle-label').textContent = open ? 'Close' : 'Menu';
    if (open) {
      menu.removeAttribute('hidden');
      lastFocus = document.activeElement;
      body.style.overflow = 'hidden';
      var first = menu.querySelector('a');
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
    } else {
      body.style.overflow = '';
      menu.setAttribute('hidden', '');
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(!body.classList.contains('menu-open'));
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && body.classList.contains('menu-open')) setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1180 && body.classList.contains('menu-open')) setMenu(false);
    });
  }

  /* ------------------------------------------------ Reveal on scroll */
  var reveals = [].slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ------------------------------------------------ Parallax */
  var parallaxEls = [].slice.call(document.querySelectorAll('[data-parallax]'));
  var ticking = false;

  function updateParallax() {
    ticking = false;
    if (reduceMotion.matches) return;
    var vh = window.innerHeight;
    parallaxEls.forEach(function (el) {
      var host = el.parentElement;
      var rect = host.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > vh + 100) return;
      var speed = parseFloat(el.getAttribute('data-parallax')) || 0.2;
      // progress: -1 (below viewport) .. 1 (above viewport)
      var center = rect.top + rect.height / 2;
      var offset = (center - vh / 2) * speed * -0.35;
      el.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
    });
  }

  function onScroll() {
    onScrollState();
    if (!ticking && parallaxEls.length) {
      ticking = true;
      window.requestAnimationFrame(updateParallax);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScrollState();
  updateParallax();

  /* ------------------------------------------------ Menu page: tabs + scrollspy */
  var tabsNav = document.querySelector('[data-menu-tabs]');
  if (tabsNav) {
    var tabs = [].slice.call(tabsNav.querySelectorAll('[data-tab]'));
    var sections = tabs.map(function (t) { return document.querySelector(t.getAttribute('href')); });
    var scroller = tabsNav.querySelector('.menu-tabs-inner');
    var current = null;

    function activate(i) {
      if (current === i) return;
      current = i;
      tabs.forEach(function (t, j) {
        t.classList.toggle('is-active', j === i);
        if (j === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
      });
      var tab = tabs[i];
      if (tab && scroller && scroller.scrollWidth > scroller.clientWidth) {
        var left = tab.offsetLeft - (scroller.clientWidth - tab.offsetWidth) / 2;
        scroller.scrollTo({ left: left, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      }
    }

    function spy() {
      var line = (header ? header.offsetHeight : 80) + tabsNav.offsetHeight + 120;
      var idx = -1;
      sections.forEach(function (s, i) {
        if (s && s.getBoundingClientRect().top - line <= 0) idx = i;
      });
      if (idx === -1) {
        if (current !== null) {
          current = null;
          tabs.forEach(function (t) { t.classList.remove('is-active'); t.removeAttribute('aria-current'); });
        }
        return;
      }
      activate(idx);
    }
    window.addEventListener('scroll', spy, { passive: true });
    spy();

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function (e) {
        var target = sections[i];
        if (!target) return;
        e.preventDefault();
        var offset = (header ? header.offsetHeight : 80) + tabsNav.offsetHeight + 8;
        var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: top, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
        if (history.replaceState) history.replaceState(null, '', t.getAttribute('href'));
        activate(i);
      });
    });
  }

  /* ------------------------------------------------ Menu page: feature photo follows hovered dish */
  [].slice.call(document.querySelectorAll('.menu-section')).forEach(function (section) {
    var img = section.querySelector('[data-feature-img]');
    if (!img) return;
    var rows = [].slice.call(section.querySelectorAll('[data-feature]'));
    var swapTimer = null;
    function show(row) {
      var src = row.getAttribute('data-feature');
      rows.forEach(function (r) { r.classList.toggle('is-active', r === row); });
      if (img.getAttribute('src') === src) return;
      clearTimeout(swapTimer);
      img.classList.add('is-swapping');
      swapTimer = setTimeout(function () {
        img.setAttribute('src', src);
        img.setAttribute('alt', row.getAttribute('data-feature-alt') || '');
        img.classList.remove('is-swapping');
      }, reduceMotion.matches ? 0 : 220);
    }
    rows.forEach(function (row) {
      row.addEventListener('mouseenter', function () { show(row); });
      row.addEventListener('focus', function () { show(row); });
    });
  });

  /* ------------------------------------------------ Demo forms: never send anything */
  [].slice.call(document.querySelectorAll('[data-demo-form]')).forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;
      [].slice.call(form.querySelectorAll('[required]')).forEach(function (input) {
        var ok = input.type === 'checkbox' ? input.checked : input.value.trim() !== '' && input.checkValidity();
        input.classList.toggle('is-invalid', !ok);
        if (!ok && valid) { valid = false; input.focus(); }
      });
      if (!valid) return;
      var thanks = form.querySelector('.form-thanks');
      form.classList.add('is-sent');
      if (thanks) {
        thanks.hidden = false;
        thanks.setAttribute('tabindex', '-1');
        thanks.focus({ preventScroll: true });
      }
      form.reset();
    });
    form.addEventListener('input', function (e) {
      if (e.target.classList) e.target.classList.remove('is-invalid');
    });
  });
})();
