// Scroll reveal
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Mobile menu
const nav = document.querySelector('.nav');
const menuBtn = document.querySelector('.menu-btn');
menuBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.textContent = open ? 'close' : 'menu';
});
nav.querySelectorAll('.nav-side a').forEach((a) => a.addEventListener('click', () => {
  nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); menuBtn.textContent = 'menu';
}));

// Draggable papers in the hero folder (desktop only)
const desktop = window.matchMedia('(min-width: 901px)');
let z = 10;
document.querySelectorAll('.drag').forEach((el) => {
  let sx, sy, ox, oy;
  el.addEventListener('pointerdown', (e) => {
    if (!desktop.matches) return;
    el.setPointerCapture(e.pointerId);
    el.classList.add('dragging');
    el.style.zIndex = ++z;
    sx = e.clientX; sy = e.clientY;
    ox = el.offsetLeft; oy = el.offsetTop;
  });
  el.addEventListener('pointermove', (e) => {
    if (!el.classList.contains('dragging')) return;
    el.style.left = ox + e.clientX - sx + 'px';
    el.style.top = oy + e.clientY - sy + 'px';
    el.style.right = 'auto'; el.style.bottom = 'auto';
  });
  const end = () => el.classList.remove('dragging');
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
});

// Sparkle trail over the hero
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let last = 0;
document.querySelector('.hero').addEventListener('pointermove', (e) => {
  if (reduce || e.pointerType !== 'mouse') return;
  const now = performance.now();
  if (now - last < 70) return;
  last = now;
  const s = document.createElement('span');
  s.className = 'sparkle';
  s.textContent = Math.random() > 0.5 ? '✦' : '♡';
  s.style.left = e.clientX + 'px';
  s.style.top = e.clientY + 'px';
  document.body.appendChild(s);
  setTimeout(() => s.remove(), 900);
});

// Waitlist form: opens the visitor's email app with the note filled in.
// Replace CONTACT_EMAIL with Lorelai's real address (or swap in Formspree / Netlify Forms).
const CONTACT_EMAIL = 'Krajelor@icloud.com';
document.getElementById('waitlist').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const subject = `Waitlist: ${f.get('interest')} from ${f.get('name')}`;
  const body = `Name: ${f.get('name')}\nEmail: ${f.get('email')}\nInterested in: ${f.get('interest')}\n\n${f.get('note') || ''}`;
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  e.target.querySelector('.form-msg').textContent = 'thank you! your note is on its way ♡';
});

// Cursor parallax: papers lean toward the mouse, each by its own depth (--d).
// Values ease toward the target so motion stays soft.
if (!reduce) {
  document.querySelectorAll('.folder, .leopard-panel').forEach((box) => {
    let tx = 0, ty = 0, x = 0, y = 0, raf = null;
    const tick = () => {
      x += (tx - x) * 0.08; y += (ty - y) * 0.08;
      box.style.setProperty('--mx', x.toFixed(3));
      box.style.setProperty('--my', y.toFixed(3));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(tick) : null;
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(tick); };
    box.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = box.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      start();
    });
    box.addEventListener('pointerleave', () => { tx = 0; ty = 0; start(); });
  });
}
