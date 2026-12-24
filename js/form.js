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

  // --- Маска телефона: +7 (999) 123-45-67 ---
  (function () {
    const phone = fields.phone;
    if (!phone) return;

    const MAX_DIGITS = 10;

    // Оставляем только национальный номер: без +7 и без ведущей 8
    const nationalDigits = (raw) => {
      let digits = String(raw).replace(/\D/g, '');
      if (digits.startsWith('8')) digits = digits.slice(1);
      else if (digits.startsWith('7')) digits = digits.slice(1);
      return digits.slice(0, MAX_DIGITS);
    };

    const format = (digits) => {
      if (!digits.length) return '';
      let out = '+7 (' + digits.slice(0, 3);
      if (digits.length >= 3) out += ')';
      if (digits.length > 3) out += ' ' + digits.slice(3, 6);
      if (digits.length > 6) out += '-' + digits.slice(6, 8);
      if (digits.length > 8) out += '-' + digits.slice(8, 10);
      return out;
    };

    // Позиция сразу после N-й цифры строки
    const caretAfterDigits = (value, count) => {
      if (count <= 0) return 0;
      let seen = 0;
      for (let i = 0; i < value.length; i++) {
        if (/\d/.test(value[i])) {
          seen += 1;
          if (seen === count) return i + 1;
        }
      }
      return value.length;
    };

    phone.addEventListener('input', () => {
      const before = phone.value;
      const caret = phone.selectionStart ?? before.length;
      const nationalBefore = nationalDigits(before.slice(0, caret)).length;
      const next = format(nationalDigits(before));

      phone.value = next;

      if (!next) {
        phone.setSelectionRange(0, 0);
        return;
      }

      // +1 — цифра кода страны в начале строки
      const totalDigits = next.replace(/\D/g, '').length;
      const pos = caretAfterDigits(next, Math.min(nationalBefore + 1, totalDigits));
      phone.setSelectionRange(pos, pos);
    });

    phone.addEventListener('focus', () => {
      if (!phone.value) {
        phone.value = '+7 (';
        phone.setSelectionRange(phone.value.length, phone.value.length);
      }
    });

    phone.addEventListener('blur', () => {
      if (!nationalDigits(phone.value).length) phone.value = '';
    });

    // Не пропускаем буквы, но не мешаем сочетаниям клавиш и вставке
    phone.addEventListener('keypress', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (!/\d/.test(e.key)) e.preventDefault();
    });
  })();

  const validate = () => {
    let firstInvalid = null;

    const name = fields.name.value.trim();
    if (name.length < 2) {
      showFieldError(fields.name, 'Укажите имя — хотя бы 2 символа');
      firstInvalid = firstInvalid || fields.name;
    }

    const national = fields.phone.value.replace(/\D/g, '').replace(/^[78]/, '');
    if (national.length < 10) {
      showFieldError(fields.phone, 'Введите номер полностью: +7 (999) 123-45-67');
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
      if (!response.ok) {
        const failure = new Error('HTTP ' + response.status);
        failure.status = response.status;
        throw failure;
      }

      contactForm.reset();
      Object.values(fields).forEach(clearFieldError);
      clearConsentError();
      setStatus('ok', 'Заявка отправлена. Свяжемся в течение 30 минут.');
    } catch (error) {
      console.error('Ошибка отправки заявки:', error);
      const status = error && error.status;
      const tel = { href: 'tel:+79522217878', label: '+7 (952) 221-78-78' };

      // 404/405 или сетевая ошибка — приём заявок на сервере не работает
      if (status === 404 || status === 405 || !status) {
        setStatus('error', 'Сервис приёма заявок недоступен. Позвоните:', tel);
      } else {
        setStatus('error', 'Не удалось отправить заявку. Позвоните:', tel);
      }
    } finally {
      if (submitBtn) {
        submitBtn.classList.remove('is-loading');
        submitBtn.disabled = false;
      }
      if (submitText) submitText.textContent = 'Отправить заявку';
    }
  });
}
