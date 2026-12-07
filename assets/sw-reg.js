/* Registers the Nuwairat service worker from any page of the site.
   The scope is worked out from the current path, so it also works from welcome/. */
(function () {
  if (!('serviceWorker' in navigator)) return;
  var base = location.pathname.replace(/(welcome\/)?[^\/]*$/, '');
  if (base.charAt(base.length - 1) !== '/') base += '/';
  function register() {
    navigator.serviceWorker.register(base + 'sw.js', { scope: base, updateViaCache: 'none' })
      .catch(function () { /* no service worker is not an error: the site works online as before */ });
  }
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register);
})();
