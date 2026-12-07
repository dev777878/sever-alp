// ============================================
// ПЕРЕКЛЮЧЕНИЕ ШАПКИ НА ГРАНИЦЕ HERO
// ============================================
(function() {
  const header = document.querySelector('.header');
  const hero = document.querySelector('.hero');
  
  if (!header || !hero) return;

  let ticking = false;

  function updateHeader() {
    // Получаем нижнюю границу Hero
    const heroBottom = hero.getBoundingClientRect().bottom;
    const headerHeight = header.offsetHeight;
    
    // Если нижняя граница Hero выше верха шапки — значит шапка уже на штукатурке
    if (heroBottom <= headerHeight) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    
    ticking = false;
  }

  window.addEventListener('scroll', function() {
    if (!ticking) {
      requestAnimationFrame(updateHeader);
      ticking = true;
    }
  }, { passive: true });

  // При загрузке и изменении размера окна
  updateHeader();
  window.addEventListener('resize', updateHeader);
})();

// ============================================
// ПЛАВНЫЙ СКРОЛЛ ПО ЯКОРЯМ
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if (href === '#') return;
    
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// ============================================
// FAQ — АККОРДЕОН
// ============================================
document.querySelectorAll('.faq-question').forEach(button => {
  button.addEventListener('click', () => {
    const item = button.parentElement;
    const isActive = item.classList.contains('active');
    
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));
    
    if (!isActive) {
      item.classList.add('active');
    }
  });
});

// ============================================
// КАЛЬКУЛЯТОР
// ============================================
(function() {
  const calcForm = document.querySelector('.calc-form');
  if (!calcForm) return;

  const typeSelect = calcForm.querySelector('select[name="type"]') || calcForm.querySelector('select');
  const volumeInput = calcForm.querySelector('input[name="volume"]') || calcForm.querySelector('input[type="number"]');
  const complexitySelect = calcForm.querySelector('select[name="complexity"]');
  const urgencySelect = calcForm.querySelector('select[name="urgency"]');
  const resultPrice = document.querySelector('.calc-result-price');

  const prices = {
    'snow': 150,
    'icicles': 300,
    'sealing': 450,
    'roof': 600,
    'painting': 350,
    'signs': 3000,
    'nets': 400
  };

  function calculate() {
    if (!typeSelect || !volumeInput) return;

    const type = typeSelect.value;
    const volume = parseFloat(volumeInput.value) || 0;
    const complexity = complexitySelect ? parseFloat(complexitySelect.value) : 1;
    const urgency = urgencySelect ? parseFloat(urgencySelect.value) : 1;

    const basePrice = prices[type] || 0;
    const total = basePrice * volume * complexity * urgency;

    if (resultPrice) {
      resultPrice.textContent = Math.round(total).toLocaleString('ru-RU') + ' ₽';
    }
  }

  if (typeSelect) typeSelect.addEventListener('change', calculate);
  if (volumeInput) volumeInput.addEventListener('input', calculate);
  if (complexitySelect) complexitySelect.addEventListener('change', calculate);
  if (urgencySelect) urgencySelect.addEventListener('change', calculate);
})();

// ============================================
// POP-UP (ЗИМНЯЯ АКЦИЯ)
// ============================================
(function() {
  const popup = document.querySelector('.popup-overlay');
  const closeBtn = document.querySelector('.popup-close');
  
  if (!popup) return;

  setTimeout(() => {
    popup.classList.add('active');
  }, 3000);

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      popup.classList.remove('active');
    });
  }

  popup.addEventListener('click', (e) => {
    if (e.target === popup) {
      popup.classList.remove('active');
    }
  });
})();

// ============================================
// ВАЛИДАЦИЯ СОГЛАСИЯ НА ОБРАБОТКУ ПД
// ============================================
(function() {
  const form = document.querySelector('.contact-form');
  if (!form) return;

  form.addEventListener('submit', function(e) {
    const consent = form.querySelector('input[name="consent"]');
    const consentBlock = form.querySelector('.consent-block');

    if (!consent.checked) {
      e.preventDefault();
      consentBlock.classList.add('error');
      
      // Убираем подсветку через 2 секунды
      setTimeout(() => {
        consentBlock.classList.remove('error');
      }, 2000);
      
      // Прокрутка к чекбоксу
      consentBlock.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center' 
      });
      
      return false;
    }
  });

  // Убираем ошибку при клике на чекбокс
  const consentCheckbox = document.querySelector('input[name="consent"]');
  if (consentCheckbox) {
    consentCheckbox.addEventListener('change', function() {
      const block = this.closest('.consent-block');
      if (block) block.classList.remove('error');
    });
  }
})();
