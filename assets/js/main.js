(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.l-header');

  /* ---------- 헤더 다운로드 버튼: 안드로이드에서는 Google Play로 ---------- */
  const cta = document.querySelector('.cta-mini[data-play]');
  if (cta && /Android/i.test(navigator.userAgent)) cta.href = cta.dataset.play;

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
      syncPhone();
      if (!reduce) { applyParallax(); lightLines(); }
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---------- 등장 애니메이션 ---------- */
  const revealIO = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); }
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.reveal').forEach((el) => revealIO.observe(el));

  /* ---------- 데스크톱 sticky 폰: 화면 중앙에 가장 가까운 기능 카드의 화면을 보여줌 ---------- */
  const shots = [...document.querySelectorAll('.sticky-phone img')];
  const cards = [...document.querySelectorAll('.f-card[data-screen]')];
  let activeKey = 'calendar';
  const syncPhone = () => {
    if (!shots.length || !cards.length) return;
    const mid = window.innerHeight / 2;
    let best = null, bestDist = Infinity;
    for (const c of cards) {
      const r = c.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bestDist) { bestDist = d; best = c; }
    }
    const key = best && best.dataset.screen;
    if (key && key !== activeKey) {
      activeKey = key;
      shots.forEach((img) => img.classList.toggle('is-active', img.dataset.screen === key));
    }
  };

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

  // 모든 함수가 정의된 뒤 첫 상태 반영 (새로고침으로 중간 위치에서 열렸을 때 포함)
  onScroll();
})();
