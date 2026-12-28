{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

// ---- Content lists: edit these to change the page ----
const phases = [ // name, first month, last month, what happens
  ['Research and feasibility', 1, 3, 'Consultation, conflict and land-use mapping, official engagement and a costed design.'],
  ['Demonstration pilot', 4, 12, 'Training, selected beehive-fence sections, planting, approved safety kits and health outreach.'],
  ['Monitoring and refinement', 13, 18, 'Hive occupancy, elephant approaches, crop damage, honey yield, net income and community feedback.'],
  ['Evaluation and decision', 19, 24, 'Independent review, audits, lessons, and a decision to scale, redesign or stop each part.'],
];
const deaths = [[2020, 327, 113], [2021, 375, 142], [2022, 439, 145], [2023, 488, 184], [2024, 388, 157]];
const photos = [ // file, caption, credit, tile shape
  ['elephant-family-bathing', 'A family bathing in Yala National Park', 'Charles J. Sharp, CC BY-SA 4.0', 'wide tall'],
  ['elephants-reservoir', 'Elephants beside the Minneriya reservoir', 'Walter Gehr, CC BY-SA 4.0', 'tall'],
  ['honey-bee', 'Asian honey bee, Apis cerana', 'Devilal, CC0', ''],
  ['moringa-orchard', 'Moringa orchard, Maharashtra, India', 'Crops for the Future, CC BY-SA 3.0', ''],
  ['fields-dawn', 'Preparing the fields on a misty morning', 'BanduG, CC BY-SA 4.0', 'wide'],
  ['paddy-trincomalee', 'Paddy at Pankulam, Trincomalee District', 'G. Kiruthikan, CC BY-SA 4.0', 'wide'],
];
const otherCredits = ['Cow and calf, Minneriya National Park: Carlos Delgado, CC BY-SA 4.0', 'Elephants at the forest edge, Minneriya: Chamara, CC BY-SA 4.0', 'Beekeeper: Department of Foreign Affairs and Trade (Conor Ashleigh), CC BY 2.0', 'Honey bee on sunflower: MoonlitFrames, CC BY-SA 4.0', 'Honey: Alabama Extension, Devontae Lindsey, CC0', 'Farmers in a paddy field: Cwij66, CC BY-SA 4.0'];

// ---- Rendering ----
$('#phases').innerHTML = phases.map(([n, a, b, t]) => `<li><div><b>${n}</b><span>Months ${a} to ${b}</span></div><div><div class="track"><i style="margin-left:${(a - 1) / 24 * 100}%;width:${(b - a + 1) / 24 * 100}%"></i></div><p>${t}</p></div></li>`).join('');
$('#chart').innerHTML = deaths.map(([y, e, h]) => `<li><b>${y}</b><span><i style="width:${e / 488 * 86}%"></i>${e}</span><span><i style="width:${h / 488 * 86}%"></i>${h}</span></li>`).join('');
$('#grid').innerHTML = photos.map(([f, c, , s], i) => `<button class="${s}" data-i="${i}" aria-label="Enlarge: ${c}"><img src="images/${f}.webp" alt="${c}" loading="lazy"></button>`).join('');
$('#credits').textContent = [...otherCredits, ...photos.map(p => `${p[1]}: ${p[2]}`)].join('. ') + '.';
const post = x => `<rect x="${x}" y="62" width="13" height="188" rx="3" fill="#7a5230"/><rect x="${x}" y="62" width="4" height="188" fill="#9a6d43"/>`;
$('#hives').innerHTML = [40, 270, 500, 730].map(x => `<path d="M${x + 12} 84Q${x + 121} 122 ${x + 231} 84" fill="none" stroke="#3b3b36" stroke-width="3"/><g class="hive" style="transform-origin:${x + 121}px 104px"><path d="M${x + 85} 102V138M${x + 157} 102V138" stroke="#3b3b36" stroke-width="2.5"/><rect x="${x + 78}" y="142" width="86" height="56" rx="3" fill="#fcca12"/><rect x="${x + 78}" y="184" width="86" height="14" fill="#e0a800"/><rect x="${x + 102}" y="188" width="38" height="5" rx="2" fill="#4a3208"/><path d="M${x + 66} 143L${x + 84} 126H${x + 158}L${x + 176} 143z" fill="#053d1c"/></g>`).join('') + [40, 270, 500, 730, 960].map(post).join('');

// ---- Navigation ----
const menu = $('#menu'), burger = $('#burger'), pb = $('#projects-btn'), sub = $('#sub');
const toggle = (el, btn, on) => { el.classList.toggle('open', on); btn.setAttribute('aria-expanded', on); };
const closeAll = () => { toggle(menu, burger, false); toggle(sub, pb, false); };
burger.onclick = () => toggle(menu, burger, !menu.classList.contains('open'));
pb.onclick = () => toggle(sub, pb, !sub.classList.contains('open'));
menu.addEventListener('click', e => e.target.closest('a') && closeAll());
document.addEventListener('click', e => e.target.closest('.nav') || closeAll());
document.addEventListener('keydown', e => e.key === 'Escape' && closeAll());
const tabs = $$('#menu > li > a, #projects-btn'), parts = $$('[data-spy]');
const spy = () => {
  let now = 'home';
  for (const p of parts) if (p.getBoundingClientRect().top < innerHeight * .4) now = p.dataset.spy;
  for (const t of tabs) {
    const on = (t.dataset.for || t.hash.slice(1)) === now;
    t.classList.toggle('on', on);
    on ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current');
  }
};
addEventListener('scroll', spy, { passive: true }); spy();

// ---- Header: expanding contact panel ----
const more = $('#more'), drawer = $('#drawer');
more.onclick = () => { const on = drawer.classList.toggle('open'); drawer.inert = !on; more.setAttribute('aria-expanded', on); };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('open')) { more.click(); more.focus(); } });
const nav = $('.nav');
addEventListener('scroll', () => nav.classList.toggle('stuck', nav.getBoundingClientRect().top <= 0 && scrollY > 20), { passive: true });

