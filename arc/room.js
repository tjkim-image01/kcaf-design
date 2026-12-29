// 어두운 방에 들어가면 불이 꺼지고, 기사 앞에 오면 불이 켜진다.
const room = document.querySelector('[data-room]'), day = document.querySelector('[data-day]'), see = (n, f) => new IntersectionObserver(([e]) => document.body.classList.toggle('dark', f(e.isIntersecting || e.boundingClientRect.top < 0)), { rootMargin: '0px 0px -45% 0px' }).observe(n);
if (room) see(room, (v) => v); if (day) see(day, (v) => !v);
