/* Secondary-page interactions: reveals, filters, gallery lightbox, footer clock. */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function revealOnLoad(selector) {
    var nodes = Array.prototype.slice.call(document.querySelectorAll(selector));
    if (!nodes.length) return;
    if (reduce) {
      nodes.forEach(function (n) { n.classList.add('is-revealed'); });
      return;
    }
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        nodes.forEach(function (n) { n.classList.add('is-revealed'); });
      });
    });
  }

  function revealOnScroll(selector) {
    var nodes = Array.prototype.slice.call(document.querySelectorAll(selector));
    if (!nodes.length) return;
    nodes.forEach(function (card, i) { card.style.setProperty('--reveal-delay', (i % 8) * 45 + 'ms'); });
    if (reduce || !window.IntersectionObserver) {
      nodes.forEach(function (n) { n.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    nodes.forEach(function (n) { io.observe(n); });
  }

  function initFilters() {
    var pills = Array.prototype.slice.call(document.querySelectorAll('.filters .pill'));
    if (!pills.length) return;
    var listRows = Array.prototype.slice.call(document.querySelectorAll('.list-row'));
    var states = Array.prototype.slice.call(document.querySelectorAll('.projects--grid')).map(function (grid) {
      var variant = grid.classList.contains('grid--desktop') ? 'desktop'
        : grid.classList.contains('grid--tablet') ? 'tablet' : 'mobile';
      var original = Array.prototype.slice.call(grid.querySelectorAll('.project-card')).map(function (card, i) {
        return { card: card, parent: card.parentNode, index: i };
      });
      var filtered = document.createElement('div');
      filtered.className = 'projects projects--filtered grid--' + variant;
      grid.parentNode.insertBefore(filtered, grid.nextSibling);
      return { grid: grid, filtered: filtered, original: original };
    });

    function clearAnimation(card) {
      card.style.removeProperty('opacity');
      card.style.removeProperty('transform');
      card.style.removeProperty('will-change');
      card.classList.remove('is-filtering');
    }

    function reset() {
      states.forEach(function (state) {
        state.original.slice().sort(function (a, b) { return a.index - b.index; }).forEach(function (item) {
          clearAnimation(item.card);
          item.card.classList.add('is-visible');
          item.parent.appendChild(item.card);
        });
        state.filtered.classList.remove('is-active');
        state.filtered.innerHTML = '';
        state.grid.classList.remove('is-filtered-out');
      });
    }

    function animateIn(card, delay) {
      clearAnimation(card);
      card.classList.remove('is-visible');
      card.style.opacity = '0.001';
      card.style.transform = 'translateY(32px)';
      card.style.willChange = 'transform';
      card.style.transitionDelay = delay + 'ms';
      requestAnimationFrame(function () {
        card.classList.add('is-filtering', 'is-visible');
        requestAnimationFrame(function () {
          card.style.removeProperty('opacity');
          card.style.removeProperty('transform');
          card.style.removeProperty('will-change');
          card.style.removeProperty('transition-delay');
        });
      });
    }

    pills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        var filter = pill.getAttribute('data-filter');
        pills.forEach(function (p) { p.classList.toggle('is-active', p === pill); });
        reset();

        if (filter !== 'all') {
          states.forEach(function (state) {
            var matching = state.original.filter(function (item) {
              var match = (item.card.getAttribute('href') || '').match(/\/work\/([^/]+)\/?$/);
              var slug = match ? match[1] : '';
              return item.card.getAttribute('data-category') === filter && !!slug;
            }).sort(function (a, b) {
              var sa = (a.card.getAttribute('href').match(/\/work\/([^/]+)\/?$/) || [])[1];
              var sb = (b.card.getAttribute('href').match(/\/work\/([^/]+)\/?$/) || [])[1];
              return (state.original.indexOf(a) - state.original.indexOf(b));
            });
            matching.forEach(function (item, i) {
              state.filtered.appendChild(item.card);
              if (reduce) item.card.classList.add('is-visible');
              else animateIn(item.card, i * 45);
            });
            state.grid.classList.add('is-filtered-out');
            state.filtered.classList.add('is-active');
          });
        }

        listRows.forEach(function (row) {
          var show = filter === 'all' || row.getAttribute('data-category') === filter;
          row.hidden = !show;
          clearAnimation(row);
          if (show && !reduce) animateIn(row, 0);
        });
      });
    });
  }

  function initLightbox() {
    var places = Array.prototype.slice.call(document.querySelectorAll('.bend-gallery__ph'));
    if (!places.length) return;
    var groups = Array.prototype.slice.call(document.querySelectorAll('.bend-gallery__item'));
    var captions = groups.map(function (group) {
      var cap = group.querySelector('.bend-gallery__cap span');
      return cap ? cap.textContent.trim() : 'Frame';
    });
    var sources = places.map(function (place) {
      var img = place.querySelector('img');
      return {
        src: img.getAttribute('src'),
        srcset: img.getAttribute('srcset'),
        sizes: img.getAttribute('sizes'),
        alt: img.getAttribute('alt') || ''
      };
    });

    var box = document.createElement('div');
    box.className = 'bend-lb';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML = [
      '<style>',
      '.bend-lb .rail{display:flex;flex-direction:row;gap:6px;overflow-x:auto;overflow-y:hidden;padding:12px 12px 0;scrollbar-width:none}',
      '.bend-lb .rail>:first-child{margin-left:auto}.bend-lb .rail>:last-child{margin-right:auto}',
      '.bend-lb .rail::-webkit-scrollbar{display:none}',
      '.bend-lb .th{flex:none;width:48px;aspect-ratio:4/5;padding:0;border:0;background:none;cursor:pointer;opacity:.35;transition:opacity .3s cubic-bezier(.22,1,.36,1)}',
      '.bend-lb .th:hover,.bend-lb .th[aria-current="true"]{opacity:1}',
      '.bend-lb .th img{width:100%;height:100%;object-fit:cover;display:block}',
      '.bend-lb button:focus-visible{outline:2px solid currentColor;outline-offset:3px}',
      '@keyframes bend-lb-in{from{opacity:0;transform:scale(.985)}to{opacity:1;transform:none}}',
      '@media(max-width:809px){.bend-lb .th{width:40px}}',
      '</style>',
      '<div class="bend-lb__top"><span><span class="bend-lb__count"></span><span class="bend-lb__caption"></span></span><button class="bend-lb__close" type="button">Close</button></div>',
      '<div class="bend-lb__stage"><img alt=""></div>',
      '<div class="bend-lb__rail" aria-label="All frames"></div>'
    ].join('');
    document.body.appendChild(box);

    var count = box.querySelector('.bend-lb__count');
    var caption = box.querySelector('.bend-lb__caption');
    var stageImage = box.querySelector('.bend-lb__stage img');
    var closeButton = box.querySelector('.bend-lb__close');
    var rail = box.querySelector('.bend-lb__rail');
    var current = 0;
    var lastFocus = null;

    sources.forEach(function (source, i) {
      var button = document.createElement('button');
      button.className = 'th';
      button.type = 'button';
      button.setAttribute('aria-current', i === 0 ? 'true' : 'false');
      button.setAttribute('aria-label', 'Show ' + captions[i]);
      var thumb = document.createElement('img');
      thumb.src = source.src;
      thumb.alt = '';
      thumb.loading = 'lazy';
      thumb.decoding = 'async';
      button.appendChild(thumb);
      button.addEventListener('click', function () { show(i); });
      rail.appendChild(button);
    });

    function show(index) {
      current = index;
      var source = sources[index];
      stageImage.removeAttribute('srcset');
      stageImage.removeAttribute('sizes');
      stageImage.src = source.src;
      if (source.srcset) stageImage.setAttribute('srcset', source.srcset);
      if (source.sizes) stageImage.setAttribute('sizes', '100vw');
      stageImage.alt = source.alt;
      count.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(places.length).padStart(2, '0');
      caption.textContent = captions[index];
      box.setAttribute('aria-label', captions[index] + ', ' + (index + 1) + ' of ' + places.length);
      stageImage.style.animation = 'none';
      void stageImage.offsetWidth;
      stageImage.style.animation = '';
      Array.prototype.forEach.call(rail.children, function (button, i) {
        button.setAttribute('aria-current', i === index ? 'true' : 'false');
      });
    }

    function open(index) {
      lastFocus = document.activeElement;
      show(index);
      box.classList.add('is-open');
      closeButton.focus();
    }

    function close() {
      if (!box.classList.contains('is-open')) return;
      box.classList.remove('is-open');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    places.forEach(function (place, i) {
      place.addEventListener('click', function () { open(i); });
      place.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
      });
    });
    stageImage.addEventListener('click', function (e) {
      if (current < places.length - 1) show(current + 1);
      else close();
    });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    closeButton.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') show((current + 1) % places.length);
      else if (e.key === 'ArrowLeft') show((current - 1 + places.length) % places.length);
    });
  }

  function initClock() {
    var clock = document.querySelector('.footer__clock');
    if (!clock) return;
    clock.textContent = 'Karnataka, India';
  }

  function initForm() {
    var form = document.querySelector('.contact__form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var button = form.querySelector('button');
      button.textContent = 'Sent, thank you';
      button.disabled = false;
    });
  }

  function initFitEmail() {
    var svg = document.querySelector('.footer__fit svg');
    if (!svg) return;
    function go() { window.location.href = 'mailto:nshreenidhi655@gmail.in'; }
    svg.addEventListener('click', go);
    svg.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
    });
  }

  function init() {
    document.documentElement.classList.add('js');
    revealOnLoad('.display');
    revealOnScroll('.project-card, .list-row, .bend-gallery__item');
    initFilters();
    initLightbox();
    initClock();
    initForm();
    initFitEmail();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
