/* 작가 페이지: artist.html?a=아이디  (글 한 편은 &p=글) */
import { HERE, WHO, box, call, el } from './api.js';
import { article, list, photo } from './read.js';
const main = document.querySelector('[data-artist]'), id = new URLSearchParams(location.search).get('p'), link = (p) => `?a=${WHO}&p=${p}`, home = `artist.html?a=${WHO}`;
const cap = (w) => [w.title || '제목 없음', w.year, w.size].filter(Boolean).join(', ');
const fail = (text) => { document.title = '작가 페이지: KCAF'; main.replaceChildren(el('div', { className: 'wrap journal' }, el('p', { className: 'jr-none' }, text), el('p', {}, el('a', { className: 'btn', href: 'artists.html' }, '참여 작가 찾기')))); };
/* 글쓰기 메뉴. 이 페이지의 작가가 들어와 있을 때만 보인다. */
const pen = () => { if (!box.get('token')) return ''; const to = (d) => `my.html?a=${WHO}&do=${d}`; return el('div', { className: 'aj__pen' }, el('a', { href: to('page') }, '내 페이지 꾸미기'), el('a', { className: 'btn', href: to('new') }, '글쓰기')); };
const paras = (t) => t.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean).map((x) => el('p', {}, x));

/* 크게 보기 */
const viewer = (works, name) => { const box = el('dialog', { className: 'av', 'aria-label': '작품 크게 보기' }), stage = el('div', { className: 'av__in' }); let at = 0;
  const show = (i) => { at = (i + works.length) % works.length; const w = works[at]; const big = photo(w, '100vw', `${name}, ${cap(w)}`, true); big.style.setProperty('--w', `${w.w}px`);
    stage.replaceChildren(el('div', { className: 'av__pic' }, big), el('div', { className: 'av__say' }, el('h2', {}, w.title || '제목 없음'), el('p', { className: 'av__fact' }, [w.year, w.mat, w.size].filter(Boolean).join(', ')), ...paras(w.say || ''))); stage.scrollTop = 0; };
  const b = (t, f) => el('button', { type: 'button', onclick: f }, t);
  box.append(stage, el('div', { className: 'av__bar' }, works.length > 1 ? b('이전', () => show(at - 1)) : null, works.length > 1 ? b('다음', () => show(at + 1)) : null, b('닫기', () => box.close())));
  box.onkeydown = (e) => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); }; box.onclick = (e) => { if (e.target === box) box.close(); };
  document.body.append(box); return (i) => { show(i); box.showModal(); }; };

const years = (seen, eds) => { const ys = Object.keys(seen).sort((a, b) => a - b); if (!ys.length) return null;
  return el('nav', { className: 'ay', 'aria-label': `KCAF에 함께한 해, ${ys.length}번` }, ...ys.map((y) => { const a = el('a', { href: `kcaf-${y}.html`, title: eds[y] || '' }, y); a.style.setProperty('--c', `var(--y${y})`); a.style.setProperty('--on', `var(--color-${['2020', '2025'].includes(y) ? 'white' : 'ink'})`); return a; })); };

const shows = (rows) => { const ul = el('ul', { className: 'ax' }), kind = (s) => el('li', {}, el('b', {}, s.title), el('span', {}, [s.kind, s.place].filter(Boolean).join(', ')), el('span', {}, s.period)); const more = el('button', { type: 'button', className: 'btn btn--edge' }, `전시 ${rows.length}건 모두 보기`);
  const draw = (n) => { const by = new Map(); rows.slice(0, n).forEach((s) => by.set(s.year, [...(by.get(s.year) || []), s])); ul.replaceChildren(...[...by].map(([y, L]) => el('li', {}, el('h3', {}, String(y)), el('ul', {}, ...L.map(kind))))); };
  draw(10); more.onclick = () => { draw(rows.length); more.remove(); }; return [ul, rows.length > 10 ? more : null].filter(Boolean); };

