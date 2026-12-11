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
