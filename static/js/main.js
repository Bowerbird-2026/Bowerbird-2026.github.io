// Bowerbird project page: reveal on scroll, count-up numbers, section-aware navigation,
// the score chart (read from Table 1 in this page), figure zoom, and BibTeX copy.
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- reveal on scroll
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  // ---- count-up of the key numbers; the final text is always the exact value from the paper
  function countUp(el) {
    const target = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0;
    const pre = el.dataset.pre || '', post = el.dataset.post || '', final = el.textContent;
    if (reduce) return;
    const t0 = performance.now(), dur = 1400;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur), v = target * (1 - Math.pow(1 - k, 3));
      el.textContent = k < 1 ? pre + v.toFixed(dec) + post : final;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const nums = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { countUp(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.6 });
    nums.forEach((el) => io.observe(el));
  }

  // ---- navigation: active section and reading progress
  const links = [...document.querySelectorAll('.nav li a')];
  const targets = links.map((a) => document.querySelector(a.getAttribute('href')));
  const bar = document.getElementById('progress');
  function onScroll() {
    const h = document.documentElement;
    const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    let cur = -1;
    targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < 120) cur = i; });
    links.forEach((a, i) => a.classList.toggle('active', i === cur));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- score chart, built from the rows of Table 1 so that both always agree
  const ROW_H = 30;
  const rows = [];
  let group = '';
  document.querySelectorAll('#res-body tr').forEach((tr) => {
    if (tr.classList.contains('grp')) { group = tr.textContent.trim(); return; }
    const cells = [...tr.children].map((td) => td.textContent.trim());
    const name = cells[0];
    let cls = /^closed/i.test(group) ? 'c-closed' : /^our/i.test(group) ? 'c-ours' : 'c-open';
    if (name === 'Bowerbird') cls = 'c-bird';
    rows.push({ name, cls, cells });
  });
  const bars = document.getElementById('bars');
  if (bars && rows.length) {
    [0, 20, 40, 60, 80, 100].forEach((v) => {
      const g = document.createElement('div');
      g.className = 'grid'; g.style.left = v + '%';
      const t = document.createElement('span');
      t.className = 'tick'; t.textContent = v; t.style.left = v + '%';
      bars.append(g, t);
    });
    rows.forEach((r) => {
      const el = document.createElement('div');
      el.className = 'bar-row ' + r.cls;
      el.innerHTML = '<span class="name"></span><span class="track"><span class="fill"></span><span class="val"></span></span>';
      el.querySelector('.name').textContent = r.name.replace(/^\+\s*/, '+ ');
      el.title = r.name;
      bars.appendChild(el);
      r.el = el;
    });
    bars.style.height = rows.length * ROW_H + 'px';
    const show = (col) => {
      const sorted = rows.slice().sort((a, b) => parseFloat(b.cells[col]) - parseFloat(a.cells[col]));
      sorted.forEach((r, i) => {
        const v = parseFloat(r.cells[col]);
        r.el.style.top = i * ROW_H + 'px';
        r.el.querySelector('.fill').style.width = v + '%';
        const val = r.el.querySelector('.val');
        val.style.left = v + '%';
        val.textContent = v.toFixed(1);
      });
    };
    const tabs = document.querySelectorAll('.tabs button');
    tabs.forEach((b) => b.addEventListener('click', () => {
      tabs.forEach((x) => x.setAttribute('aria-selected', x === b ? 'true' : 'false'));
      show(+b.dataset.col);
    }));
    show(3);
  }

  // ---- figure zoom
  const box = document.getElementById('lightbox');
  const boxImg = box.querySelector('img');
  document.querySelectorAll('.frame img').forEach((img) => img.addEventListener('click', () => {
    boxImg.src = img.src; boxImg.alt = img.alt; box.classList.add('open');
  }));
  const close = () => box.classList.remove('open');
  box.addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  // ---- BibTeX copy, with a fallback for pages opened from disk
  const copyBtn = document.querySelector('.copy');
  copyBtn.addEventListener('click', () => {
    const text = document.getElementById('bib').innerText.replace(/^Copy\s*/, '');
    const done = () => { copyBtn.textContent = 'Copied'; setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1500); };
    const legacy = () => {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { if (document.execCommand('copy')) done(); } catch (e) {}
      ta.remove();
    };
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(done, legacy); }
    else { legacy(); }
  });
})();
