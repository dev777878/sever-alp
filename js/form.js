// ============================================
// ОТПРАВКА ЗАЯВКИ
// ============================================
// Токен Telegram и chat_id намеренно НЕ хранятся в браузерном коде:
// заявка уходит на собственный эндпоинт api/lead, а тот уже
// пересылает её в Telegram, используя секреты из окружения сервера.
const LEAD_ENDPOINT = 'api/lead';

const contactForm = document.getElementById('contactForm');

if (contactForm) {
  const statusEl = document.getElementById('formStatus');
  const submitBtn = contactForm.querySelector('.cf-submit');
  const submitText = submitBtn ? submitBtn.querySelector('.cf-submit-text') : null;
  const consent = contactForm.querySelector('input[name="consent"]');
  const consentBlock = contactForm.querySelector('.consent-block');
  const startedAt = Date.now();

  const fields = {
    name: contactForm.querySelector('#name'),
    phone: contactForm.querySelector('#phone'),
    service: contactForm.querySelector('#service'),
    message: contactForm.querySelector('#message')
  };

  const fieldError = (input) => {
    if (!input) return null;
    return document.getElementById(input.id + 'Error');
  };

  const setStatus = (kind, text, link) => {
    if (!statusEl) return;
    statusEl.classList.remove('is-ok', 'is-error');
    statusEl.innerHTML = '';

    if (kind === 'ok') statusEl.classList.add('is-ok');
    if (kind === 'error') statusEl.classList.add('is-error');
    if (!kind) return;

    const mark = document.createElement('span');
    mark.className = 'status-mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = kind === 'ok' ? '✓' : '!';

    const body = document.createElement('span');
    body.className = 'status-text';
    body.textContent = text;

    if (link) {
      body.appendChild(document.createTextNode(' '));
      const a = document.createElement('a');
      a.className = 'status-link';
      a.href = link.href;
      a.textContent = link.label;
      body.appendChild(a);
    }

    statusEl.append(mark, body);
  };

  const showFieldError = (input, message) => {
    const field = input ? input.closest('.field') : null;
    const out = fieldError(input);
    if (field) field.classList.add('is-invalid');
    if (input) input.setAttribute('aria-invalid', 'true');
    if (out) out.textContent = message;
  };

  const clearFieldError = (input) => {
    const field = input ? input.closest('.field') : null;
    const out = fieldError(input);
    if (field) field.classList.remove('is-invalid');
    if (input) input.removeAttribute('aria-invalid');
    if (out) out.textContent = '';
  };

  const showConsentError = (message) => {
    if (!consentBlock) return;
    consentBlock.classList.add('is-invalid');
    const out = document.getElementById('consentError');
    if (out) out.textContent = message;
    consentBlock.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const clearConsentError = () => {
    if (!consentBlock) return;
    consentBlock.classList.remove('is-invalid');
    const out = document.getElementById('consentError');
    if (out) out.textContent = '';
  };

  // Живые поля: ошибка уходит, как только человек начал исправлять
  Object.values(fields).forEach((input) => {
    if (!input) return;
    input.addEventListener('input', () => clearFieldError(input));
    input.addEventListener('change', () => clearFieldError(input));
  });

  if (consent) consent.addEventListener('change', clearConsentError);

  const validate = () => {
    let firstInvalid = null;

    const name = fields.name.value.trim();
    if (name.length < 2) {
      showFieldError(fields.name, 'Укажите имя — хотя бы 2 символа');
      firstInvalid = firstInvalid || fields.name;
    }

    const digits = fields.phone.value.replace(/\D/g, '');
    if (digits.length < 10) {
      showFieldError(fields.phone, 'Укажите телефон полностью — 10 цифр');
      firstInvalid = firstInvalid || fields.phone;
    }

    if (consent && !consent.checked) {
      showConsentError('Нужно согласие на обработку данных — отметьте флажок');
      firstInvalid = firstInvalid || consent;
    }

    return firstInvalid;
  };

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus(null);

    const firstInvalid = validate();
    if (firstInvalid) {
      if (firstInvalid.focus) firstInvalid.focus({ preventScroll: true });
      if (firstInvalid.scrollIntoView) {
        firstInvalid.closest('.field, .consent-block').scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    const formData = new FormData(contactForm);
    const value = (key) => (formData.get(key) || '').toString().trim();

    const payload = {
      name: value('name'),
      phone: value('phone'),
      company: value('company'),
      address: value('address'),
      service: value('service'),
      message: value('message'),
      website: value('website'),
      elapsed: Math.round((Date.now() - startedAt) / 1000)
    };

    if (submitBtn) {
      submitBtn.classList.add('is-loading');
      submitBtn.disabled = true;
    }
    if (submitText) submitText.textContent = 'Отправляем…';

    try {
      const response = await fetch(LEAD_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.status === 429) {
        setStatus('error', 'Слишком много заявок подряд. Попробуйте позже или позвоните:', { href: 'tel:+79522217878', label: '+7 (952) 221-78-78' });
        return;
      }
      if (response.status === 422) {
        setStatus('error', 'Проверьте имя и телефон — сервер не принял заявку. Исправьте и отправьте ещё раз.');
        return;
      }
      if (!response.ok) throw new Error('HTTP ' + response.status);

      contactForm.reset();
      Object.values(fields).forEach(clearFieldError);
      clearConsentError();
      setStatus('ok', 'Заявка отправлена. Свяжемся в течение 30 минут.');
    } catch (error) {
      console.error('Ошибка отправки заявки:', error);
      setStatus('error', 'Не удалось отправить заявку. Позвоните:', { href: 'tel:+79522217878', label: '+7 (952) 221-78-78' });
    } finally {
      if (submitBtn) {
        submitBtn.classList.remove('is-loading');
        submitBtn.disabled = false;
      }
      if (submitText) submitText.textContent = 'Отправить заявку';
    }
  });
}
