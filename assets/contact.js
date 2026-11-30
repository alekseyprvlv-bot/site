const contactForm = document.querySelector('#contact-form');
const endpoint = contactForm.dataset.endpoint.trim();

if (endpoint) {
  const button = contactForm.querySelector('button[type="submit"]');
  const status = document.querySelector('#contact-status');
  const phone = contactForm.elements.namedItem('phone');

  phone.addEventListener('input', () => phone.setCustomValidity(''));
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;

    const fields = Object.fromEntries(new FormData(contactForm));
    if (!/^\+?[\d ().-]+$/.test(fields.phone.trim()) || !/^\d{7,15}$/.test(fields.phone.replace(/\D/g, ''))) {
      phone.setCustomValidity('Введите номер телефона с кодом города или страны.');
      phone.reportValidity();
      return;
    }

    button.disabled = true;
    button.textContent = 'Отправляем…';
    status.textContent = '';
    delete status.dataset.state;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
        signal: AbortSignal.timeout(25_000),
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error('Submission failed');

      contactForm.reset();
      status.dataset.state = 'success';
      status.textContent = 'Заявка принята. Мы свяжемся с вами по указанному телефону.';
    } catch {
      status.dataset.state = 'error';
      status.textContent = 'Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам.';
    } finally {
      button.disabled = false;
      button.textContent = 'Отправить заявку';
    }
  });

  contactForm.hidden = false;
}
