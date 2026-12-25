// forts.world shared chrome. Load it in <head> without defer: it sets the Night theme before the page paints,
// then fills <header data-fwbar data-active="..."> and <footer data-fwfoot> with the one menu every page shares.
(() => {
  const root = document.documentElement;
  let saved = null;
  try { saved = localStorage.getItem('fw:theme'); } catch {}
  root.dataset.theme = saved === 'light' ? 'light' : 'dark';

  const NAV = [
    ['walk', 'Walk in', '/#walk'],
    ['map', 'Map', '/#map'],
    ['forts', 'Every fort', '/atlas/'],
    ['wiki', 'Wiki', '/wiki/'],
    ['support', 'Support', '/support/'],
    ['about', 'About', '/about/'],
  ];
  const GROUPS = [
    ['Explore', [['map', 'Time map', '/#map'], ['forts', 'Every fort', '/atlas/'], ['search', 'Search', '/search/'], ['walk', 'Walk inside a fort', '/#walk']]],
    ['Learn', [['wiki', 'Wiki', '/wiki/'], ['method', 'How we know', '/#method'], ['log', 'Field log', '/#log']]],
    ['Take part', [['support', 'Support the survey', '/support/'], ['record', 'Send a record', '/support/#record'], ['about', 'About', '/about/']]],
  ];
  const OPEN = [['GitHub', 'https://github.com/mbaliga/forts.world'], ['Licences', 'https://github.com/mbaliga/forts.world/blob/main/LICENSES.md'], ['Attribution', 'https://github.com/mbaliga/forts.world/blob/main/NOTICE']];
  const ICON = {
    search: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M12.6 12.6L17 17"/></svg>',
    close: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg>',
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cur = (k, active) => (k === active ? ' aria-current="page"' : '');
  const ext = (h) => (/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : '');

  function bar(el) {
    const active = el.dataset.active || '';
    el.classList.add('fwbar');
    el.innerHTML = `<div class="fwbar-in">
  <a class="fw-word" href="/">forts<span>.</span>world</a>
  <nav class="fw-links" aria-label="Main">${NAV.map(([k, t, h]) => `<a href="${h}"${cur(k, active)}>${t}</a>`).join('')}</nav>
  <div class="fw-tools">
    <a class="fw-ico" href="/search/" aria-label="Search every fort" title="Search">${ICON.search}</a>
    <a class="fw-cta" href="/support/#fund">Fund a survey</a>
    <button class="fw-ico fw-menubtn" type="button" aria-haspopup="dialog" aria-expanded="false">Menu</button>
  </div>
</div>`;
    const sheet = document.createElement('div');
    sheet.className = 'fw-sheet'; sheet.hidden = true;
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'Menu');
    sheet.innerHTML = `<div class="fw-sheet-top"><a class="fw-word" href="/">forts<span>.</span>world</a><button class="fw-ico" type="button" data-close aria-label="Close the menu">${ICON.close}</button></div>
  <form action="/search/" role="search"><input name="q" type="search" placeholder="Search forts, castles, ruins" aria-label="Search forts" autocomplete="off"></form>
  ${GROUPS.map(([g, items]) => `<div class="fw-group"><h2>${g}</h2>${items.map(([k, t, h]) => `<a href="${h}"${cur(k, active)}>${t}</a>`).join('')}</div>`).join('')}
  <a class="fw-cta" href="/support/#fund">Fund a survey</a>`;
    document.body.appendChild(sheet);
    const btn = el.querySelector('.fw-menubtn');
    const open = (on) => {
      sheet.hidden = !on; btn.setAttribute('aria-expanded', String(on)); root.classList.toggle('fw-locked', on);
      if (on) sheet.querySelector('[data-close]').focus(); else btn.focus();
    };
    btn.addEventListener('click', () => open(true));
    sheet.querySelector('[data-close]').addEventListener('click', () => open(false));
    sheet.addEventListener('click', (e) => { const a = e.target.closest('a'); if (a && a.getAttribute('href').includes('#')) { sheet.hidden = true; root.classList.remove('fw-locked'); btn.setAttribute('aria-expanded', 'false'); } });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) open(false); });
  }

  function foot(el) {
    el.classList.add('fwfoot');
    const credit = el.dataset.credit || 'Sites: Wikidata (CC0) / © OpenStreetMap contributors (ODbL) / Natural Earth / Relief: ETOPO1 (NOAA) via Fatiando a Terra, CC BY 4.0';
    el.innerHTML = `<div class="fwfoot-in">
  ${GROUPS.map(([g, items]) => `<div><h2>${g}</h2><ul>${items.map(([, t, h]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul></div>`).join('')}
  <div><h2>Open source</h2><ul>${OPEN.map(([t, h]) => `<li><a href="${h}"${ext(h)}>${t}</a></li>`).join('')}<li><a href="mailto:feedback@forts.world">feedback@forts.world</a></li></ul></div>
</div>
<div class="fwfoot-credit"><span>${esc(credit)}</span><span>Code Apache-2.0</span></div>`;
  }

  // a bar laid over a full-bleed picture stays clear until the page scrolls
  function over(el) {
    if (!el.hasAttribute('data-over')) return;
    document.body.classList.add('fw-home');
    const on = () => document.body.classList.toggle('fw-scrolled', scrollY > 40);
    addEventListener('scroll', on, { passive: true }); on();
  }

  // info tips: <button class="fw-i" data-tip="id"> shows the hidden element #id in a small popover
  function tips() {
    let pop = null, owner = null;
    const close = () => { if (pop) pop.remove(); if (owner) owner.setAttribute('aria-expanded', 'false'); pop = owner = null; };
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-tip]');
      if (!b) { if (pop && !pop.contains(e.target)) close(); return; }
      const same = b === owner; close(); if (same) return;
      const src = document.getElementById(b.dataset.tip); if (!src) return;
      pop = document.createElement('div'); pop.className = 'fw-pop'; pop.setAttribute('role', 'note'); pop.innerHTML = src.innerHTML;
      document.body.appendChild(pop); owner = b; b.setAttribute('aria-expanded', 'true');
      const r = b.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
      let x = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), innerWidth - w - 12);
      let y = r.top - h - 10; if (y < 12) y = r.bottom + 10;
      pop.style.left = `${x + scrollX}px`; pop.style.top = `${y + scrollY}px`;
    });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    addEventListener('resize', close);
  }

  function mount() {
    document.querySelectorAll('[data-fwbar]').forEach((el) => { bar(el); over(el); });
    document.querySelectorAll('[data-fwfoot]').forEach(foot);
    tips();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
