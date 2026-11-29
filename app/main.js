// The router: one hash route, one view function, one delegated listener.
// window.__shotReady fences the screenshot script after each render.
import * as V from './views.js';

const app = document.getElementById('app');
const state = { sort: 'pop', q: '', range: 'all' };

const ROUTES = [
  ['/', 'overview'], ['/population', 'population'], ['/economy', 'economy'],
  ['/trade', 'trade'], ['/provinces', 'provinces'], ['/about', 'about'],
];

const routeOf = () => {
  const raw = (location.hash || '#/').replace(/^#/, '') || '/';
  return raw.startsWith('/') ? raw : `/${raw}`;
};

const titleOf = (r) => {
  const hit = ROUTES.find(([p]) => p === r);
  return hit ? `Cakrawala — ${hit[1]}` : 'Cakrawala — Indonesia in numbers';
};

function render() {
  window.__shotReady = false;
  const route = routeOf();
  const [, view] = ROUTES.find(([p]) => p === route) || [];
  const fn = view && typeof V[view] === 'function' ? V[view] : V.notFound;
  app.innerHTML = fn ? fn(state) : '<p>Not found</p>';
  document.title = titleOf(route);
  document.querySelectorAll('.nav a').forEach((a) => {
    const href = a.getAttribute('href') || '';
    if (href === `#${route}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  window.__shotReady = true;
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-sort],[data-range]');
  if (!t) return;
  if (t.dataset.sort) state.sort = t.dataset.sort;
  if (t.dataset.range) state.range = t.dataset.range;
  render();
});
document.addEventListener('input', (e) => {
  if (e.target instanceof HTMLInputElement && e.target.id === 'q') { state.q = e.target.value; render(); }
});
window.addEventListener('hashchange', render);
render();
