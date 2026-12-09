(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.l-header');

  /* ---------- 헤더 배경 ---------- */
  const onHeader = () => header && header.classList.toggle('is-scrolled', window.scrollY > 12);

  /* ---------- 패럴랙스: data-speed (뷰포트 중앙 기준 상대 이동) ---------- */
  const para = [...document.querySelectorAll('[data-speed]')];
  const applyParallax = () => {
    const vh = window.innerHeight;
    for (const el of para) {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) continue; // 화면에서 먼 요소는 계산 생략
      const speed = parseFloat(el.dataset.speed) || 0;
      const delta = (r.top + r.height / 2) - vh / 2;
      el.style.transform = `translate3d(0, ${(delta * speed).toFixed(1)}px, 0)`;
    }
  };

  /* ---------- 스테이트먼트: 스크롤에 따라 줄이 진해짐 ---------- */
  const lines = [...document.querySelectorAll('.statement .line')];
  const lightLines = () => {
    const mark = window.innerHeight * 0.62;
    for (const l of lines) l.classList.toggle('is-lit', l.getBoundingClientRect().top < mark);
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onHeader();
      if (!reduce) { applyParallax(); lightLines(); }
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- 등장 애니메이션 ---------- */
  const revealIO = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); }
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.reveal').forEach((el) => revealIO.observe(el));

  /* ---------- 데스크톱 sticky 폰: 보고 있는 기능에 맞춰 화면 교체 ---------- */
  const shots = [...document.querySelectorAll('.sticky-phone img')];
  if (shots.length) {
    const featIO = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const key = e.target.dataset.screen;
        shots.forEach((img) => img.classList.toggle('is-active', img.dataset.screen === key));
      }
    }, { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('.f-card[data-screen]').forEach((el) => featIO.observe(el));
  }

  /* ---------- 1,000일 카운트업 ---------- */
  const counter = document.querySelector('[data-count]');
  if (counter) {
    const target = parseInt(counter.dataset.count, 10);
    const render = (n) => { counter.firstChild.nodeValue = n.toLocaleString('ko-KR'); };
    if (reduce) { render(target); }
    else {
      render(0);
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now(), dur = 1600;
        const step = (t) => {
          const p = Math.min(1, (t - t0) / dur);
          render(Math.round(target * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, { threshold: 0.5 });
      io.observe(counter);
    }
  }
})();
