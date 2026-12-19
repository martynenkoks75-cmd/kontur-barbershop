const goods = {
  "cut": {
    "name": "Мужская стрижка",
    "category": "Услуги",
    "price": 1200,
    "description": "45 минут. Консультация, стрижка, укладка и рекомендации по уходу."
  },
  "beard": {
    "name": "Моделирование бороды",
    "category": "Услуги",
    "price": 750,
    "description": "30 минут. Подберём форму бороды, оформим контуры и нанесём масло."
  },
  "clay": {
    "name": "Матовая глина",
    "category": "Укладка",
    "price": 900,
    "description": "75 мл. Плотная фиксация и матовый финиш для коротких волос."
  },
  "oil": {
    "name": "Масло для бороды",
    "category": "Уход",
    "price": 650,
    "description": "30 мл. Лёгкое масло для ежедневного ухода за бородой."
  }
};
const byId = (id) => document.getElementById(id);
const read = (key) => {
  try { return localStorage.getItem('kontur:' + key); } catch { return null; }
};
const save = (key, value) => {
  try { localStorage.setItem('kontur:' + key, value); } catch {}
};
const money = (amount) => amount.toLocaleString('ru-RU') + ' ₽';
let cart = {};
try {
  const stored = JSON.parse(read('cart') || '{}');
  cart = Object.fromEntries(Object.keys(goods).filter((key) => Number.isInteger(stored?.[key]) && stored[key] > 0 && stored[key] <= 99).map((key) => [key, stored[key]]));
} catch {}
const count = () => Object.values(cart).reduce((sum, qty) => sum + qty, 0);
const total = () => Object.entries(cart).reduce((sum, [key, qty]) => sum + goods[key].price * qty, 0);

function renderCart() {
  byId('cart-count').textContent = String(count());
  const items = byId('cart-items');
  if (items) {
    items.replaceChildren();
    for (const [key, qty] of Object.entries(cart)) {
      const row = document.createElement('div');
      row.className = 'cart-row';
      const label = document.createElement('span');
      label.textContent = goods[key].name + ' · ' + qty + ' × ' + money(goods[key].price);
      const remove = document.createElement('button');
      remove.className = 'button button--plain';
      remove.textContent = 'Убрать одну';
      remove.setAttribute('aria-label', 'Убрать одну позицию: ' + goods[key].name);
      remove.addEventListener('click', () => {
        if (--cart[key] === 0) delete cart[key];
        save('cart', JSON.stringify(cart));
        renderCart();
      });
      row.append(label, remove);
      items.append(row);
    }
    byId('cart-total').textContent = count() ? 'Итого: ' + money(total()) : 'Корзина пуста.';
    byId('cart-next').hidden = !count();
  }
  if (byId('order')) {
    byId('order').hidden = !count();
    byId('order-summary').textContent = count() ? count() + ' поз. · ' + money(total()) : 'Корзина пуста. Выберите услугу или товар в каталоге.';
  }
}
renderCart();

