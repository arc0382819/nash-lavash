// «Наш Lаваш»: мобильное меню, вкладки меню блюд, статус «открыто / закрыто».
(() => {
  'use strict';

  /* ---------- Мобильное меню разделов (popover) ---------- */
  const list = document.getElementById('nav-list');
  const burger = document.querySelector('.burger');
  const hasPopover = Object.hasOwn(HTMLElement.prototype, 'popover');
  if (list) {
    if (!hasPopover && burger) {
      // Старые браузеры: показываем список по классу
      list.removeAttribute('popover');
      list.hidden = true;
      burger.addEventListener('click', () => { list.hidden = !list.hidden; });
    }
    list.addEventListener('click', e => {
      if (!e.target.closest('a')) return;
      if (hasPopover && list.matches(':popover-open')) list.hidePopover();
      else if (!hasPopover && burger && getComputedStyle(burger).display !== 'none') list.hidden = true;
    });
  }

  /* ---------- Вкладки меню ---------- */
  const tablist = document.querySelector('[role="tablist"]');
  if (tablist) {
    const tabs = [...tablist.querySelectorAll('[role="tab"]')];
    const select = (tab, focus) => {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach(t => t.addEventListener('click', () => select(t)));
    tablist.addEventListener('keydown', e => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
      if (!(e.key in keys)) return;
      e.preventDefault();
      select(tabs[(keys[e.key] + tabs.length) % tabs.length], true);
    });
  }

  /* ---------- Открыто сейчас? (время московское) ---------- */
  const toMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  const nowMsk = () => {
    const parts = new Intl.DateTimeFormat('ru-RU', {
      timeZone: 'Europe/Moscow', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date());
    const get = type => Number(parts.find(p => p.type === type).value);
    return get('hour') * 60 + get('minute');
  };
  function updateStatus() {
    const now = nowMsk();
    document.querySelectorAll('[data-open-status]').forEach(el => {
      const isOpen = now >= toMin(el.dataset.open) && now < toMin(el.dataset.close);
      el.classList.toggle('is-open', isOpen);
      el.textContent = isOpen ? 'сейчас открыто' : 'сейчас закрыто';
    });
  }
  updateStatus();
  setInterval(updateStatus, 60_000);
})();
