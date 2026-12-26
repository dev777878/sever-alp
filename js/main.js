// ============================================
// СЕВЕР-АЛЬП — интерфейс
// ============================================
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Hero: сначала сцена очищается, затем появляется текст ---
  (function () {
    const root = document.documentElement;
    const hero = document.querySelector('.hero');
    const media = document.querySelector('.hero-media');
    if (!hero || !media) return;

    const play = () => {
      if (reduceMotion) {
        root.classList.remove('hero-pending');
        return;
      }
      // CSS-анимации с both удерживают стартовое состояние до своей задержки,
      // поэтому снимаем глобальное скрытие сразу — текст проявится без паузы.
      root.classList.add('hero-playing');
      root.classList.remove('hero-pending');
    };

    let started = false;
    const startOnce = () => {
      if (started) return;
      started = true;
      play();
    };

    const backgroundUrl = new URL('images/hero/hero-cleaner.webp', document.baseURI).href;
    const preload = new Image();
    preload.onload = startOnce;
    preload.onerror = startOnce;
    preload.src = backgroundUrl;
    if (preload.complete && preload.naturalWidth) startOnce();
  })();

  // --- Шапка: тёмная поверх hero, светлая после него ---
  const header = document.getElementById('header');
  const hero = document.querySelector('.hero');

  if (header && hero) {
    let ticking = false;

    const updateHeader = () => {
      const heroBottom = hero.getBoundingClientRect().bottom;
      header.classList.toggle('scrolled', heroBottom <= header.offsetHeight);
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(updateHeader);
        ticking = true;
      }
    }, { passive: true });

    window.addEventListener('resize', updateHeader);
    updateHeader();
  }

  // --- Интерактивный город: сезон, список и точки на миниатюре ---
  (function () {
    const city = document.querySelector('.city');
    if (!city) return;

    const list = document.querySelector('.city-list');
    const image = document.getElementById('cityImage');
    const lead = document.getElementById('cityLead');
    const numOut = document.getElementById('cityNum');
    const countOut = document.getElementById('cityCount');
    const titleOut = document.getElementById('cityTitle');
    const textOut = document.getElementById('cityText');
    const priceOut = document.getElementById('cityPrice');
    const captionOut = document.getElementById('cityCaption');
    const detailImage = document.getElementById('cityDetailImage');
    const detailImageLink = document.getElementById('cityServiceImageLink');
    const serviceLink = document.getElementById('cityServiceLink');
    const seasonButtons = Array.from(document.querySelectorAll('.season-button'));

    const seasons = {
      winter: {
        lead: 'Зимние работы на хрущёвках и доходных домах Петербурга: кровли и наледь, гирлянды, ремонт фасадов, монтаж и сетки от птиц.',
        image: 'images/city/piter-yard.webp',
        srcset: 'images/city/piter-yard-1024.webp 1024w, images/city/piter-yard.webp 1536w',
        alt: 'Зимний миниатюрный двор в центре Петербурга: хрущёвки с сосульками, альпинист на панельных швах, доходный дом с аркой и сетка на балконе; вдали купол и шпиль.',
        initial: 'roof',
        items: [
          { id: 'roof', slug: 'roof-cleaning', image: 'images/city/winter-roof.webp', title: 'Кровли и наледь', text: 'Очистка кровель от снега и наледи, удаление сосулек, аварийное вскрытие. Выезд в день обращения.', price: 'от 150 ₽/м²', x: 14.5, y: 35.3, w: 4.6, h: 10.0 },
          { id: 'garland', slug: 'garlands', image: 'images/city/winter-garland.webp', title: 'Монтаж гирлянд и украшений', text: 'Новогодняя гирлянда на карнизе, балконах и фасаде: монтаж перед праздниками и демонтаж после. Работаем на верёвках, без лесов и автовышки.', price: 'По смете', x: 39.7, y: 51.3, w: 3.6, h: 9.6, focus: 62, left: false },
          { id: 'facade', slug: 'facade-repair', image: 'images/city/winter-facade.webp', title: 'Фасады и ремонт', text: 'Покраска фасадов, антикоррозийная обработка, ремонт штукатурки и мягкой кровли.', price: 'от 350 ₽/м²', x: 10.7, y: 44.2, w: 3.2, h: 8.4 },
          { id: 'mount', slug: 'high-mounting', image: 'images/city/winter-mount.webp', title: 'Монтаж и такелаж', text: 'Монтаж вывесок, антенн и грозозащиты на любой высоте — от карниза до шпиля.', price: 'от 3 000 ₽/шт', x: 42.9, y: 23.7, w: 3.2, h: 8.2, left: true },
          { id: 'nets', slug: 'bird-nets', image: 'images/city/winter-nets.webp', title: 'Сетки от птиц', text: 'Защитные сетки на балконах, чердаках и карнизах. Монтаж без лесов и техники.', price: 'от 400 ₽/пог.м', x: 86.7, y: 45.2, w: 3.2, h: 8.2, left: true }
        ]
      },
      summer: {
        lead: 'Летние работы на фасадах и кровлях Петербурга: мойка стекла, герметизация швов, монтаж баннеров и подъём грузов. Выберите объект.',
        image: 'images/city/piter-summer.webp',
        srcset: 'images/city/piter-summer-1024.webp 1024w, images/city/piter-summer.webp 1536w',
        alt: 'Светлая летняя миниатюра центра Петербурга: стекломойщик на стеклянном Лахта-центре, установка кондиционера, штукатурка и покраска фасадов, монтаж водосточной трубы.',
        initial: 'glass',
        items: [
          { id: 'glass', slug: 'klining', image: 'images/city/klining-lakhta.webp', title: 'Высотная мойка стекла', text: 'Мойка остекления на высотных зданиях. Альпинисты работают на верёвках со скребками и сгонами. Фото — пример задачи на стеклянном фасаде.', price: 'По смете', x: 36.2, y: 22.2, w: 3.4, h: 8.6, left: true },
          { id: 'ac', slug: 'air-conditioners', image: 'images/city/conditioners.webp', title: 'Установка кондиционеров', text: 'Монтаж наружных блоков кондиционеров на фасадах с промышленным альпинизмом, без привлечения подъёмной техники.', price: 'По смете', x: 20.8, y: 40.4, w: 4.6, h: 10.4, left: false },
          { id: 'pipe', slug: 'pipes', image: 'images/city/pipes.webp', title: 'Монтаж труб и водостоков', text: 'Установка и замена водосточных труб, креплений и фасадных коммуникаций на высоте.', price: 'По смете', x: 72.5, y: 45.0, w: 3.0, h: 8.4, left: false },
          { id: 'plaster', slug: 'plastering', image: 'images/city/plaster.webp', title: 'Штукатурка фасадов', text: 'Восстановление штукатурного слоя и локальный ремонт фасада. На фото показан пример ремонта фасада.', price: 'от 350 ₽/м²', x: 56.7, y: 42.2, w: 3.4, h: 8.6, left: false },
          { id: 'paint', slug: 'painting', image: 'images/city/painting.webp', title: 'Покраска фасадов', text: 'Окраска и обновление фасадов на высоте. На фото — пример покраски фасада.', price: 'от 350 ₽/м²', x: 87.5, y: 50.3, w: 3.4, h: 8.8, left: false },
          { id: 'seams', slug: 'sealing', image: 'images/city/winter-seams.webp', title: 'Межпанельные швы', text: 'Герметизация и ремонт стыков панельных домов, утепление швов. Гарантия до 36 месяцев.', price: 'от 450 ₽/пог.м', x: 44.8, y: 25.0, w: 3.4, h: 8.6, left: false },
          { id: 'banners', slug: 'banners', image: 'images/city/banners.webp', title: 'Баннеры и наружная реклама', text: 'Монтаж и демонтаж баннеров, вывесок и наружной рекламы на фасадах. Крепим на надёжные узлы, работаем без лесов.', price: 'По смете', x: 64.3, y: 39.4, w: 3.6, h: 8.8, focus: 50, left: false },
          { id: 'lifting', slug: 'lifting', image: 'images/city/lifting.webp', title: 'Подъём грузов', text: 'Поднимаем строительные материалы, мебель и оборудование на этаж через окно или балкон. Такелаж на верёвках, без подъёмника.', price: 'По смете', x: 25.8, y: 67.4, w: 4.2, h: 8.2, focus: 62, left: false }
        ]
      },
      special: {
        lead: 'Нестандартные задачи на высоте: доставка цветов и подарков в окно, визит Деда Мороза и Снегурочки, помощь «мужа на час» и спасение в ЧС. Работаем аккуратно, в верёвочной системе и с белой каской.',
        image: 'images/city/special-yard.webp',
        srcset: 'images/city/special-yard-1024.webp 1024w, images/city/special-yard.webp 1536w',
        alt: 'Праздничный зимний Петербург в миниатюре: альпинисты на верёвках поднимают цветы к окну, Дед Мороз и Снегурочка спускаются к окну с подарками, курьер передаёт подарок, мастер чинит окно, спасатель помогает человеку у окна.',
        initial: 'flowers',
        items: [
          { id: 'flowers', slug: 'flowers-to-window', image: 'images/city/special-flowers.webp', title: 'Доставка цветов в окно', text: 'Поднимаем букет на верёвках к окну любого этажа: романтический сюрприз, день рождения или просто «без повода». Курьер остаётся на земле, букет — у вашего окна.', price: 'от 2 500 ₽', x: 59.6, y: 40.2, w: 4.0, h: 8.4, focus: 48, left: true },
          { id: 'dedmoroz', slug: 'ded-moroz', image: 'images/city/special-dedmoroz.webp', title: 'Дед Мороз и Снегурочка в окно', text: 'Поздравление с Новым годом прямо к окну: Дед Мороз и Снегурочка спускаются на верёвках, вручают подарок и стихотворение. Детям и взрослым — одинаково волшебно.', price: 'от 4 000 ₽', x: 75.8, y: 46.1, w: 4.6, h: 8.6, focus: 58, left: false },
          { id: 'gift', slug: 'gift-to-window', image: 'images/city/special-gift.webp', title: 'Подарок в окно', text: 'Передаём подарок или сюрприз к окну квартиры: коробка, корзина или авторская упаковка. Подъём в верёвочной системе — без лифта и лестниц.', price: 'от 1 500 ₽', x: 18.9, y: 44.5, w: 3.6, h: 9.0, focus: 52, left: false },
          { id: 'handyman', slug: 'handyman', image: 'images/city/special-handyman.webp', title: 'Муж на час в окно', text: 'Мелкий ремонт окон, ручек, жалюзи, кондиционеров и креплений, когда в квартиру не попасть или этаж высокий. Мастер работает снаружи на верёвках.', price: 'от 1 200 ₽', x: 40.2, y: 21.5, w: 3.2, h: 8.2, focus: 55, left: true },
          { id: 'rescue', slug: 'rescue', image: 'images/city/special-rescue.webp', title: 'Спасение / ЧС', text: 'Аварийная помощь: запертые окна, помощь человеку на высоте, упавшие предметы, доступ в квартиру при ЧС. Выезд в течение часа, круглосуточно.', price: 'от 3 000 ₽', x: 93.5, y: 44.8, w: 4.0, h: 8.6, focus: 58, left: true }
        ]
      }
    };

    let season = 'winter';
    let activeId = seasons[season].initial;
    let imageRequest = 0;
    let detailImageRequest = 0;

    const renderItems = () => {
      const current = seasons[season];
      list.innerHTML = current.items.map((item, index) => `
        <li><button class="city-item${item.id === activeId ? ' is-active' : ''}" type="button" data-part="${item.id}" aria-pressed="${item.id === activeId}">
          <span class="ci-num">${index + 1}</span>
          <span class="ci-title">${item.title}</span>
          <svg class="ci-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13L13 3M6 3h7v7"/></svg>
        </button></li>`).join('');

      const hotspots = current.items.map((item, index) => `
        <button class="hot" type="button" data-part="${item.id}" style="--x:${item.x}%;--y:${item.y}%;--w:${item.w || 4}%;--h:${item.h || 9}%" aria-label="${index + 1}. ${item.title}" aria-pressed="${item.id === activeId}">
          <span class="hot-num" aria-hidden="true">${index + 1}</span>
        </button>`).join('');
      city.querySelector('.city-hotspots').innerHTML = hotspots;

      list.querySelectorAll('.city-item').forEach((button) => {
        button.addEventListener('click', () => setActive(button.dataset.part));
      });
      city.querySelectorAll('.hot').forEach((button) => {
        button.addEventListener('click', () => setActive(button.dataset.part));
        button.addEventListener('focus', () => setActive(button.dataset.part));
      });

      if (lead) lead.textContent = current.lead;
      if (countOut) countOut.textContent = String(current.items.length);
      city.dataset.season = season;
      if (image) {
        const request = ++imageRequest;
        image.alt = current.alt;
        image.classList.add('is-changing');
        const preload = new Image();
        preload.src = current.image;
        preload.onload = () => {
          if (request !== imageRequest) return;
          image.srcset = current.srcset;
          image.src = current.image;
          const finish = () => {
            if (request === imageRequest) image.classList.remove('is-changing');
          };
          if (image.decode) image.decode().then(finish, finish);
          else finish();
        };
        preload.onerror = () => {
          if (request === imageRequest) image.classList.remove('is-changing');
        };
      }
      setActive(activeId);
    };

    function setActive(id) {
      const item = seasons[season].items.find((candidate) => candidate.id === id);
      if (!item) return;
      activeId = id;
      city.dataset.active = id;
      city.style.setProperty('--spot-x', `${item.x}%`);
      city.style.setProperty('--spot-y', `${item.y}%`);

      list.querySelectorAll('.city-item').forEach((button) => {
        const active = button.dataset.part === id;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      city.querySelectorAll('.hot').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.part === id));
      });

      const index = seasons[season].items.indexOf(item) + 1;
      if (numOut) numOut.textContent = String(index);
      if (titleOut) titleOut.textContent = item.title;
      if (textOut) textOut.textContent = item.text;
      if (priceOut) priceOut.textContent = item.price;
      if (captionOut) {
        captionOut.innerHTML = `<b>${index}</b> ${item.title}`;
      }
      if (detailImage && item.image) {
        const request = ++detailImageRequest;
        detailImage.style.setProperty('--focus', `${item.focus || 35}%`);
        detailImage.classList.add('is-changing');
        const nextImage = new Image();
        nextImage.onload = () => {
          if (request !== detailImageRequest) return;
          detailImage.src = item.image;
          detailImage.alt = `${item.title}: альпинист в защитной экипировке выполняет высотные работы`;
          detailImage.style.setProperty('--focus', `${item.focus || 35}%`);
          detailImage.classList.remove('is-changing');
        };
        nextImage.onerror = () => {
          if (request === detailImageRequest) detailImage.classList.remove('is-changing');
        };
        nextImage.src = item.image;
      }
      if (item.slug) {
        const route = new URL(`${item.slug}/index.html`, window.location.href).href;
        if (serviceLink) {
          serviceLink.href = route;
          serviceLink.setAttribute('aria-label', `Этапы и виды работ: ${item.title}`);
        }
        if (detailImageLink) {
          detailImageLink.href = route;
          detailImageLink.setAttribute('aria-label', `Открыть страницу: ${item.title}`);
        }
      }
    }

    seasonButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const next = button.dataset.season;
        if (!seasons[next] || next === season) return;
        season = next;
        activeId = seasons[season].initial;
        seasonButtons.forEach((control) => {
          const active = control.dataset.season === season;
          control.classList.toggle('is-active', active);
          control.setAttribute('aria-pressed', String(active));
        });
        renderItems();
      });
    });

    renderItems();
  })();

  // --- Мобильное меню ---
  const navToggle = document.getElementById('navToggle');
  const nav = document.getElementById('nav');

  if (navToggle && nav) {
    const setMenu = (open) => {
      nav.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    };

    navToggle.addEventListener('click', () => {
      setMenu(!nav.classList.contains('is-open'));
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        navToggle.focus();
      }
    });
  }

  // --- Предвыбор услуги по ссылке со страницы маршрута ---
  (function () {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('service');
    if (!requested) return;

    const select = document.getElementById('service');
    const message = document.getElementById('message');
    if (select && Array.from(select.options).some((option) => option.value === requested)) {
      select.value = requested;
    }
    if (message && !message.value) {
      const title = select?.selectedOptions?.[0]?.textContent || '';
      if (title) message.value = `Прошу рассчитать стоимость: ${title}.`;
    }
    const target = document.getElementById('contact');
    if (target && window.location.hash === '#contact') {
      window.requestAnimationFrame(() => target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }));
    }
  })();

  // --- Плавный скролл по якорям (с учётом фиксированной шапки) ---
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start'
      });
      if (history.replaceState) history.replaceState(null, '', href);
    });
  });

  // --- FAQ ---
  document.querySelectorAll('.faq-question').forEach((button) => {
    button.addEventListener('click', () => {
      const item = button.closest('.faq-item');
      const isActive = item.classList.contains('active');

      document.querySelectorAll('.faq-item').forEach((i) => {
        i.classList.remove('active');
        const q = i.querySelector('.faq-question');
        if (q) q.setAttribute('aria-expanded', 'false');
      });

      if (!isActive) {
        item.classList.add('active');
        button.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // --- Калькулятор ---
  (function () {
    const form = document.querySelector('.calc-form');
    if (!form) return;

    const typeField = document.getElementById('calcService');
    const volumeField = document.getElementById('calcVolume');
    const complexityField = document.getElementById('calcComplexity');
    const urgencyField = document.getElementById('calcUrgency');

    const priceOut = document.getElementById('calcPrice');
    const baseOut = document.getElementById('breakBase');
    const complexityOut = document.getElementById('breakComplexity');
    const urgencyOut = document.getElementById('breakUrgency');

    const money = (value) => Math.round(value).toLocaleString('ru-RU') + ' ₽';

    function calculate() {
      if (!typeField || !volumeField) return;

      const basePrice = parseFloat(typeField.value) || 0;
      const volume = parseFloat(volumeField.value) || 0;
      const complexity = complexityField ? parseFloat(complexityField.value) || 1 : 1;
      const urgency = urgencyField ? parseFloat(urgencyField.value) || 1 : 1;

      if (baseOut) baseOut.textContent = volume > 0 ? money(basePrice * volume) : '—';
      if (complexityOut) complexityOut.textContent = '×' + complexity;
      if (urgencyOut) urgencyOut.textContent = '×' + urgency;

      if (priceOut) {
        priceOut.textContent = volume > 0
          ? money(basePrice * volume * complexity * urgency)
          : '—';
      }
    }

    [typeField, volumeField, complexityField, urgencyField].forEach((field) => {
      if (!field) return;
      field.addEventListener('input', calculate);
      field.addEventListener('change', calculate);
    });

    calculate();
  })();

  // --- Попап: один раз за сессию, не поверх первого экрана ---
  (function () {
    const popup = document.getElementById('popup');
    if (!popup) return;

    const closeBtn = document.getElementById('popupClose');
    const KEY = 'sever-alp-popup-shown';

    const open = () => {
      if (sessionStorage.getItem(KEY)) return;
      popup.classList.add('active');
      sessionStorage.setItem(KEY, '1');
    };

    const close = () => popup.classList.remove('active');

    if (closeBtn) closeBtn.addEventListener('click', close);
    popup.querySelectorAll('[data-close-popup]').forEach((el) => {
      el.addEventListener('click', close);
    });
    popup.addEventListener('click', (e) => {
      if (e.target === popup) close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && popup.classList.contains('active')) close();
    });

    // Показываем, когда человек уже посмотрел страницу: после 45 сек
    // или при попытке увести курсор за верх окна (exit intent)
    const timer = setTimeout(open, 45000);
    document.addEventListener('mouseout', (e) => {
      if (e.clientY <= 0 && e.relatedTarget === null) {
        clearTimeout(timer);
        open();
      }
    });
  })();
})();