const query = new URLSearchParams(location.search);
const filter = byId('filter');
if (filter) {
  function applyFilter() {
    document.querySelectorAll('[data-category]').forEach((item) => {
      item.hidden = Boolean(filter.value && item.dataset.category !== filter.value);
    });
  }
  const category = query.get('category');
  if ([...filter.options].some((option) => option.value === category)) filter.value = category;
  filter.addEventListener('change', applyFilter);
  applyFilter();
}
if (byId('product')) {
  const requested = query.get('id');
  const id = Object.hasOwn(goods, requested) ? requested : 'cut';
  const product = goods[id];
  document.title = product.name + ' — Контур';
  byId('product-name').textContent = product.name;
  byId('product-image').src = 'assets/' + id + '.png';
  byId('product-text').textContent = product.description;
  byId('product-price').textContent = money(product.price);
  byId('add').addEventListener('click', () => {
    const quantity = cart[id] || 0;
    if (quantity >= 99) {
      byId('product-result').textContent = 'Достигнут предел количества.';
      return;
    }
    cart[id] = quantity + 1;
    save('cart', JSON.stringify(cart));
    renderCart();
    byId('product-result').textContent = 'В корзине: ' + cart[id] + ' шт.';
  });
}
byId('order')?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!count()) return;
  const summary = money(total());
  event.currentTarget.reset();
  cart = {};
  save('cart', '{}');
  renderCart();
  byId('order-summary').textContent = '';
  byId('order-result').textContent = 'Учебная заявка создана. Сумма: ' + summary;
});
document.querySelector('[data-form="feedback"]')?.addEventListener('submit', (event) => {
  event.preventDefault();
  event.currentTarget.querySelector('output').textContent = 'Поля заполнены корректно. Это демонстрационная форма.';
});
const categories = byId('categories');
if (categories) {
  let slide = 0;
  document.querySelectorAll('[data-slide]').forEach((button) => {
    button.addEventListener('click', () => {
      const slides = [...categories.children];
      const width = slides[1].offsetLeft - slides[0].offsetLeft;
      slide = Math.round(categories.scrollLeft / width);
      slide = (slide + Number(button.dataset.slide) + slides.length) % slides.length;
      categories.scrollTo({ left: slide * width, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    });
  });
}
const story = byId('story');
if (story) {
  const reviews = [
    ['Илья', 'Обсудили длину заранее. Укладку легко повторить дома.'],
    ['Артём', 'Понравилось, как мастер оформил линию бороды.'],
    ['Денис', 'Подобрали стрижку под форму головы и показали, как пользоваться глиной.']
  ];
  let current = 0;
  let timer;
  function showStory(index) {
    current = (index + reviews.length) % reviews.length;
    byId('story-author').textContent = reviews[current][0];
    byId('story-text').textContent = reviews[current][1];
    byId('story-progress').value = current + 1;
    document.querySelector('[data-story-step="-1"]').disabled = current === 0;
    document.querySelector('[data-story-step="1"]').textContent = current === reviews.length - 1 ? 'Готово' : 'Далее';
    clearTimeout(timer);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      timer = setTimeout(advanceStory, 6500);
    }
  }
  function advanceStory() {
    if (current === reviews.length - 1) story.close();
    else showStory(current + 1);
  }
  document.querySelectorAll('[data-story]').forEach((button) => {
    button.addEventListener('click', () => {
      story.showModal();
      showStory(Number(button.dataset.story));
    });
  });
  document.querySelector('[data-story-step="-1"]').addEventListener('click', () => showStory(current - 1));
  document.querySelector('[data-story-step="1"]').addEventListener('click', advanceStory);
  story.addEventListener('close', () => clearTimeout(timer));
}
if (byId('countdown')) {
  const previous = Number(read('deadline'));
  const deadline = previous > 0 ? previous : Date.now() + 48 * 3600000;
  save('deadline', String(deadline));
  function updateTimer() {
    const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    byId('countdown').textContent = seconds === 0 ? 'Акция завершена' : [
      Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60
    ].map((value) => String(value).padStart(2, '0')).join(':');
  }
  updateTimer();
  setInterval(updateTimer, 1000);
}
const install = byId('install');
if (install) {
  let pending;
  if (read('install-closed') || matchMedia('(display-mode: standalone)').matches || navigator.standalone) install.hidden = true;
  byId('install-close').addEventListener('click', () => {
    save('install-closed', '1');
    install.hidden = true;
  });
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    pending = event;
    byId('install-now').hidden = false;
    byId('install-hint').textContent = 'Открывайте услуги и каталог с главного экрана даже офлайн.';
  });
  byId('install-now').addEventListener('click', async () => {
    if (!pending) return;
    const prompt = pending;
    pending = null;
    byId('install-now').hidden = true;
    try {
      await prompt.prompt();
      if ((await prompt.userChoice).outcome === 'accepted') install.hidden = true;
    } catch {}
    byId('install-hint').textContent = 'Для установки также можно воспользоваться меню браузера.';
  });
  window.addEventListener('appinstalled', () => { install.hidden = true; });
}
if ('serviceWorker' in navigator && window.isSecureContext && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(console.error);
}
