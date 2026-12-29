// 참여 작가 찾기. 이름(초성도 됨), 단체, 해로 찾으면 그림이 먼저 나오고 참여한 해가 뒤에 나온다.
import { WHO, call, el } from './api.js';
const $ = (s) => document.querySelector(s), q = $('[data-q]'), gs = $('[data-g]'), ys = $('[data-y]'), out = $('[data-who]'), sum = $('[data-sum]'), form = $('[data-find]'), all = $('[data-all]'), found = $('[data-found]'), room = $('[data-room]'), stage = $('.stage--who');
const { who, own, online, works, dark } = JSON.parse($('#who-data').textContent), CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const heads = (s) => [...s].map((c) => { const n = c.charCodeAt(0) - 0xac00; return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : c; }).join(''), flat = (s) => s.normalize('NFC').replace(/\s+/g, ''), ko = (a, b) => a.localeCompare(b, 'ko');
const made = new Set([...document.querySelectorAll('[data-who] a[href^="kcaf-"]')].map((a) => a.textContent)), has = (n) => n in own || n in online; let list;

const year = (y) => { const n = made.has(y) ? el('a', { href: `kcaf-${y}.html` }, y) : el('i', {}, y); n.style.setProperty('--c', `var(--y${y}, var(--color-paper-2))`); n.style.setProperty('--on', `var(--color-${dark.includes(+y) ? 'white' : 'ink'})`); return n; };
const ready = () => { list = Object.keys(who).sort(ko).map((n) => ({ n, h: heads(n), y: Object.keys(who[n]).sort((a, b) => b - a), g: new Set(Object.values(who[n])), by: who[n] })); };

// 그림
const solo = (n) => el('li', {}, el('a', { className: 'solo', href: `https://www.youtube.com/watch?v=${online[n]}` }, el('img', { src: `https://i.ytimg.com/vi/${online[n]}/${online[n] === 'A-MRevg56ac' ? 'hq' : 'sd'}default.jpg`, width: 640, height: 360, loading: 'lazy', alt: `${n}의 온라인 전시 대표 그림` }), el('b', {}, n)));
const shelf = (n) => el('div', { className: 'shelf' }, el('div', { className: 'part__head' }, el('h2', {}, `${n}의 그림`), el('a', { className: 'link', href: own[n][0] }, own[n][3])),
  el('ul', { className: 'grid' }, ...Object.keys(works).filter((k) => works[k].who === n).map((k) => { const w = works[k], b = el('button', { type: 'button' }, el('img', { src: `../img/${k}-s.webp`, width: w.w, height: w.h, alt: `${n}의 ${w.t}`, loading: 'lazy' })); b.addEventListener('click', () => open(k, b)); return el('li', {}, b, el('p', {}, el('b', {}, w.t), el('span', {}, w.y))); })));
const pictures = (ns) => { const mine = ns.filter((n) => n in own), tube = ns.filter((n) => n in online), box = [];
  if (tube.length) box.push(el('div', { className: 'shelf' }, el('div', { className: 'part__head' }, el('h2', {}, tube.length === 1 ? `${tube[0]}의 온라인 전시` : `온라인 전시의 그림 ${tube.length}명`)), el('p', { className: 'shelf__say' }, '그림을 누르면 유튜브에서 작품이 이어집니다.'), el('ul', { className: 'solos' }, ...tube.map(solo))));
  // 한 분씩 찾았을 때는 모은 작품이 먼저, 여러 분이면 온라인 전시가 먼저 보인다.
  const own3 = mine.map(shelf); return ns.length <= 3 ? [...own3, ...box] : [...box, ...own3]; };

