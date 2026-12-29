/* 글 목록과 글 한 편을 그린다. 소식(journal.js)과 작가 페이지(artist.js)가 같이 쓴다. */
import { call, day, el, pic } from './api.js';
export const photo = (b, sizes, alt, first) => el('img', { loading: first ? 'eager' : 'lazy', decoding: 'async', width: b.w, height: b.h, alt, sizes, srcset: `${pic(b.k, 1)} ${Math.round(b.w * Math.min(1, 800 / Math.max(b.w, b.h)))}w, ${pic(b.k)} ${b.w}w`, src: pic(b.k) });
export const row = (p, i, link) => { const a = el('a', { href: link(p.id), className: 'jr' });
  a.append(el('div', { className: 'jr__text' }, el('time', { dateTime: p.date }, day(p.date)), el('h2', {}, p.title), p.text ? el('p', {}, p.text + (p.text.length >= 160 ? '…' : '')) : null));
  if (p.cover) a.append(el('div', { className: 'jr__pic' }, photo(p.cover, '(min-width:760px) 50vw, 92vw', p.cover.c, i < 2)));
  return el('li', {}, a); };
/* 처음 show 개만 보이고, 단추를 누르면 이어서 불러온다. 글이 하나도 없으면 0을 돌려준다. */
export const list = async (out, by, link, show = 10) => { const ul = el('ul', { className: 'jr-list' }), more = el('button', { type: 'button', className: 'btn btn--ink' }, '이전 글 더 보기'); let from = 0, held = [], left = false;
  const get = async () => { const d = await call(`/posts?by=${encodeURIComponent(by)}&from=${from}`); from += d.posts.length; left = d.more; held.push(...d.posts); };
  const put = (n) => { const at = ul.children.length; ul.append(...held.splice(0, n).map((p, i) => row(p, at + i, link))); more.hidden = !held.length && !left; return ul.children[at]; };
  await get(); if (!held.length) return 0; put(show); out.replaceChildren(ul, more);
  more.onclick = async () => { more.disabled = true; try { if (!held.length) await get(); put(10)?.querySelector('a').focus(); } catch (e) { alert(e.message); } more.disabled = false; }; return ul.children.length; };
export const article = (d, { only, link, home, all }) => { const { post: p, newer, older } = d; let n = 0;
  const art = el('article', { className: 'jp' }, p.status !== 'public' ? el('p', { className: 'jp__only' }, only) : null, el('header', {}, el('time', { dateTime: p.date }, day(p.date)), el('h1', {}, p.title || '제목 없는 글')));
  for (const b of p.blocks) { if (b.t === 'p') { for (const t of b.v.split(/\n\s*\n/)) if (t.trim()) art.append(el('p', {}, t.trim())); }
    else { const f = el('figure', {}, photo(b, '(min-width:1100px) 1000px, 92vw', b.c || `${p.title} ${n + 1}번째 그림`, !n++), b.c ? el('figcaption', {}, b.c) : null); f.style.setProperty('--r', b.w / b.h); art.append(f); } }
  const go = (x, t) => x ? el('a', { href: link(x.id) }, el('span', {}, t), x.title) : null;
  return [art, el('nav', { className: 'jp__nav', 'aria-label': '다른 글' }, go(older, '이전 글'), go(newer, '다음 글'), el('a', { href: home }, el('span', {}, all), '전체 글 보기'))]; };
