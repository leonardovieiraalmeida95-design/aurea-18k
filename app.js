const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Announcement rotation */
const notes = $$('.announcement p');
if (notes.length > 1 && !reduceMotion) {
  let i = 0;
  setInterval(() => { notes[i].classList.remove('is-active'); i = (i + 1) % notes.length; notes[i].classList.add('is-active'); }, 4200);
}

/* Header: solid after hero, hides on scroll down */
const header = $('[data-header]');
const hero = $('.hero');
const floating = $('.floating-contact');
let lastY = window.scrollY;
function onScroll() {
  const y = window.scrollY;
  const pastHero = y > hero.offsetHeight - 120;
  header.classList.toggle('is-solid', y > 60);
  header.classList.toggle('is-hidden', pastHero && y > lastY && !document.body.classList.contains('menu-open'));
  floating.classList.toggle('show', y > 500);
  lastY = y;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Mobile drawer */
const menuButton = $('.menu-toggle');
const drawer = $('#drawer');
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  document.body.classList.toggle('menu-open', open);
  document.body.classList.toggle('locked', open);
  if (open) { drawer.hidden = false; requestAnimationFrame(() => drawer.classList.add('open')); }
  else { drawer.classList.remove('open'); setTimeout(() => { if (!drawer.classList.contains('open')) drawer.hidden = true; }, reduceMotion ? 0 : 400); }
}
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
$$('#drawer a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false); });
window.matchMedia('(min-width: 861px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

/* Filters */
const filterButtons = $$('.filter');
function applyFilter(value) {
  filterButtons.forEach(b => { const on = b.dataset.filter === value; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
  let total = 0;
  $$('.card').forEach(card => {
    const show = value === 'todas' || card.dataset.category === value;
    card.hidden = !show;
    card.classList.remove('is-in');
    if (show) { total++; card.classList.add('is-visible'); void card.offsetWidth; card.classList.add('is-in'); }
  });
  $('#filter-status').textContent = `${total} ${total === 1 ? 'joia exibida' : 'joias exibidas'}`;
}
filterButtons.forEach(b => b.addEventListener('click', () => applyFilter(b.dataset.filter)));
$$('[data-goto-filter]').forEach(el => el.addEventListener('click', e => {
  e.preventDefault();
  applyFilter(el.dataset.gotoFilter);
  $('#joias').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
}));

/* Product panel */
const products = {
  tanzanita: { name: 'Solitário Tanzanita', kind: 'Anel', image: 'tanzanita', post: 'p/DesO_TamZri/',
    description: 'A intensidade da tanzanita encontra o brilho dos diamantes naturais. Um anel para quem se reconhece na delicadeza de um detalhe singular.',
    specs: [['Categoria', 'Anel solitário'], ['Pedras', 'Tanzanita e diamantes naturais'], ['Metal e aro', 'Sob consulta']] },
  brincos: { name: 'Argolas Áurea', kind: 'Brincos', image: 'brincos', post: 'p/DfdbMteu0Z2/',
    description: 'Curvas marcantes e um brilho que acompanha seus movimentos. Conheça as argolas apresentadas pela Áurea e consulte as especificações desta peça.',
    specs: [['Categoria', 'Brincos de argola'], ['Material', 'Sob consulta'], ['Tamanhos', 'Sob consulta']] },
  pulseira: { name: 'Composição em Ouro', kind: 'Pulseiras', image: 'pulseira', post: 'p/DfSQF0PFq2U/',
    description: 'Uma composição de pulseiras em ouro 18K para explorar diferentes detalhes e combinações. Consulte as opções e os modelos disponíveis.',
    specs: [['Categoria', 'Pulseiras'], ['Material', 'Ouro 18K'], ['Modelos', 'Sob consulta']] },
  corrente: { name: 'Corrente Piastrine', kind: 'Colar', image: 'corrente', post: 'p/DeJ8gyAlj8b/',
    description: 'Corrente Piastrine maciça em ouro 18K. Uma escolha de presença para usar sozinha ou compor com outras peças. Consulte medidas e disponibilidade.',
    specs: [['Categoria', 'Corrente'], ['Material', 'Ouro 18K maciço'], ['Comprimento', 'Sob consulta']] },
  grumet: { name: 'Grumet Personalizada', kind: 'Pulseira', image: 'grumet', post: 'p/Dc6U8hhFt1b/',
    description: 'Uma pulseira Grumet com identidade própria. Explore com a Áurea as possibilidades de personalização para criar uma peça que represente você.',
    specs: [['Categoria', 'Pulseira Grumet'], ['Personalização', 'Sim, sob encomenda'], ['Material e prazo', 'Sob consulta']] },
  riviera: { name: 'Riviera de Diamantes', kind: 'Colar', image: 'riviera', post: 'p/DcKW3fmlqva/',
    description: 'Ouro branco e diamantes naturais em uma Riviera que valoriza o brilho em cada detalhe. Consulte as características desta joia com a equipe.',
    specs: [['Categoria', 'Colar riviera'], ['Metal', 'Ouro branco'], ['Pedras', 'Diamantes naturais']] }
};
const dialog = $('#product-dialog');
let lastTrigger = null;
function openProduct(id, trigger) {
  const p = products[id]; if (!p) return;
  if (trigger) lastTrigger = trigger;
  $('#dialog-kicker').textContent = `${p.kind} · Seleção Áurea 18K`;
  $('#dialog-title').textContent = p.name;
  $('#dialog-description').textContent = p.description;
  const img = $('#dialog-image'); img.src = `img/${p.image}.jpg`; img.alt = p.name;
  $('#dialog-specs').innerHTML = p.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  $('#dialog-source').href = `https://www.instagram.com/aurea18.k/${p.post}`;
  const others = Object.keys(products).filter(k => k !== id).slice(0, 3);
  $('#dialog-related').innerHTML = others.map(k => `<button data-related="${k}"><img src="img/${products[k].image}.jpg" alt="">${products[k].name}</button>`).join('');
  $$('#dialog-related button').forEach(b => b.addEventListener('click', () => { openProduct(b.dataset.related); dialog.scrollTop = 0; }));
  if (!dialog.open) { dialog.showModal(); document.body.classList.add('locked'); }
  dialog.scrollTop = 0;
}
$$('[data-product]').forEach(el => el.addEventListener('click', () => openProduct(el.dataset.product, el)));
$('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
});
dialog.addEventListener('close', () => { document.body.classList.remove('locked'); lastTrigger?.focus(); });

/* Reveal on scroll */
if ('IntersectionObserver' in window && !reduceMotion) {
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; io.observe(el); });
} else {
  $$('.reveal').forEach(el => el.classList.add('is-visible'));
}

$('#year').textContent = String(new Date().getFullYear());