const draw = () => { const w = flat(q.value), g = gs.value, y = ys.value, init = /^[ㄱ-ㅎ]+$/.test(w), fits = (n) => (init ? heads(n) : n).includes(w), on = !!(w || g || y), by = new Map();
  const hit = list.filter((a) => (!w || fits(a.n)) && (y ? y in a.by && (!g || a.by[y] === g) : !g || a.g.has(g)));
  const extra = w && !g && !y ? Object.keys(online).filter((n) => !(n in who) && fits(n)) : [], seen = [...hit.map((a) => a.n), ...extra].filter(has).sort(ko);
  hit.forEach((a) => by.set(a.h[0], [...(by.get(a.h[0]) || []), a]));
  out.replaceChildren(...[...by].map(([c, L]) => el('section', { className: 'cho' }, el('h2', {}, c), el('ul', {}, ...L.map((a) => el('li', {}, el('b', {}, has(a.n) ? el('a', { href: `?q=${encodeURIComponent(a.n)}` }, a.n) : a.n), el('span', {}, ...a.y.map(year))))))));
  found.replaceChildren(...(!on ? [] : seen.length ? pictures(seen) : hit.length ? [el('p', { className: 'note' }, hit.length === 1 ? `${hit[0].n} 작가의 그림은 아직 받지 못했습니다. 참여한 해를 먼저 보여 드립니다.` : '이 작가들의 그림은 아직 받지 못했습니다. 참여한 해를 먼저 보여 드립니다.')] : []));
  found.hidden = !found.childNodes.length; room.hidden = on; stage.classList.toggle('is-find', on);
  sum.textContent = hit.length ? (on ? `${list.length}명 가운데 ${hit.length}명` : `${list.length}명`) : extra.length ? '전시 명단에는 없고 온라인 전시에 참여한 작가입니다.' : '맞는 이름이 없습니다. 명단이 없는 해에 참여하셨을 수 있습니다.'; all.hidden = !on;
  const p = new URLSearchParams(); if (q.value.trim()) p.set('q', q.value.trim()); if (g) p.set('g', g); if (y) p.set('y', y); return p.size ? `?${p}` : location.pathname; };
const sync = () => history.replaceState(null, '', draw());
const read = () => { const want = new URLSearchParams(location.search); q.value = want.get('q') || ''; gs.value = want.get('g') || ''; ys.value = want.get('y') || ''; if (gs.selectedIndex < 0) gs.value = ''; if (ys.selectedIndex < 0) ys.value = ''; };
read(); ready(); sync(); form.hidden = false;
form.onsubmit = (e) => e.preventDefault(); let soon; q.oninput = () => { clearTimeout(soon); soon = setTimeout(sync, 120); }; gs.onchange = ys.onchange = sync; all.onclick = () => { q.value = gs.value = ys.value = ''; sync(); q.focus(); };
// 색인의 이름을 누르면 그 자리에서 그림으로 바뀌고, 뒤로 가기로 돌아온다.
out.addEventListener('click', (e) => { const a = e.target.closest('b a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); q.value = a.textContent; gs.value = ys.value = ''; history.pushState(null, '', draw()); scrollTo({ top: 0, behavior: 'instant' }); found.focus({ preventScroll: true }); });
addEventListener('popstate', () => { read(); draw(); });

// 크게 보기
const box = $('[data-box]'); let back;
const open = (k, by) => { const w = works[k], im = new Image(); back = by; $('[data-pic]').replaceChildren(im); im.src = `../img/${k}.webp`; im.alt = w.t; box.querySelector('h3').textContent = w.t; $('[data-bm]').textContent = w.m; $('[data-bs]').textContent = w.s; box.showModal(); };
$('[data-x]').addEventListener('click', () => box.close()); box.addEventListener('click', (e) => { if (e.target === box) box.close(); }); box.addEventListener('close', () => back?.focus({ preventScroll: true }));

// 서버에 새 정기전 명단이 있으면 보탠다.
call(`/shows?by=${encodeURIComponent(WHO)}`).then((d) => { const had = new Set([...ys.options].map((o) => o.value)), more = d.shows.filter((s) => s.kind === '정기전' && s.people && !had.has(String(s.year))); if (!more.length) return;
  more.forEach((s) => s.people.split(/,\s*/).filter(Boolean).forEach((n) => { (who[n] ||= {})[s.year] = ''; })); const pick = ys.value; [...new Set(more.map((s) => s.year))].forEach((y) => ys.add(new Option(`${y}년`, y))); [...ys.options].slice(1).sort((a, b) => b.value - a.value).forEach((o) => ys.add(o)); ys.value = pick; ready(); sync(); }).catch(() => {});
