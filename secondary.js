/* Secondary-page interactions: reveals, filters, gallery lightbox, footer clock. */
(function () {
  'use strict';

  // Short, frame-specific notes for the enlarged gallery view.
  var photoDescriptions = {
    '/images/adiyogi-statue-bw.jpg': 'Stone and sky meet in a quiet study of stillness.',
    '/images/adiyogi-statue-sky.jpg': 'A monumental face looks out beneath an unbroken blue.',
    '/images/adiyogi-statue-wide.jpg': 'The vast sky gives the seated figure room to breathe.',
    '/images/amber-horizon-tree.jpg': 'A lone tree dissolves into the last amber light.',
    '/images/bare-branches-blue-sky.jpg': 'Fine winter branches draw a dark map across blue.',
    '/images/bare-tree-dusk.jpg': 'A spare tree stands between dusk and the fading day.',
    '/images/bare-tree-mist-bw.jpg': 'A solitary tree rises softly through a veil of grey.',
    '/images/blue-morpho/bird-in-bare-branches.jpg': 'A small bird pauses among the delicate bare twigs.',
    '/images/blue-morpho/bird-in-flight-wire.jpg': 'A bird crosses the open sky above taut power lines.',
    '/images/blue-morpho/bird-on-wire-blue-sky.jpg': 'One bird rests on a wire in a field of clear blue.',
    '/images/blue-morpho/bird-on-wire-clouds.jpg': 'A quiet perch cuts across the bright, clouded sky.',
    '/images/blue-morpho/blue-sky-field-clouds.jpg': 'Clouds drift above a green field beneath a vivid sky.',
    '/images/blue-morpho/golden-pillar-blue-sky.jpg': 'A slender golden pillar lifts against the blue.',
    '/images/blue-morpho/mountain-horizon-bus-window.jpg': 'A passing mountain seen from the tilted frame of a bus.',
    '/images/blue-morpho/papaya-crown-halo.jpg': 'A papaya crown catches the sun like a small halo.',
    '/images/blue-morpho/papaya-silhouette-glow.jpg': 'The papaya tree becomes a dark mark against the sun.',
    '/images/blue-morpho/papaya-tree-blue-sky.jpg': 'A papaya tree reaches into a clean, open blue.',
    '/images/blue-morpho/papaya-tree-sunburst.jpg': 'Light gathers at the crown of a papaya tree.',
    '/images/blue-morpho/red-gopuram-tower.jpg': 'A red temple tower rises tier by tier into daylight.',
    '/images/blue-morpho/saffron-flag-blue-sky.jpg': 'A saffron flag flickers at the end of a slender pole.',
    '/images/blue-morpho/tall-forest-tree-sky.jpg': 'A high canopy opens onto scraps of blue sky.',
    '/images/blue-morpho/temple-courtyard-palm.jpg': 'A palm and temple roofs share the sunlit courtyard.',
    '/images/blue-morpho/temple-side-pavilion.jpg': 'Red roofs and white walls gather around the pavilion.',
    '/images/blue-morpho/treetop-canopy-clouds.jpg': 'A treetop frames a sky full of passing clouds.',
    '/images/building-alley-bw.jpg': 'A narrow monochrome passage pulls the eye toward light.',
    '/images/carved-temple-tower-bw.jpg': 'Carved stone tiers rise in a quiet monochrome study.',
    '/images/carved-temple-tower-color.jpg': 'Weathered temple carvings stack against the open sky.',
    '/images/carved-temple-tower-mono.jpg': 'Ancient stonework emerges in soft black and white.',
    '/images/carved-temple-tower-sky.jpg': 'The temple tower climbs into a pale, spacious sky.',
    '/images/corridor-sky-frames.jpg': 'A corridor of windows turns the distant sky into a picture.',
    '/images/dark-canopy-sunset.jpg': 'A dark canopy shelters the thin glow of evening.',
    '/images/distant-temple-gopuram.jpg': 'A far temple tower appears between trees and sky.',
    '/images/dragonfly-on-leaf.jpg': 'A dragonfly holds still above a soft green field.',
    '/images/dusk-cloud-silhouette.jpg': 'Tree silhouettes anchor a cloud brushed with dusk.',
    '/images/golden-temple-dusk.jpg': 'A temple roof catches the last cool light of evening.',
    '/images/golden-temple-framed.jpg': 'The temple tower is held in a natural frame of branches.',
    '/images/golden-temple-gopuram.jpg': 'A carved gopuram glows warmly above the temple wall.',
    '/images/green-leaves-macro.jpg': 'Fresh leaves overlap in a close study of green.',
    '/images/highway-gantry-dusk.jpg': 'An empty road sign hangs above the fading horizon.',
    '/images/highway-palms-dusk.jpg': 'Roadside palms and lamps settle into a peach evening.',
    '/images/leafy-canopy-blue-sky.jpg': 'Leaves edge the blue sky like a loose, living frame.',
    '/images/lone-palm-tree.jpg': 'A single palm rises cleanly into the bright sky.',
    '/images/macaque-mother-baby.jpg': 'A macaque holds her young close above the distant hills.',
    '/images/mysore-palace-night.jpg': 'Mysore Palace shines like a lantern against the night.',
    '/images/orange-kitten-peeking.jpg': 'An orange kitten peeks out from its shadowed hideaway.',
    '/images/orange-sunset-skyline.jpg': 'A bright orange horizon rests behind the low city line.',
    '/images/palm-silhouettes-dusk.jpg': 'Palm silhouettes stand beneath a clouded twilight sky.',
    '/images/palm-stump-blue-sky.jpg': 'A cut palm trunk points toward a wide blue sky.',
    '/images/palm-stump-closeup.jpg': 'A weathered palm stump becomes a rough vertical sculpture.',
    '/images/palm-stump-sculpture-quote.jpg': 'The carved stump carries its words into the open sky.',
    '/images/powerlines-sunset.jpg': 'Power lines lead the eye across a quiet sunset.',
    '/images/silhouette-portrait-sunset.jpg': 'A still figure faces the last light of the day.',
    '/images/soft-animals-kitten-front.jpeg': 'A white kitten meets the lens with a clear, curious gaze.',
    '/images/soft-animals-kitten-profile.jpeg': 'A small white kitten leans forward from its perch.',
    '/images/soft-animals-tabby-bw.jpeg': 'A tabby sits among stones in a gentle monochrome portrait.',
    '/images/soft-animals-tabby-colour.jpeg': 'A tabby pauses in a patchwork of shade and garden green.',
    '/images/solar-lamp-dusk.jpg': 'A solitary solar lamp glows against the dusky sky.',
    '/images/spotted-cat-bw.jpg': 'A spotted cat sits alert in a grainy monochrome frame.',
    '/images/spotted-cat-color.jpg': 'A spotted cat watches quietly from the garden path.',
    '/images/stone-temple-monochrome.jpg': 'A stone temple rests in pale, timeless light.',
    '/images/tabby-cat-closeup-bw.jpg': 'A close, watchful gaze fills the monochrome frame.',
    '/images/tall-tree-twilight.jpg': 'A tall tree darkens as twilight gathers around it.',
    '/images/vintage-motorcycle-bw.jpg': 'A vintage motorcycle rests in sculpted bands of light.',
    '/images/watch-dial-macro.jpg': 'Fine marks circle the watch face, holding a small measure of time.',
    '/images/water-temple-bw.jpg': 'A temple reflects in still water beneath a pale sky.',
    '/images/white-kitten-portrait.jpg': 'A white kitten peeks forward from a warm, dark nook.',
    '/images/white-wildflower-closeup.jpg': 'A small white bloom opens among the soft greens.',
    '/images/white-wildflower-meadow.jpg': 'White wildflowers rise lightly above the meadow grass.',
    '/images/white-wildflower-stem.jpg': 'A single white flower balances on its slender stem.',
    '/images/yellow-truck-rainbow.jpg': 'A yellow truck carries a bright splash of color down the road.',
    '/images/misc-m-001.jpg': 'A dragonfly hovers over the green hush of a field.',
    '/images/misc-m-002.jpg': 'A white water lily opens above a bed of dark leaves.',
    '/images/misc-m-003.jpg': 'Two ginger kittens lean together in a cardboard nest.',
    '/images/misc-m-004.jpg': 'A red filament form floats alone in the darkness.',
    '/images/misc-m-005.jpg': 'A tangle of red light gathers into a quiet, sculptural bloom.',
    '/images/misc-m-006.jpg': 'Night gathers around a small pool of city lights.',
    '/images/misc-m-007.jpg': 'A utility pole stands against the last pale band of day.',
    '/images/misc-m-008.jpg': 'Power lines travel into a broad, fading sunset.',
    '/images/misc-m-009.jpg': 'A leafy branch traces the warm evening sky.',
    '/images/misc-m-010.jpg': 'Leaves turn to fine silhouettes against a rose dusk.',
    '/images/misc-m-011.jpg': 'Two trees hold the orange edge of the setting sun.',
    '/images/misc-m-012.jpg': 'Bare branches soften into the last light of evening.',
    '/images/misc-m-013.jpg': 'An orange flower lifts from the shaded garden.',
    '/images/misc-m-014.jpg': 'A sunlit bloom brightens the quiet tangle of the garden.',
    '/images/misc-m-015.jpg': 'Golden petals open wide among the leaves.',
    '/images/misc-m-016.jpg': 'Two palms stand in a spare monochrome sky.',
    '/images/misc-m-017.jpg': 'A close orange bloom reveals its delicate center.',
    '/images/misc-m-018.jpg': 'A figure pauses beneath a clouded, fading sky.',
    '/images/misc-m-019.jpg': 'A narrow interior passage draws light toward the far door.',
    '/images/misc-m-020.jpg': 'The stairwell folds balconies and windows into one frame.',
    '/images/misc-m-021.jpg': 'Blue water and sky meet along a distant shoreline.',
    '/images/misc-m-022.jpg': 'The sun lowers beyond a quiet, wave-washed shore.',
    '/images/misc-m-023.jpg': 'New leaves overlap, each holding a different shade of green.',
    '/images/misc-m-024.jpg': 'A distant temple appears through a small stone opening.',
    '/images/misc-m-025.jpg': 'A misty road narrows into the pale morning.',
    '/images/misc-m-026.jpg': 'A dark tree leans over the final strip of sunset.',
    '/images/misc-m-027.jpg': 'Fine branches sketch the last color from the sky.',
    '/images/misc-m-028.jpg': 'A stone guardian watches over the temple roofline.',
    '/images/misc-m-029.jpg': 'A row of apartment blocks rests beneath an open sky.',
    '/images/misc-m-030.jpg': 'One small tree stands against the broad blue distance.',
    '/images/misc-m-031.jpg': 'A dark corridor opens toward a distant square of light.',
    '/images/misc-m-032.jpg': 'A profile becomes a dark silhouette in the evening glow.',
    '/images/misc-m-033.jpg': 'Small yellow flowers reach outward from the branch.',
    '/images/misc-m-034.jpg': 'A dense canopy closes over the last light.',
    '/images/misc-m-035.jpg': 'A softly lit profile rests between shadow and sky.',
    '/images/misc-m-036.jpg': 'A tiny visitor settles among bright orange petals.',
    '/images/misc-m-037.jpg': 'The tree canopy turns nearly black at twilight.',
    '/images/misc-m-038.jpg': 'Two flies meet on a pale, curved ledge.',
    '/images/misc-m-039.jpg': 'A small insect rests along the dark edge of a surface.',
    '/images/misc-m-040.jpg': 'An insect pauses on a narrow line of light.',
    '/images/misc-m-041.jpg': 'Orange blossoms scatter across a vivid green bed.',
    '/images/misc-m-042.jpg': 'A wooden utility pole cuts cleanly through the blue.',
    '/images/misc-m-043.jpg': 'A bird balances on a wire beneath the open sky.',
    '/images/misc-m-044.jpg': 'A tree crown fades into the deepening dusk.',
    '/images/misc-m-045.jpg': 'A red temple tower rises beneath a gathering sky.',
    '/images/misc-m-046.jpg': 'A golden gopuram climbs in finely carved tiers.',
    '/images/misc-m-047.jpg': 'The temple entrance glows beneath its ornate crown.',
    '/images/misc-m-048.jpg': 'Layered pink petals open like a small, bright rosette.',
    '/images/misc-m-049.jpg': 'A vivid flower rests among the garden leaves.',
    '/images/misc-m-050.jpg': 'Wind-shaped clouds drift above a dark tree line.',
    '/images/misc-m-051.jpg': 'A lone tree holds its shape in the blue hour.',
    '/images/misc-m-052.jpg': 'A delicate insect rests against a pale stone surface.',
    '/images/misc-m-053.jpg': 'Branches frame the moonlit quiet of the evening.',
    '/images/misc-m-054.jpg': 'A figure stands by the water beneath a green canopy.',
    '/images/misc-m-055.jpg': 'A broad old tree spreads its shelter above the hills.',
    '/images/misc-m-056.jpg': 'An amber eye catches the light in an intimate close-up.',
    '/images/misc-m-057.jpg': 'A dramatic sky burns gold above the distant land.',
    '/images/misc-m-058.jpg': 'A resting figure curls into the quiet folds of a blanket.',
    '/images/misc-m-059.jpg': 'A carved pumpkin glows warmly in the surrounding dark.',
    '/images/misc-m-060.jpg': 'Street lamps and palms settle into the pink evening.',
    '/images/misc-m-061.jpg': 'Clouds catch the final fire of the setting sun.',
    '/images/misc-m-062.jpg': 'A web of wires crosses the last gold at the horizon.',
    '/images/misc-m-063.jpg': 'A feathered cloud drifts above the darkened trees.',
    '/images/misc-m-064.jpg': 'A single streetlamp stands against the fading rose sky.',
    '/images/misc-m-065.jpg': 'A pink flower rises above a soft spread of leaves.',
    '/images/misc-m-066.jpg': 'A slender tree stands alone against the washed-out sky.',
    '/images/misc-m-067.jpg': 'A quiet field of stars settles into the blue night.',
    '/images/misc-m-068.jpg': 'A ginger and white cat sleeps folded into the patterned cloth.',
    '/images/misc-m-069.jpg': 'A busy street glows beneath the evening lamps.',
    '/images/misc-m-070.jpg': 'A carved stone pillar frames a patch of blue sky.',
    '/images/misc-m-071.jpg': 'A low sun hangs over the calm line of the sea.',
    '/images/misc-m-072.jpg': 'Temple roofs and a tall pillar rise into bright blue.',
    '/images/misc-m-073.jpg': 'An empty road sign rests against a broad peach horizon.',
    '/images/misc-m-074.jpg': 'A weathered structure reaches upward from the road.',
    '/images/misc-m-075.jpg': 'Fine bare branches divide the quiet blue sky.',
    '/images/misc-m-076.jpg': 'Sunlight spills across a green field in a sideways study.',
    '/images/misc-m-077.jpg': 'A bare branch reaches across the clear afternoon.',
    '/images/misc-m-078.jpg': 'A leafless tree stands delicate against the blue.',
    '/images/misc-m-079.jpg': 'Two lamps, one scene: daylight and its monochrome echo.',
    '/images/misc-m-080.jpg': 'Bare branches rise like ink lines against the sky.',
    '/images/misc-m-081.jpg': 'A roadside signal glows green beneath the rose dusk.',
    '/images/misc-m-082.jpg': 'A lone palm and low rooftops meet the evening light.',
    '/images/misc-m-083.jpg': 'Streetlights gather along the darkening road.',
    '/images/misc-m-084.jpg': 'A slender lamp stands against a seamless blue.',
    '/images/misc-m-085.jpg': 'Wires and a small tree trace the fading sunset.',
    '/images/misc-m-086.jpg': 'A cut trunk rises like a sculptural silhouette at dusk.',
    '/images/misc-m-087.jpg': 'Power lines converge around the evening tower.',
    '/images/misc-m-088.jpg': 'Palm silhouettes and wires cross a broad peach sky.',
    '/images/misc-m-089.jpg': 'A small aircraft drifts through a veil of cloud.',
    '/images/misc-m-090.jpg': 'Sunlit leaves overlap in a close view of the canopy.'
  };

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
    Array.prototype.slice.call(document.querySelectorAll('.projects--grid.added-collections')).forEach(function (extra) {
      var variant = extra.classList.contains('grid--desktop') ? 'desktop'
        : extra.classList.contains('grid--tablet') ? 'tablet' : 'mobile';
      var target = document.querySelector('.projects--grid.grid--' + variant + ':not(.added-collections)');
      if (!target) return;
      Array.prototype.slice.call(extra.querySelectorAll('.project-card')).forEach(function (card) {
        target.appendChild(card);
      });
      extra.parentNode.removeChild(extra);
    });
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
      return { grid: grid, filtered: filtered, original: original, variant: variant };
    });

    if (states.length) {
      var reference = states[0].original;
      pills.forEach(function (pill) {
        var filter = pill.getAttribute('data-filter');
        var count = filter === 'all'
          ? reference.length
          : reference.filter(function (item) {
              return item.card.getAttribute('data-category') === filter;
            }).length;
        if (!count) { pill.hidden = true; return; }
        pill.textContent = (filter === 'all' ? 'All ' : filter + ' ') + count;
      });
    }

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
        state.filtered.style.removeProperty('column-count');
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
            var maxColumns = state.variant === 'desktop' ? 4 : state.variant === 'tablet' ? 3 : 2;
            state.filtered.style.columnCount = String(Math.min(maxColumns, matching.length || maxColumns));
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
    var descriptions = groups.map(function (group, index) {
      var image = group.querySelector('img');
      var imagePath = image ? new URL(image.getAttribute('src'), window.location.href).pathname : '';
      return (photoDescriptions[imagePath] || group.getAttribute('data-description') || (image && image.getAttribute('alt')) || captions[index]).trim();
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
      '<div class="bend-lb__stage">',
      '<button class="bend-lb__nav bend-lb__nav--prev" type="button" aria-label="Previous frame">←</button>',
      '<img alt="" decoding="async">',
      '<button class="bend-lb__nav bend-lb__nav--next" type="button" aria-label="Next frame">→</button>',
      '</div>',
      '<div class="bend-lb__details"><p class="bend-lb__description"></p></div>',
      '<div class="bend-lb__rail" aria-label="All frames"></div>'
    ].join('');
    document.body.appendChild(box);

    var count = box.querySelector('.bend-lb__count');
    var caption = box.querySelector('.bend-lb__caption');
    var description = box.querySelector('.bend-lb__description');
    var stageImage = box.querySelector('.bend-lb__stage img');
    var prevButton = box.querySelector('.bend-lb__nav--prev');
    var nextButton = box.querySelector('.bend-lb__nav--next');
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

    var showToken = 0;

    function applySource(index) {
      var source = sources[index];
      stageImage.removeAttribute('srcset');
      stageImage.removeAttribute('sizes');
      stageImage.src = source.src;
      if (source.srcset) stageImage.setAttribute('srcset', source.srcset);
      if (source.sizes) stageImage.setAttribute('sizes', '100vw');
      stageImage.alt = source.alt;
    }

    function show(index) {
      current = index;
      var token = ++showToken;
      var source = sources[index];

      count.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(places.length).padStart(2, '0');
      caption.textContent = captions[index];
      description.textContent = descriptions[index];
      history.replaceState(null, '', '#photo=' + encodeURIComponent(captions[index].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')));
      box.setAttribute('aria-label', captions[index] + ', ' + (index + 1) + ' of ' + places.length);
      Array.prototype.forEach.call(rail.children, function (button, i) {
        button.setAttribute('aria-current', i === index ? 'true' : 'false');
      });
      Array.prototype.forEach.call(rail.children, function (button, i) {
        if (i === index && button.scrollIntoView) {
          button.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
        }
      });

      // Opening or reduced motion: swap straight away. Otherwise preload, then
      // fade the outgoing frame out and the incoming one in so there is no
      // white flash between photographs.
      if (reduce || !box.classList.contains('is-open') || !stageImage.getAttribute('src')) {
        applySource(index);
        stageImage.classList.remove('is-loading');
        return;
      }

      var preload = new Image();
      preload.decoding = 'async';
      preload.onload = preload.onerror = function () {
        if (token !== showToken) return;
        stageImage.classList.add('is-loading');
        window.setTimeout(function () {
          if (token !== showToken) return;
          applySource(index);
          stageImage.classList.remove('is-loading');
        }, 160);
      };
      preload.src = source.src;
      if (preload.complete && preload.naturalWidth) preload.onload();
    }

    function open(index) {
      lastFocus = document.activeElement;
      show(index);
      box.classList.add('is-open');
      document.body.classList.add('lb-open');
      closeButton.focus();
    }

    function close() {
      if (!box.classList.contains('is-open')) return;
      box.classList.remove('is-open');
      document.body.classList.remove('lb-open');
      if (window.location.hash.indexOf('#photo=') === 0) history.replaceState(null, '', window.location.pathname + window.location.search);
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
    prevButton.addEventListener('click', function () { show((current - 1 + places.length) % places.length); });
    nextButton.addEventListener('click', function () { show((current + 1) % places.length); });
    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') show((current + 1) % places.length);
      else if (e.key === 'ArrowLeft') show((current - 1 + places.length) % places.length);
      else if (e.key === 'Tab') {
        var focusable = Array.prototype.filter.call(
          box.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])'),
          function (el) { return el.offsetParent !== null; }
        );
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    function openFromHash() {
      var match = window.location.hash.match(/^#photo=(.+)$/);
      if (!match) return;
      var target = decodeURIComponent(match[1]);
      var index = captions.findIndex(function (title) {
        return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === target;
      });
      if (index >= 0) open(index);
    }
    window.addEventListener('hashchange', openFromHash);
    openFromHash();
  }

  function initClock() {
    var clock = document.querySelector('.footer__clock');
    if (!clock) return;
    clock.textContent = 'Karnataka, India';
  }

  function initForm() {
    var form = document.querySelector('.contact__form');
    if (!form) return;
    var button = form.querySelector('button[type="submit"]') || form.querySelector('button');
    var status = form.querySelector('.contact__status');
    var address = (form.getAttribute('action') || 'mailto:sub-shutter@gmail.com')
      .replace(/^mailto:/i, '').split('?')[0] || 'sub-shutter@gmail.com';

    function say(message, isError) {
      if (!status) return;
      status.textContent = message;
      status.classList.toggle('is-error', !!isError);
    }

    function value(name) {
      var field = form.elements[name];
      return field && typeof field.value === 'string' ? field.value.trim() : '';
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      // Honeypot: real people never fill this hidden field.
      if (value('_gotcha')) { say('Sent, thank you.', false); return; }

      var name = value('name');
      var email = value('email');
      var message = value('message');
      var subject = 'Project enquiry' + (name ? ' from ' + name : '');
      var body = message + '\n\n— ' + name + (email ? '\n' + email : '');
      var endpoint = (form.getAttribute('data-endpoint') || '').trim();

      if (endpoint) {
        if (button) { button.disabled = true; button.textContent = 'Sending…'; }
        say('Sending your message…', false);
        fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
          .then(function (response) {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            form.reset();
            if (button) { button.textContent = 'Sent, thank you'; }
            say('Thank you — your message is on its way.', false);
          })
          .catch(function () {
            if (button) { button.disabled = false; button.textContent = 'Send message'; }
            say('That did not go through. Please email ' + address + ' directly.', true);
          });
        return;
      }

      // No form endpoint is configured, so hand the message to the visitor's
      // email app. Nothing is lost and no third party sees the details.
      window.location.href = 'mailto:' + address +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
      if (button) button.textContent = 'Opening your email app';
      say('Your email app should open with the message ready to send.', false);
    });
  }

  function initFitEmail() {
    var svg = document.querySelector('.footer__fit svg');
    if (!svg) return;
    function go() { window.location.href = 'mailto:sub-shutter@gmail.com'; }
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
