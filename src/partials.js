const cache = new Map();

async function loadFragment(path) {
  if (cache.has(path)) return cache.get(path);
  const res = await fetch(path, { credentials: 'same-origin' });
  if (!res.ok) throw new Error(`Failed to load ${path}`);
  const html = await res.text();
  cache.set(path, html);
  return html;
}

async function injectPartials() {
  const nodes = document.querySelectorAll('[data-include]');
  await Promise.all([...nodes].map(async el => {
    const src = el.getAttribute('data-include');
    el.outerHTML = await loadFragment(src);
  }));
  // Optional: mark active link
  const here = location.pathname.replace(/\/$/, '') || '/';
  document.querySelectorAll('nav a').forEach(a => {
    const p = new URL(a.href).pathname.replace(/\/$/, '') || '/';
    a.toggleAttribute('aria-current', p === here);
  });
}

injectPartials().catch(console.error);
