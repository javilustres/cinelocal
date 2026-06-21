/* ====================================================================
   Cinelocal — shared behaviour for every page
   Bilingual is inline: any element with data-ca / data-es swaps its
   innerHTML on toggle. Edit copy directly in each page's HTML.
   ==================================================================== */
(function () {
  document.documentElement.classList.add('js');

  /* ---------- Language ---------- */
  const LANGS = ['ca', 'es'];
  const i18nEls = Array.from(document.querySelectorAll('[data-ca][data-es]'));
  const phEls = Array.from(document.querySelectorAll('[data-ph-ca][data-ph-es]'));

  function setLang(lang) {
    if (!LANGS.includes(lang)) lang = 'ca';
    document.documentElement.lang = lang;
    i18nEls.forEach(el => {
      const val = el.getAttribute('data-' + lang);
      if (val != null) el.innerHTML = val;
    });
    phEls.forEach(el => {
      const val = el.getAttribute('data-ph-' + lang);
      if (val != null) el.placeholder = val;
    });
    document.querySelectorAll('.lang button').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    try { localStorage.setItem('cc-lang', lang); } catch (e) {}
  }

  let saved = 'ca';
  try { saved = localStorage.getItem('cc-lang') || 'ca'; } catch (e) {}
  setLang(saved);

  document.querySelectorAll('.lang button').forEach(b =>
    b.addEventListener('click', () => setLang(b.dataset.lang)));

  /* ---------- Mobile menu ---------- */
  const mm = document.getElementById('mobileMenu');
  const mt = document.querySelector('.menu-toggle');
  if (mm && mt) {
    const open = () => { mm.classList.add('open'); mt.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; };
    const close = () => { mm.classList.remove('open'); mt.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; };
    mt.addEventListener('click', open);
    const closeBtn = mm.querySelector('.mm-close');
    if (closeBtn) closeBtn.addEventListener('click', close);
    mm.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  /* ---------- Hero choreography ---------- */
  const hero = document.querySelector('.reveal-hero');
  if (hero) requestAnimationFrame(() => hero.classList.add('go'));

  /* ---------- Featured lead carousel ---------- */
  const carousel = document.querySelector('[data-carousel]');
  if (carousel) {
    const slides = Array.from(carousel.querySelectorAll('.fslide'));
    const dotsWrap = carousel.querySelector('.fdots');
    let idx = slides.findIndex(s => s.classList.contains('is-active'));
    if (idx < 0) idx = 0;

    const dots = slides.map((_, i) => {
      const d = document.createElement('button');
      d.type = 'button';
      d.setAttribute('role', 'tab');
      d.setAttribute('aria-label', 'Diapositiva ' + (i + 1));
      d.addEventListener('click', () => go(i, true));
      if (dotsWrap) dotsWrap.appendChild(d);
      return d;
    });

    function go(n, stop) {
      idx = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === idx));
      dots.forEach((d, i) => d.setAttribute('aria-current', String(i === idx)));
      if (stop) pause();
    }
    go(idx);

    const prev = carousel.querySelector('[data-prev]');
    const next = carousel.querySelector('[data-next]');
    if (prev) prev.addEventListener('click', () => go(idx - 1, true));
    if (next) next.addEventListener('click', () => go(idx + 1, true));

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer = null;
    function play() { if (!reduce && !timer) timer = setInterval(() => go(idx + 1), 6000); }
    function pause() { if (timer) { clearInterval(timer); timer = null; } }
    carousel.addEventListener('mouseenter', pause);
    carousel.addEventListener('mouseleave', play);
    carousel.addEventListener('focusin', pause);
    carousel.addEventListener('focusout', play);
    play();
  }

  /* ---------- Newsletter form (demo: no backend) ---------- */
  const nf = document.querySelector('.news-form');
  if (nf) {
    nf.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = nf.querySelector('input');
      if (input && !input.checkValidity()) { input.reportValidity(); return; }
      const es = document.documentElement.lang === 'es';
      const msg = es ? '¡Gracias! Te escribiremos una vez al mes.' : 'Gràcies! T\'escriurem una vegada al mes.';
      nf.innerHTML = '<p class="news-ok">' + msg + '</p>';
    });
  }

  /* ---------- Scroll reveal (content visible by default) ---------- */
  const reveals = document.querySelectorAll('.r');
  if (reveals.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(el => io.observe(el));
  }
})();
