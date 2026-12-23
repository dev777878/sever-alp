// ============================================
// ОТПРАВКА ЗАЯВКИ
// ============================================
// Токен Telegram и chat_id намеренно НЕ хранятся в браузерном коде:
// заявка уходит на собственный эндпоинт /api/lead, а тот уже
// пересылает её в Telegram, используя секреты из окружения сервера.
const LEAD_ENDPOINT = 'api/lead';

const contactForm = document.getElementById('contactForm');

if (contactForm) {
  const statusEl = document.getElementById('formStatus');
  const consent = contactForm.querySelector('input[name="consent"]');
  const consentBlock = contactForm.querySelector('.consent-block');
  const startedAt = Date.now();

  const setStatus = (message, kind) => {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.remove('is-ok', 'is-error');
    if (kind) statusEl.classList.add('is-' + kind);
  };

  if (consent) {
    consent.addEventListener('change', () => {
      if (consentBlock) consentBlock.classList.remove('error');
    });
  }

  contactForm.addEventListener('submit', async function (e) {
    e.preventDefault();

    if (consent && !consent.checked) {
      if (consentBlock) {
        consentBlock.classList.add('error');
        consentBlock.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => consentBlock.classList.remove('error'), 2500);
      }
      setStatus('Отметьте согласие на обработку персональных данных.', 'error');
      return;
    }

    const formData = new FormData(this);
    const value = (key) => (formData.get(key) || '').toString().trim();

    const payload = {
      name: value('name'),
      phone: value('phone'),
      company: value('company'),
      address: value('address'),
      service: value('service'),
      message: value('message'),
      website: value('website'),          // поле-ловушка: человек его не видит
      elapsed: Math.round((Date.now() - startedAt) / 1000)
    };

    if (!payload.name || !payload.phone) {
      setStatus('Укажите имя и телефон — без них не сможем связаться.', 'error');
      return;
    }

    const submitBtn = this.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Отправляем…';
    submitBtn.disabled = true;
    setStatus('', null);

    try {
      const response = await fetch(LEAD_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.status === 429) {
        setStatus('Слишком много заявок подряд. Позвоните: +7 (952) 221-78-78', 'error');
        return;
      }

      if (!response.ok) throw new Error('HTTP ' + response.status);

      this.reset();
      setStatus('Заявка отправлена. Свяжемся в течение 30 минут.', 'ok');
    } catch (error) {
      console.error('Ошибка отправки заявки:', error);
      setStatus('Не удалось отправить. Позвоните: +7 (952) 221-78-78', 'error');
    } finally {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  });
}
