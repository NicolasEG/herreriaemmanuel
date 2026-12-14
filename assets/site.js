document.documentElement.classList.add('js');

const toggle = document.querySelector('.toggle');
const menu = document.querySelector('nav');
function closeMenu() {
  menu.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}
toggle.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', String(menu.classList.toggle('open')));
});
menu.addEventListener('click', closeMenu);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    closeMenu();
    toggle.focus();
  }
});

const dialog = document.querySelector('dialog');
const dialogImage = dialog.querySelector('img');
for (const photo of document.querySelectorAll('[data-photo]')) {
  photo.addEventListener('click', event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialogImage.src = photo.href;
    dialogImage.alt = photo.querySelector('img').alt;
    dialog.showModal();
  });
}
dialog.querySelector('button').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

if (typeof window !== 'undefined') {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window && !motion.matches) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -4% 0px' });
    const blocks = document.querySelectorAll(
      '.story>*,.process>div,.process li,.showcase h2,.showcase p,.options a,.service-row>*,.contact-grid form>h1,.contact-grid form>p,' +
      '.form-row,form>label,form>button,.contact-photo,.contact-body,.guide>*,' +
      '.work-grid figure,.closing,.parallax .wrap'
    );
    blocks.forEach((block, index) => {
      block.style.setProperty('--delay', (index % 3) * 65 + 'ms');
      block.classList.add('reveal');
      observer.observe(block);
    });
  }
  const hero = document.querySelector('.hero');
  const scene = document.querySelector('.parallax');
  if (scene) {
    let frame = 0;
    function draw() {
      frame = 0;
      const bounds = hero.getBoundingClientRect();
      document.querySelector('header').classList.toggle('over-photo', bounds.bottom > 65);
      const travel = motion.matches ? 0 : Math.min(1, Math.max(0, -bounds.top / bounds.height));
      hero.style.setProperty('--travel', String(travel));
      const rect = scene.getBoundingClientRect();
      const progress = (innerHeight - rect.top) / (innerHeight + rect.height);
      const position = motion.matches ? 0 : Math.max(-1, Math.min(1, progress * 2 - 1));
      scene.style.setProperty('--parallax', (position * rect.height * .215).toFixed(2) + 'px');
      scene.style.setProperty('--zoom', String(1 + Math.abs(position) * .065));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('load', schedule);
    motion.addEventListener?.('change', schedule);
    draw();
  }
  document.addEventListener('click', event => {
    if (!event.target.closest('header')) closeMenu();
  });
  window.matchMedia('(max-width:800px)').addEventListener?.('change', closeMenu);
}

const form = document.querySelector('[data-contact]');
if (form) {
  const query = new URLSearchParams(location.search).get('servicio');
  const select = form.elements.servicio;
  if (query !== null && /^[012]$/.test(query)) select.selectedIndex = Number(query) + 1;
  const result = form.querySelector('[data-result]');
  const message = form.querySelector('[data-message]');
  const status = form.querySelector('[data-status]');
  form.addEventListener('input', () => {
    result.hidden = true;
    status.textContent = '';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(form);
    message.value = [
      'Hola, Herrería Emmanuel. Soy ' + fields.get('nombre').trim() + ', de ' + fields.get('localidad').trim() + '.',
      'Quisiera pedir un presupuesto por ' + fields.get('servicio').toLowerCase() + '.',
      fields.get('detalles').trim()
    ].join('\n\n');
    result.hidden = false;
    status.textContent = 'Copiá el mensaje y pegalo en el chat de Instagram.';
    message.focus();
  });
  form.querySelector('[data-copy]').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(message.value);
      status.textContent = 'Mensaje copiado.';
    } catch {
      message.focus();
      message.select();
      status.textContent = 'El mensaje está seleccionado. Podés copiarlo desde el teclado o el menú del celular.';
    }
  });
}

const selector = document.querySelector('.isel');
if (selector) {
  const options = [...selector.querySelectorAll('[role="radio"]')];
  function activate(index) {
    options.forEach((option, i) => {
      option.setAttribute('aria-checked', String(i === index));
      option.tabIndex = i === index ? 0 : -1;
    });
  }
  options.forEach((option, index) => {
    option.addEventListener('click', () => activate(index));
    option.addEventListener('keydown', event => {
      const next = (index + 1) % options.length;
      const previous = (index + options.length - 1) % options.length;
      const keys = {
        ArrowLeft: previous, ArrowUp: previous, ArrowDown: next, ArrowRight: next,
        Home: 0, End: options.length - 1
      };
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      activate(keys[event.key]);
      options[keys[event.key]].focus();
    });
  });
  if ('IntersectionObserver' in window) {
    const entrance = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      selector.dataset.shown = 'true';
      entrance.disconnect();
    }, {threshold: .15});
    entrance.observe(selector);
  } else {
    selector.dataset.shown = 'true';
  }
}
