(function () {
  'use strict';
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('nav');
  const closeMenu = () => menu.setAttribute('aria-expanded', 'false');
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true')));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menu.focus();
    }
  });

  function switcher(key) {
    const buttons = Array.from(document.querySelectorAll('[data-' + key + ']'));
    buttons.forEach(button => button.addEventListener('click', () => {
      buttons.forEach(item => {
        const target = document.getElementById(item.dataset[key]);
        const active = button === item;
        item.setAttribute('aria-pressed', String(active));
        if (key === 'photo') target.hidden = !active;
        else target.style.display = active ? '' : 'none';
      });
      if (key === 'view') document.getElementById('drawing').setAttribute('aria-label',
        button.dataset.view === 'assembly' ? 'CAD view of the pivot ring and nozzle assembly' : 'CAD detail of the nozzle joint');
    }));
  }
  switcher('view');
  switcher('photo');
  function openLinkedSection() {
    const section = document.getElementById(location.hash.slice(1));
    if (!section) return;
    const panel = section.closest('details');
    if (panel && !panel.open) {
      panel.open = true;
      section.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', openLinkedSection);
  openLinkedSection();

  const chapters = [...nav.querySelectorAll('a')].map(link => [link, document.querySelector(link.hash)]);
  function markChapter() {
    const active = chapters.filter(([, section]) => section.getBoundingClientRect().top <= 140).pop();
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5) {
      chapters.forEach(([link], i) => i === chapters.length - 1 ? link.setAttribute('aria-current','location') : link.removeAttribute('aria-current'));
      return;
    }
    chapters.forEach(pair => pair === active ? pair[0].setAttribute('aria-current','location') : pair[0].removeAttribute('aria-current'));
  }
  window.addEventListener('scroll', markChapter, {passive:true});
  markChapter();
})();
