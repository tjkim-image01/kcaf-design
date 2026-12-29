const D = JSON.parse(document.getElementById('data').textContent), $ = (s, r = document) => r.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const arc = $('[data-arc]'), wheel = $('[data-wheel]'), cards = $$('.card'), N = cards.length, still = matchMedia('(prefers-reduced-motion: reduce)').matches; let pos = 0, at = -1, raf = 0;
const NAV = 64, span = () => arc.offsetHeight - innerHeight + NAV, goal = () => Math.max(0, Math.min(N - 1, ((scrollY - arc.offsetTop + NAV) / span()) * (N - 1)));
// 바퀴는 화면 아래 먼 곳을 중심으로 돈다. 가운데 온 그림은 똑바로, 크게 선다.
const lay = () => { const b = Math.min(innerHeight * (innerWidth < 769 ? .38 : .44), innerWidth < 769 ? innerWidth * .62 : 400), step = innerWidth < 769 ? 13 : 11, R = (b * 1.04) / Math.tan((step * Math.PI) / 180);
  cards.forEach((c, i) => { let d = i - pos; if (d > N / 2) d -= N; if (d < -N / 2) d += N; const a = d * step, r = (a * Math.PI) / 180, near = Math.max(0, 1 - Math.abs(d)), s = .72 + .28 * near * near * (3 - 2 * near), out = Math.sign(d) * Math.min(1, Math.abs(d)) * b * .07;
    c.style.transform = `translate(${(Math.sin(r) * R + out).toFixed(2)}px,${((1 - Math.cos(r)) * R + (1 - near) * b * .07).toFixed(2)}px) rotate(${a.toFixed(3)}deg) scale(${s.toFixed(4)})`; const o = Math.max(0, Math.min(1, 3.4 - Math.abs(d))); c.style.opacity = o; c.style.visibility = o ? 'visible' : 'hidden'; c.style.zIndex = 20 - Math.round(Math.abs(d) * 2); });
  const k = Math.round(pos); if (k !== at) { at = k; const e = D.arc[k]; $('[data-t]').textContent = e.t; $('[data-m]').textContent = e.m; $('[data-w]').textContent = e.w; $('[data-count]').textContent = `${k + 1} / ${N}`; cards.forEach((c, i) => { c.tabIndex = i === k ? 0 : -1; i === k ? c.setAttribute('aria-current', 'true') : c.removeAttribute('aria-current'); }); } };
const tick = () => { raf = 0; const g = goal(), d = g - pos; pos = still || Math.abs(d) < .002 ? g : pos + d * .16; lay(); if (pos !== g) raf = requestAnimationFrame(tick); }, wake = () => { raf ||= requestAnimationFrame(tick); };
const go = (i) => scrollTo({ top: arc.offsetTop - NAV + (Math.max(0, Math.min(N - 1, i)) / (N - 1)) * span(), behavior: still ? 'instant' : 'smooth' });
addEventListener('scroll', wake, { passive: true }); addEventListener('resize', () => { pos = goal(); lay(); });
$('[data-turn]').hidden = false; $$('[data-by]').forEach((b) => b.addEventListener('click', () => go(Math.round(goal()) + Number(b.dataset.by))));
addEventListener('keydown', (e) => { if ($('[data-box]').open || !['ArrowLeft', 'ArrowRight'].includes(e.key) || scrollY > arc.offsetTop + span() + 40) return; e.preventDefault(); go(Math.round(goal()) + (e.key === 'ArrowRight' ? 1 : -1)); });
// 옆으로 끌어도 돈다.
let from = null, moved = 0; wheel.parentNode.addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('.arc__foot')) return; from = { x: e.clientX, y: scrollY }; moved = 0; });
addEventListener('pointermove', (e) => { if (!from) return; const dx = e.clientX - from.x; moved = Math.max(moved, Math.abs(dx)); if (moved > 6) { wheel.classList.add('drag'); scrollTo({ top: Math.max(arc.offsetTop, Math.min(arc.offsetTop + span(), from.y - (dx / 260) * (span() / (N - 1)))), behavior: 'instant' }); } });
const drop = () => { if (from && moved > 6) go(Math.round(goal())); from = null; wheel.classList.remove('drag'); setTimeout(() => { moved = 0; }, 60); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
// 크게 보기
const box = $('[data-box]'); let back; const open = (n, by) => { const w = D.all[n], im = new Image(); back = by; $('[data-pic]').replaceChildren(im); im.src = `../img/${n}.webp`; im.alt = w.t; $('h3', box).textContent = w.t; $('[data-bm]').textContent = w.m; $('[data-bs]').textContent = w.s; box.showModal(); };
cards.forEach((c, i) => c.addEventListener('click', () => { if (moved > 6) return; i === at ? open(c.dataset.n, c) : go(i); })); $$('.grid button').forEach((b) => b.addEventListener('click', () => open(b.dataset.n, b)));
$('[data-x]').addEventListener('click', () => box.close()); box.addEventListener('click', (e) => { if (e.target === box) box.close(); }); box.addEventListener('close', () => back?.focus({ preventScroll: true }));
// 작가 고르기, 방의 불 끄기
$('[data-pick]').hidden = false; $$('[data-who]').forEach((b) => b.addEventListener('click', () => { $$('[data-who]').forEach((o) => o.setAttribute('aria-pressed', o === b)); $$('[data-by-who]').forEach((li) => { li.hidden = !!b.dataset.who && li.dataset.byWho !== b.dataset.who; }); }));
new IntersectionObserver(([e]) => document.body.classList.toggle('dark', e.isIntersecting || e.boundingClientRect.top < 0), { rootMargin: '0px 0px -45% 0px' }).observe($('[data-album]'));
pos = goal(); lay();
