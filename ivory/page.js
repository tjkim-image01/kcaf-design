const D = JSON.parse(document.getElementById('data').textContent), $ = (s) => document.querySelector(s), LIVE = 'https://tjkim-image01.github.io/kcaf/';
const years = [...document.querySelectorAll('[data-year]')], hand = $('[data-hand]'), step = 360 / D.length; let at = D.length - 1, turn = at * step;
const show = (i) => { const n = D.length, to = ((i % n) + n) % n, e = D[to]; let d = (to - at) * step; if (d > 180) d -= 360; if (d < -180) d += 360; turn += d; at = to; hand.style.transform = `rotate(${turn}deg)`; document.body.style.setProperty('--year', e.c);
  years.forEach((a, k) => (k === to ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  $('[data-theme]').textContent = e.t; $('[data-when]').textContent = e.w; $('[data-go-year]').textContent = e.y; $('[data-go]').href = `${LIVE}kcaf-${e.y}.html`;
  $('[data-rec-year]').textContent = e.y; $('[data-rec-no]').textContent = e.n; $('[data-rec-say]').textContent = e.s;
  $('[data-rows]').replaceChildren(...e.r.map(([k, v]) => { const d = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = k; b.textContent = v; d.append(a, b); return d; })); };
// 해를 누르면 바늘이 그해로 간다. 새 탭으로 여는 누름은 그대로 둔다.
years.forEach((a, k) => a.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); show(k); }));
$('[data-step]').hidden = false; document.querySelectorAll('[data-by]').forEach((b) => b.addEventListener('click', () => show(at + Number(b.dataset.by))));
// 처음 열 때 바늘이 2012년부터 한 바퀴 돌아온다.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) hand.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${turn}deg)` }], { duration: 2600, easing: 'cubic-bezier(.3,.05,.15,1)' });
