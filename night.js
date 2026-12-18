(() => {
  const menu = document.querySelector('.nav-more');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('main-nav');
  if (menu && toggle && nav) {
    const sync = () => {
      const open = nav.classList.contains('open');
      toggle.setAttribute('aria-label', open ? 'Затвори меню' : 'Отвори меню');
      if (!open) menu.open = false;
    };
    new MutationObserver(sync).observe(nav, {attributes:true, attributeFilter:['class']});
    function close() {
      menu.open = false;
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded','false');
    }
    document.addEventListener('click', event => {
      if (!menu.contains(event.target)) menu.open = false;
      if (!nav.contains(event.target) && !toggle.contains(event.target)) close();
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      if (menu.open) {
        menu.open = false;
        menu.querySelector('summary').focus();
      } else if (nav.classList.contains('open')) {
        close();
        toggle.focus();
      }
    });
  }

  // Keep custom office announcements, without the repeated scrolling phone list.
  const ticker = document.querySelector('.ticker-track');
  if (ticker) {
    const notice = document.createElement('div');
    notice.className = 'night-notice';
    ticker.parentElement.after(notice);
    function refresh() {
      const message = ticker.querySelector('.ticker-item')?.textContent.trim() || '';
      notice.textContent = message === 'ДЕНОНОЩНА ТРАУРНА АГЕНЦИЯ — 0893 64 66 68 — 0898 24 24 34' ? '' : message;
    }
    new MutationObserver(refresh).observe(ticker, {childList:true});
    refresh();
  }

  // Keep the floating control clear of the content while the header phone is visible.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      document.body.classList.toggle('header-in-view', entry.isIntersecting);
    }).observe(document.querySelector('.header-phone'));
  }
  const call = document.querySelector('.night-call');
  if (call && 'IntersectionObserver' in window) {
    const pinned = call.cloneNode(true);
    pinned.classList.add('night-pinned');
    document.body.append(pinned);
    document.body.classList.add('night-home');
    new IntersectionObserver(([entry]) => {
      document.body.classList.toggle('past-call',entry.boundingClientRect.bottom <= 0);
    }).observe(call);
  }
})();