const whole = async (a) => { const people = await fetch('data/people.json').then((r) => r.json()).catch(() => ({ who: {}, eds: {}, online: {} })), nick = a.roster || a.name, seen = people.who[nick] || {}, films = people.online[nick] || [];
  const works = a.works || [], cover = works.find((w) => w.k === a.cover) || works[0], open = works.length ? viewer(works, a.name) : null, line = years(seen, people.eds);
  const say = el('div', { className: 'ah__say' }, el('h1', {}, a.name), a.line ? el('p', { className: 'ah__line' }, a.line) : null, a.group ? el('p', { className: 'ah__group' }, a.group) : null, a.links?.length ? el('ul', { className: 'ah__links' }, ...a.links.map((l) => el('li', {}, el('a', { href: l.u, rel: 'noopener' }, l.t)))) : null);
  const hang = cover && el('figure', { className: 'ah__work' }, el('button', { type: 'button', 'aria-label': `${cap(cover)} 크게 보기`, onclick: () => open(works.indexOf(cover)) }, photo(cover, '(min-width:860px) 56vw, 92vw', `${a.name}, ${cap(cover)}`, true)), el('figcaption', {}, cap(cover))); hang?.style.setProperty('--r', cover.w / cover.h); hang?.style.setProperty('--w', `${cover.w}px`);
  const hero = el('section', { className: 'ah' }, el('div', { className: 'wrap ah__in' }, say, hang), line); hero.dataset.wall = a.wall || 'white';
  const notes = el('div'), log = el('section', { className: 'wrap part', id: 'notes', hidden: true }, el('h2', {}, '작업일지'), notes);
  const wall = works.length > 1 ? el('section', { className: 'wrap part', id: 'works' }, el('h2', {}, `작품 ${works.length}점`), el('ul', { className: 'aw' }, ...works.map((w, i) => { const li = el('li', {}, el('figure', {}, el('button', { type: 'button', 'aria-label': `${cap(w)} 크게 보기`, onclick: () => open(i) }, photo(w, `(min-width:860px) ${Math.round(w.w / w.h * 26)}vw, 92vw`, `${a.name}, ${cap(w)}`)), el('figcaption', {}, el('b', {}, w.title || '제목 없음'), ` ${[w.year, w.size].filter(Boolean).join(', ')}`))); li.style.setProperty('--r', w.w / w.h); li.style.setProperty('--w', `${w.w}px`); return li; }))) : null;
  const about = a.note || a.bio?.length || a.face ? el('section', { className: 'wrap part an', id: 'about' }, a.note ? el('div', { className: 'an__note' }, el('h2', {}, '작가노트'), ...paras(a.note)) : null, a.bio?.length || a.face ? el('div', { className: 'an__bio' }, a.face ? photo(a.face, '(min-width:860px) 24vw, 60vw', `${a.name} 작가`) : null, a.bio?.length ? el('dl', {}, ...a.bio.map((b) => el('div', {}, el('dt', {}, b.h), el('dd', {}, b.t)))) : null) : null) : null;
  const hung = el('div'), past = el('section', { className: 'wrap part', id: 'shows', hidden: true }, el('h2', {}, '전시'), hung);
  const film = films.length ? el('section', { className: 'wrap part' }, el('h2', {}, 'KCAF 온라인전'), el('ul', { className: 'lines' }, ...films.map(([v, y]) => el('li', {}, el('a', { href: `https://www.youtube.com/watch?v=${v}` }, `${a.name} 작가 영상`), el('span', {}, `유튜브, ${y}년`))))) : null;
  const jump = el('nav', { className: 'wrap aj', 'aria-label': '이 페이지' }), next = el('nav', { className: 'wrap part ao', 'aria-label': '다른 작가', hidden: true });
  main.replaceChildren(...[hero, jump, log, wall, about, past, film, next].filter(Boolean));
  const [n, s, m] = await Promise.all([list(notes, WHO, link, 3).catch(() => 0), call(`/shows?by=${encodeURIComponent(WHO)}`).then((d) => d.shows).catch(() => []), call('/members').then((d) => d.members).catch(() => [])]);
  log.hidden = !n; if (s.length) { hung.append(...shows(s)); past.hidden = false; }
  jump.append(...[[log, '작업일지'], [wall, '작품'], [about, a.note ? '작가노트' : '약력'], [past, '전시']].filter(([x]) => x && !x.hidden).map(([x, t]) => el('a', { href: `#${x.id}` }, t)), pen());
  if (!works.length && !n && !about) main.insertBefore(el('p', { className: 'wrap jr-none' }, '작품과 글을 준비하고 있습니다.'), next);
  const i = m.findIndex((x) => x.id === WHO), near = m.length > 1 ? [m[(i - 1 + m.length) % m.length], m[(i + 1) % m.length]].filter((x, j, L) => x.id !== WHO && L.indexOf(x) === j) : []; next.append(...near.map(card)); next.hidden = !near.length;
  if (location.hash) document.querySelector(CSS.escape ? `#${CSS.escape(location.hash.slice(1))}` : location.hash)?.scrollIntoView(); };
export const card = (x) => { const a = el('a', { className: 'ac', href: `artist.html?a=${x.id}` }, x.cover ? el('span', { className: 'ac__pic' }, photo(x.cover, '(min-width:860px) 30vw, 60vw', '')) : null, el('span', { className: 'ac__say' }, el('b', {}, x.name), x.line || x.group ? el('span', {}, x.line || x.group) : null)); a.dataset.wall = x.wall || 'white'; return a; };

const start = async () => { if (!WHO) return fail('어느 작가의 페이지인지 알 수 없습니다.'); let a; try { a = (await call(`/members/${WHO}`)).page; } catch (e) { return fail(e.message); }
  if (HERE) document.body.append(el('p', { className: 'as' }, '견본입니다. 이 컴퓨터에서만 보입니다.'));
  if (!id) { document.title = `${a.name}: KCAF 작가 페이지`; return whole(a); }
  try { const d = await call(`/posts/${encodeURIComponent(id)}?by=${encodeURIComponent(WHO)}`); document.title = `${d.post.title || '제목 없는 글'}: ${a.name} 작업일지`; const top = el('p', { className: 'ab' }, el('a', { href: home }, a.name), '의 작업일지', pen()); top.dataset.wall = a.wall || 'white';
    main.replaceChildren(top, el('div', { className: 'wrap journal' }, ...article(d, { only: '미리 보기입니다. 아직 공개하지 않은 글이라 본인에게만 보입니다.', link, home: `${home}#notes`, all: `${a.name} 작업일지` }))); } catch (e) { fail(e.message); } };
if (main) start();
