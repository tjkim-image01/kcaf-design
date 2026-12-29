/* 작가 색인: 이름(초성도 됨), 단체, 해로 찾는다. 서버에 올린 정기전 명단에 새 해가 있으면 보탠다. */
import { WHO, call, el } from './api.js';
import { card } from './artist.js';
const $ = (s) => document.querySelector(s), q = $('[data-q]'), gs = $('[data-g]'), ys = $('[data-y]'), out = $('[data-who]'), sum = $('[data-sum]'), form = $('[data-find]'), all = $('[data-all]');
const { who, pages, dark } = JSON.parse($('#who-data').textContent), CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', heads = (s) => [...s].map((c) => { const n = c.charCodeAt(0) - 0xac00; return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : c; }).join('');
const flat = (s) => s.normalize('NFC').replace(/\s+/g, ''), made = new Set([...document.querySelectorAll('[data-who] a[href^="kcaf-"]')].map((a) => a.textContent)); let list;
const year = (y) => { const n = made.has(y) ? el('a', { href: `kcaf-${y}.html` }, y) : el('i', {}, y); n.style.setProperty('--c', `var(--y${y}, var(--color-paper-2))`); n.style.setProperty('--on', `var(--color-${dark.includes(+y) ? 'white' : 'ink'})`); return n; };
const ready = () => { list = Object.keys(who).sort((a, b) => a.localeCompare(b, 'ko')).map((n) => { const old = who[n]; return { n, h: heads(n), y: Object.keys(old).sort((a, b) => b - a), g: new Set(Object.values(old)), by: old }; }); };
const draw = () => { const w = flat(q.value), g = gs.value, y = ys.value, init = /^[ㄱ-ㅎ]+$/.test(w), hit = list.filter((a) => (!w || (init ? a.h : a.n).includes(w)) && (y ? y in a.by && (!g || a.by[y] === g) : !g || a.g.has(g))), by = new Map();
  hit.forEach((a) => by.set(a.h[0], [...(by.get(a.h[0]) || []), a]));
  out.replaceChildren(...[...by].map(([c, L]) => el('section', { className: 'cho' }, el('h2', {}, c), el('ul', {}, ...L.map((a) => el('li', {}, el('b', {}, pages[a.n] ? el('a', { href: pages[a.n] }, a.n) : a.n), el('span', {}, ...a.y.map(year))))))));
  const on = w || g || y; sum.textContent = !hit.length ? '맞는 이름이 없습니다. 명단이 없는 해에 참여하셨을 수 있습니다.' : on ? `${list.length}명 가운데 ${hit.length}명` : `${list.length}명`; all.hidden = !on;
  const p = new URLSearchParams(); if (q.value.trim()) p.set('q', q.value.trim()); if (g) p.set('g', g); if (y) p.set('y', y); history.replaceState(null, '', p.size ? `?${p}` : location.pathname); };
const want = new URLSearchParams(location.search); q.value = want.get('q') || ''; gs.value = want.get('g') || ''; ys.value = want.get('y') || ''; if (gs.selectedIndex < 0) gs.value = ''; if (ys.selectedIndex < 0) ys.value = '';
ready(); draw(); form.hidden = false; form.onsubmit = (e) => e.preventDefault(); let soon; q.oninput = () => { clearTimeout(soon); soon = setTimeout(draw, 120); }; gs.onchange = ys.onchange = draw; all.onclick = () => { q.value = gs.value = ys.value = ''; draw(); q.focus(); };
// 이 기기에 들어와 있는 작가에게만 글쓰기 단추를 보인다.
try { const me = localStorage.getItem('artist-blog:me'); document.querySelector('[data-pen]').hidden = !(me && localStorage.getItem(`artist-blog:${me}:token`)); } catch {}
// 공개한 작가 페이지를 앞에 걸고, 색인의 이름에도 잇는다.
call('/members').then(({ members: m }) => { if (!m.length) return; document.querySelector('.acs__row').replaceChildren(...m.map(card)); document.querySelectorAll('[data-people]').forEach((n) => { n.hidden = false; }); m.forEach((x) => { pages[x.roster || x.name] = `artist.html?a=${x.id}`; }); draw(); }).catch(() => {});
call(`/shows?by=${encodeURIComponent(WHO)}`).then((d) => { const had = new Set([...ys.options].map((o) => o.value)), more = d.shows.filter((s) => s.kind === '정기전' && s.people && !had.has(String(s.year))); if (!more.length) return;
  more.forEach((s) => s.people.split(/,\s*/).filter(Boolean).forEach((n) => { (who[n] ||= {})[s.year] = ''; })); const pick = ys.value; [...new Set(more.map((s) => s.year))].forEach((y) => ys.add(new Option(`${y}년`, y))); [...ys.options].slice(1).sort((a, b) => b.value - a.value).forEach((o) => ys.add(o)); ys.value = pick; ready(); draw(); }).catch(() => {});