// ---- Hero slider ----
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero = $('#hero'), pics = $$('.pic img'), slides = $$('.slide'), dots = $$('#tabs button:not(.pause)'), pause = $('#pause');
let cur = 0, held = calm;
const go = n => {
  cur = (n + slides.length) % slides.length;
  for (const set of [pics, slides, dots]) set.forEach((el, i) => el.classList.toggle('on', i === cur));
  slides.forEach((s, i) => { s.inert = i !== cur; });
  dots.forEach((d, i) => d.setAttribute('aria-current', i === cur));
};
const icon = () => {
  hero.classList.toggle('paused', held || hero.matches(':hover'));
  pause.setAttribute('aria-label', held ? 'Play slides' : 'Pause slides');
  pause.querySelector('path').setAttribute('d', held ? 'M8 5v14l11-7z' : 'M7 5h4v14H7zM13 5h4v14h-4z');
};
// the yellow progress bar is the timer: when it fills, the next slide shows
$('#tabs').addEventListener('animationend', () => go(cur + 1));
dots.forEach((d, i) => { d.onclick = () => go(i); });
$('#hero-prev').onclick = () => go(cur - 1);
$('#hero-next').onclick = () => go(cur + 1);
pause.onclick = () => { held = !held; icon(); };
hero.onpointerenter = hero.onpointerleave = e => { if (e.pointerType === 'mouse') icon(); };
hero.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) hero.classList.add('paused'); });
hero.addEventListener('focusout', icon);
hero.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); });
let sx = 0, sy = 0;
hero.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
hero.addEventListener('touchend', e => { const x = e.changedTouches[0].clientX - sx, y = e.changedTouches[0].clientY - sy; if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) go(cur + (x < 0 ? 1 : -1)); }, { passive: true });
icon();

// ---- Scroll animation (only for content still below the screen) ----
if (!calm && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (!e.isIntersecting) return;
    seen.unobserve(e.target);
    e.target.classList.add('in'); e.target.classList.remove('wait');
    if (e.target.id === 'count') {
      const t0 = performance.now(), step = t => { const k = Math.min(1, (t - t0) / 1400); e.target.textContent = Math.round(7451 * (1 - (1 - k) ** 3)).toLocaleString('en'); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
  }), { rootMargin: '0px 0px -8% 0px' });
  const below = el => el.getBoundingClientRect().top > innerHeight;
  $$('.about>*,.focus h2,.focus li,.project .wrap>*,.future>*,.future li,.impact .wrap>*,.story>*,#gallery h2,.grid button,.partners>*,.news>*,.contact>*').filter(below).forEach(el => {
    el.classList.add('up');
    const i = [...el.parentNode.children].indexOf(el);
    el.style.setProperty('--d', `${el.matches('li,button') ? i * .06 : i % 2 * .12}s`);
    seen.observe(el);
  });
  [$('#phases'), $('#chart'), $('#count')].filter(below).forEach(el => { if (el.id !== 'count') el.classList.add('wait'); seen.observe(el); });
}

// ---- Gallery viewer ----
const box = $('#box'); let at = 0;
const show = i => { at = (i + photos.length) % photos.length; const [f, c, by] = photos[at]; box.querySelector('img').src = $(`#grid [data-i="${at}"] img`).src; box.querySelector('img').alt = c; box.querySelector('p').textContent = `${c}. Photo: ${by}`; };
$('#grid').onclick = e => { const b = e.target.closest('button'); if (b) { show(+b.dataset.i); box.showModal(); } };
$('#prev').onclick = () => show(at - 1); $('#next').onclick = () => show(at + 1); $('#shut').onclick = () => box.close();
box.onclick = e => e.target === box && box.close();
box.onkeydown = e => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); };

// ---- Contact ----
$('[data-topic]').onclick = e => { $('#topic').value = e.currentTarget.dataset.topic; };
$('#form').onsubmit = e => {
  e.preventDefault();
  location.href = `mailto:ceo@dearofoundation.com?subject=${encodeURIComponent($('#topic').value)}&body=${encodeURIComponent($('#msg').value + '\n\n' + $('#name').value)}`;
};
}
