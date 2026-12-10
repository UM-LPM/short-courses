(function () {
  function setup(box) {
    var content = box.querySelector('.expandable__content');
    var toggle = box.querySelector('.expandable__toggle');
    if (!content || !toggle) return;
    box.classList.add('is-collapsed');
    if (content.scrollHeight <= content.clientHeight + 24) {
      box.classList.remove('is-collapsed');
      return;
    }
    toggle.hidden = false;
    toggle.addEventListener('click', function () {
      var collapsed = box.classList.toggle('is-collapsed');
      toggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      if (collapsed) box.scrollIntoView({ block: 'nearest' });
    });
  }
  function init() {
    document.querySelectorAll('[data-expandable]').forEach(setup);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
