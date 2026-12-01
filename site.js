/* Shared site behavior: theme toggle, live clock, mobile menu. */
(function () {
  'use strict';

  var root = document.documentElement;

  function applyTheme(theme, persist) {
    if (theme === 'dark') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
    if (persist) {
      try { localStorage.setItem('theme', theme); } catch (e) {}
    }
    var isDark = theme === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    });
  }

  // Apply saved theme early (also duplicated as inline head script to avoid flash).
  try {
    var saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') applyTheme(saved, false);
  } catch (e) {}

  function toggleTheme(event) {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var canVT = typeof document.startViewTransition === 'function' && !prefersReduced;

    if (canVT) {
      var x = window.innerWidth / 2;
      var y = window.innerHeight / 2;
      var source = event && (event.currentTarget || event.target);
      if (source && source.getBoundingClientRect) {
        var rect = source.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      } else if (event && typeof event.clientX === 'number') {
        x = event.clientX;
        y = event.clientY;
      }
      var maxX = Math.max(x, window.innerWidth - x);
      var maxY = Math.max(y, window.innerHeight - y);
      var radius = Math.hypot(maxX, maxY);
      root.style.setProperty('--theme-x', x + 'px');
      root.style.setProperty('--theme-y', y + 'px');
      root.style.setProperty('--theme-r', radius + 'px');

      root.classList.add('theme-vt');
      var transition = document.startViewTransition(function () {
        applyTheme(next, true);
      });
      transition.finished.finally(function () {
        root.classList.remove('theme-vt');
        root.style.removeProperty('--theme-x');
        root.style.removeProperty('--theme-y');
        root.style.removeProperty('--theme-r');
      });
      return;
    }

    root.classList.add('theme-transition');
    applyTheme(next, true);
    window.setTimeout(function () { root.classList.remove('theme-transition'); }, 500);
  }

  function initThemeToggles() {
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', toggleTheme);
    });
    applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);
  }

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function updateClocks() {
    var now = new Date();
    var text = pad(now.getHours()) + ':' + pad(now.getMinutes());
    document.querySelectorAll('[data-clock]').forEach(function (el) {
      el.textContent = text;
      if (el.tagName === 'TIME') el.setAttribute('datetime', now.toISOString());
    });
  }

  function initClock() {
    if (!document.querySelector('[data-clock]')) return;
    updateClocks();
    var ms = (60 - new Date().getSeconds()) * 1000 - new Date().getMilliseconds();
    window.setTimeout(function () {
      updateClocks();
      window.setInterval(updateClocks, 60000);
    }, Math.max(0, ms));
  }

  function initMenu() {
    var menu = document.querySelector('[data-site-menu]');
    var openBtn = document.querySelector('[data-menu-open]');
    var closeBtn = document.querySelector('[data-menu-close]');
    if (!menu || !openBtn) return;
    var lastFocus = null;

    function setOrigin(fromEl) {
      var x = window.innerWidth - 40;
      var y = 24;
      if (fromEl && fromEl.getBoundingClientRect) {
        var r = fromEl.getBoundingClientRect();
        x = r.left + r.width / 2;
        y = r.top + r.height / 2;
      }
      var maxX = Math.max(x, window.innerWidth - x);
      var maxY = Math.max(y, window.innerHeight - y);
      menu.style.setProperty('--menu-x', x + 'px');
      menu.style.setProperty('--menu-y', y + 'px');
      menu.style.setProperty('--menu-r', Math.hypot(maxX, maxY) + 'px');
    }

    function open() {
      lastFocus = document.activeElement;
      setOrigin(openBtn);
      menu.classList.add('is-open');
      menu.setAttribute('aria-hidden', 'false');
      openBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      (closeBtn || menu.querySelector('a,button')).focus();
    }
    function close() {
      if (!menu.classList.contains('is-open')) return;
      setOrigin(openBtn);
      menu.classList.add('is-closing');
      menu.classList.remove('is-open');
      menu.setAttribute('aria-hidden', 'true');
      openBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      var done = function () {
        menu.classList.remove('is-closing');
        menu.removeEventListener('transitionend', onEnd);
      };
      var onEnd = function (e) { if (e.target === menu) done(); };
      menu.addEventListener('transitionend', onEnd);
      window.setTimeout(done, 500);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    openBtn.addEventListener('click', function () {
      menu.classList.contains('is-open') ? close() : open();
    });
    if (closeBtn) closeBtn.addEventListener('click', close);
    menu.addEventListener('click', function (e) { if (e.target === menu) close(); });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
  }

  function init() {
    initThemeToggles();
    initClock();
    initMenu();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
