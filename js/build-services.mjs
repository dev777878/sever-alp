import fs from 'node:fs';
import path from 'node:path';

const services = JSON.parse(fs.readFileSync('service-data.json', 'utf8'));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nav = (service) => `
<header class="header service-header" id="header">
  <div class="header-inner">
    <a class="brand" href="../index.html#top" aria-label="Север-Альп — главная">
      <img src="../images/logo/icon_1.svg" alt="" class="brand-mark">
      <span class="brand-text"><span class="brand-name">Север-Альп</span><span class="brand-tag">Промышленный альпинизм · СПб</span></span>
    </a>
    <nav class="nav" aria-label="Основная навигация">
      <a href="../index.html#about">О компании</a><a href="../index.html#city">Работы</a><a href="../index.html#prices">Цены</a><a href="../index.html#contact">Контакты</a>
    </nav>
    <div class="header-actions"><a class="header-phone" href="tel:+79522217878">+7 952 221-78-78</a><a class="btn btn-primary header-cta" href="../index.html?service=${encodeURIComponent(service.slug)}#contact">Запросить смету</a></div>
  </div>
</header>`;

for (const service of services) {
  const related = service.related.map((slug) => {
    const found = services.find((item) => item.slug === slug);
    if (!found) return '';
    return `<a class="related-link" href="../${esc(found.slug)}/index.html"><span>${esc(found.season)}</span><strong>${esc(found.title)}</strong><span class="related-arrow" aria-hidden="true">↗</span></a>`;
  }).join('\n');

  const steps = service.steps.map((step, i) => `
      <li class="detail-step"><span class="step-index">${String(i + 1).padStart(2, '0')}</span><div><h3>${esc(step.title)}</h3><p>${esc(step.text)}</p></div></li>`).join('');
  const before = service.before.map((item) => `<li>${esc(item)}</li>`).join('');

  const html = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(service.title)} в Санкт-Петербурге — Север-Альп</title>
  <meta name="description" content="${esc(service.intro)} Запросите расчёт высотных работ в Санкт-Петербурге у Север-Альп.">
  <link rel="icon" type="image/svg+xml" href="../images/logo/icon_1.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/style.css">
</head>
<body class="service-page">
  <a class="skip-link" href="#service-main">Перейти к содержанию</a>
  ${nav(service)}
  <main id="service-main">
    <section class="service-masthead">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Навигационная цепочка"><a href="../index.html">Главная</a><span>/</span><a href="../index.html#city">Работы на высоте</a><span>/</span><span>${esc(service.title)}</span></nav>
        <div class="service-heading-grid">
          <div><p class="service-kicker">${esc(service.season)} <span>·</span> ${esc(service.price)}</p><h1>${esc(service.title)}</h1><p class="service-deck">${esc(service.short)}</p></div>
          <a class="btn btn-primary" href="../index.html?service=${encodeURIComponent(service.slug)}#contact">Запросить смету</a>
        </div>
      </div>
    </section>

    <section class="service-feature container" aria-label="Пример выполнения работы">
      <figure class="service-photo">
        <img src="../${esc(service.image)}" alt="${esc(service.alt)}" fetchpriority="high">
        <figcaption><span>Фото-пример</span><span>${esc(service.season)}</span></figcaption>
      </figure>
      <div class="feature-note">
        <p class="service-kicker">Ориентир по стоимости</p>
        <p class="feature-price">${esc(service.price)}</p>
        <p class="feature-price-note">Точная смета — после осмотра объекта. Объём и материалы фиксируем в договоре.</p>
        <a class="city-service-link" href="../index.html?service=${encodeURIComponent(service.slug)}#contact">Обсудить объект <span aria-hidden="true">↗</span></a>
      </div>
    </section>

    <section class="detail-intro container">
      <div class="detail-anchor"><span>Задача</span><span class="anchor-rule"></span></div>
      <div class="detail-intro-copy"><p class="detail-lead">${esc(service.intro)}</p><p>${esc(service.context)}</p></div>
    </section>

    <section class="detail-process">
      <div class="container detail-process-grid">
        <div class="detail-sticky"><p class="service-kicker">Рабочий маршрут</p><h2>Порядок<br> выполнения</h2><p>Объём и условия фиксируем до выхода бригады. Каждый этап можно сверить с фотоотчётом.</p></div>
        <ol class="detail-steps">${steps}</ol>
      </div>
    </section>

    <section class="detail-before container">
      <div class="detail-anchor"><span>Перед расчётом</span><span class="anchor-rule"></span></div>
      <div><h2>Что подготовить</h2><p class="detail-section-lead">Эти данные помогут быстрее оценить объект и составить смету.</p><ul class="prep-list">${before}</ul></div>
    </section>

    <section class="detail-result">
      <div class="container result-inner"><span class="result-mark" aria-hidden="true">✓</span><div><p class="service-kicker">Результат работ</p><h2>${esc(service.result)}</h2></div></div>
    </section>

    <section class="related-services container">
      <div class="related-head"><div><p class="service-kicker">Смежные задачи</p><h2>Работы на этом объекте</h2></div><a href="../index.html#city">Все виды работ ↗</a></div>
      <div class="related-grid">${related}</div>
    </section>

    <section class="service-final-cta"><div class="container final-cta-inner"><div><p class="service-kicker">Следующий шаг</p><h2>Оценим объём и подготовим смету</h2><p>Пришлите адрес, фото объекта и желаемые сроки. Для УК и ТСЖ подготовим комплект документов.</p></div><a class="btn btn-primary btn-lg" href="../index.html?service=${encodeURIComponent(service.slug)}#contact">Запросить смету</a></div></section>
  </main>
  <footer class="footer"><div class="container footer-bottom"><span>© 2026 Север-Альп · Санкт-Петербург</span><a href="../index.html">На главную</a><a href="../privacy.html">Политика обработки данных</a></div></footer>
</body>
</html>`;
  const dir = path.join(service.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
}
console.log(`Built ${services.length} service routes`);
