/* Nuwairat Tales: the language chosen on the portfolio carries over,
   and only one story video plays at a time. */
(function () {
  var KEY = 'letters-city:lang.v1';
  var asked = null;
  try { asked = new URLSearchParams(location.search).get('lang'); } catch (e) {}
  var lang = (asked === 'ar' || asked === 'en') ? asked : null;
  if (!lang) {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY));
      if (saved === 'ar' || saved === 'en') lang = saved;
    } catch (e) {}
  }
  if (!lang) lang = 'ar';

  var root = document.documentElement;
  root.lang = lang;
  root.dir = (lang === 'ar') ? 'rtl' : 'ltr';
  if (document.body) document.body.classList.add('lang-' + lang);

  var nodes = document.querySelectorAll('[data-en][data-ar]');
  for (var i = 0; i < nodes.length; i++) {
    nodes[i].textContent = nodes[i].getAttribute('data-' + lang) || nodes[i].textContent;
  }

  if (asked === 'ar' || asked === 'en') {
    try { localStorage.setItem(KEY, JSON.stringify(lang)); } catch (e) {}
  }

  document.addEventListener('play', function (e) {
    var started = e.target;
    if (!started || started.tagName !== 'VIDEO') return;
    var all = document.querySelectorAll('video');
    for (var j = 0; j < all.length; j++) {
      if (all[j] !== started && !all[j].paused) {
        try { all[j].pause(); } catch (err) {}
      }
    }
  }, true);
})();

/* Thumbnails load as the reader scrolls, instead of all eighty at once when the
   page opens. The address sits in data-poster and becomes the poster when the
   card comes near the screen; the layout and the order do not change. */
(function () {
  var vids = document.querySelectorAll('video[data-poster]');
  if (!vids.length) return;
  function show(v) {
    var src = v.getAttribute('data-poster');
    if (!src) return;
    v.setAttribute('poster', src);
    v.removeAttribute('data-poster');
  }
  if (!('IntersectionObserver' in window)) {
    for (var i = 0; i < vids.length; i++) show(vids[i]);
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    for (var k = 0; k < entries.length; k++) {
      if (entries[k].isIntersecting) {
        show(entries[k].target);
        io.unobserve(entries[k].target);
      }
    }
  }, { rootMargin: '700px 0px', threshold: 0 });
  for (var j = 0; j < vids.length; j++) io.observe(vids[j]);
  document.addEventListener('play', function (e) {
    if (e.target && e.target.tagName === 'VIDEO') show(e.target);
  }, true);
})();
