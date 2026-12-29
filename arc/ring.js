// 바퀴: 카드가 먼 중심을 두고 돌며 가운데 하나가 똑바로 선다. data-fixed 는 돌지 않고 그대로 건다.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('[data-ring]').forEach((ring) => { const $ = (s) => ring.querySelector(s), cards = [...ring.querySelectorAll('.rc')], N = cards.length, fixed = 'fixed' in ring.dataset, kept = new Map(); let goal = Number(ring.dataset.start), pos = goal, at = -1, raf = 0, from = null, moved = 0;
  const wrap = (d) => (fixed ? d : ((d % N) + N * 1.5) % N - N / 2), idx = () => ((Math.round(goal) % N) + N) % N;
  const lay = () => { const w = cards[0].offsetWidth, narrow = innerWidth < 769, step = narrow ? 13 : 11, R = (w * (ring.classList.contains('ring--film') ? .98 : 1.1)) / Math.tan((step * Math.PI) / 180);
    cards.forEach((c, i) => { const d = wrap(i - pos), a = d * step, r = (a * Math.PI) / 180, near = Math.max(0, 1 - Math.abs(d)), s = .74 + .26 * near * near * (3 - 2 * near), o = Math.max(0, Math.min(1, 4.6 - Math.abs(d)));
      c.style.transform = `translate(${(Math.sin(r) * R).toFixed(2)}px,${((1 - Math.cos(r)) * R + (1 - near) * w * .06).toFixed(2)}px) rotate(${a.toFixed(3)}deg) scale(${s.toFixed(4)})`; c.style.opacity = o; c.style.visibility = o && Math.abs(a) < 80 ? 'visible' : 'hidden'; c.style.zIndex = 20 - Math.round(Math.abs(d) * 2); });
    const k = idx(); if (k !== at) { if (kept.has(at)) { cards[at].innerHTML = kept.get(at); kept.delete(at); } at = k; const e = cards[k].dataset; $('[data-t]').textContent = e.t; $('[data-m]').textContent = e.m; $('[data-w]').textContent = e.w; const n = $('[data-count]'); if (n) n.textContent = `${k + 1} / ${N}`; cards.forEach((c, i) => { c.toggleAttribute('data-on', i === k); if (!fixed) c.querySelectorAll('a,button').forEach((b) => { b.tabIndex = i === k ? 0 : -1; }); }); } };
  const tick = () => { raf = 0; const d = goal - pos; pos = still || Math.abs(d) < .002 ? goal : pos + d * .15; lay(); if (pos !== goal) raf = requestAnimationFrame(tick); }, turn = (d) => { goal = Math.round(goal) + d; raf ||= requestAnimationFrame(tick); };
  ring.classList.add('is-on'); lay(); addEventListener('resize', lay); if (fixed) return;
  $('[data-turn]').hidden = false; ring.querySelectorAll('[data-by]').forEach((b) => b.addEventListener('click', () => turn(Number(b.dataset.by))));
  ring.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); turn(e.key === 'ArrowRight' ? 1 : -1); } });
  // 옆 카드를 누르면 그 카드가 가운데로 온다. 가운데 카드를 눌러야 열리거나 재생된다.
  ring.addEventListener('click', (e) => { const c = e.target.closest('.rc'); if (!c) return; const i = cards.indexOf(c); if (moved > 6 || i !== at) { e.preventDefault(); e.stopPropagation(); if (moved <= 6) turn(Math.round(wrap(i - goal))); } else if (c.querySelector('[data-film]')) kept.set(i, c.innerHTML); }, true);
  ring.addEventListener('dragstart', (e) => e.preventDefault());
  $('[data-wheel]').addEventListener('pointerdown', (e) => { if (e.button) return; from = { x: e.clientX, g: goal }; moved = 0; });
  addEventListener('pointermove', (e) => { if (!from) return; const dx = e.clientX - from.x; moved = Math.max(moved, Math.abs(dx)); if (moved > 6) { ring.classList.add('drag'); goal = from.g - dx / (cards[0].offsetWidth * 1.02); raf ||= requestAnimationFrame(tick); } });
  const drop = () => { if (from && moved > 6) turn(0); from = null; ring.classList.remove('drag'); setTimeout(() => { moved = 0; }, 60); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
});
