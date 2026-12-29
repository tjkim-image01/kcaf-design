(() => {
  // 영상은 누를 때만 유튜브에서 불러온다.
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-film]'); if (!b) return; const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.film}?autoplay=1&rel=0`; f.title = b.getAttribute('aria-label').replace('영상 재생: ', ''); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; b.replaceWith(f); f.focus(); });
  // 쌓인 해에 손을 얹으면 그해 전시를 알려 준다.
  const stack = document.querySelector('[data-stack]'), out = document.querySelector('[data-now]'); if (!stack) return;
  const years = JSON.parse(document.getElementById('years').textContent), first = Math.max(...Object.keys(years).map(Number)); let shown = first;
  const show = (y) => { if (y === shown) return; shown = y; const [t, d, p] = years[y], ps = out.querySelectorAll('p'); ps[0].firstChild.textContent = t; ps[0].firstChild.href = `kcaf-${y}.html`; ps[1].textContent = d; ps[2].textContent = p; };
  const at = (e) => { const a = e.target.closest('[data-year]'); if (a) show(Number(a.dataset.year)); };
  // 손가락으로는 먼저 고르고, 고른 해를 한 번 더 누르면 들어간다.
  let picked = first; stack.addEventListener('click', (e) => { const a = e.target.closest('[data-year]'); if (!a || e.pointerType !== 'touch') return; const y = Number(a.dataset.year); if (picked !== y) { e.preventDefault(); picked = y; show(y); } });
  stack.addEventListener('pointerover', at); stack.addEventListener('focusin', at); stack.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') show(first); });
})();
