(function () {
  var root = document.documentElement;

  function savedTheme() {
    try {
      var t = localStorage.getItem('theme');
      return t === 'dark' || t === 'light' ? t : null;
    } catch (e) {
      return null;
    }
  }

  function currentTheme() {
    return root.classList.contains('theme-dark') ? 'dark' : 'light';
  }

  function updateButtons(theme) {
    var en = root.classList.contains('lang-en');
    var label = theme === 'dark'
      ? (en ? 'Switch to light mode' : 'Preklopi na svetli način')
      : (en ? 'Switch to dark mode' : 'Preklopi na temni način');
    document.querySelectorAll('.themeToggle').forEach(function (btn) {
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    });
  }

  function applyTheme(theme) {
    root.classList.remove('theme-light', 'theme-dark');
    root.classList.add('theme-' + theme);
    updateButtons(theme);
  }

  window.toggleTheme = function () {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch (e) {}
    applyTheme(next);
  };

  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onChange = function (e) {
      if (!savedTheme()) applyTheme(e.matches ? 'dark' : 'light');
    };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  function init() {
    updateButtons(currentTheme());
    document.querySelectorAll('.langToggle').forEach(function (btn) {
      btn.addEventListener('click', function () { updateButtons(currentTheme()); });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
