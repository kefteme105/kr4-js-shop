'use strict';
(function () {

const availableProducts = window.ShopData?.products || [];
const productSelect = document.getElementById('page-product');
if (productSelect) {
  productSelect.replaceChildren();
  availableProducts.filter((product) => product.isAvailable).forEach((product) => {
    const option = document.createElement('option');
    option.value = String(product.id);
    option.textContent = `${product.title} — ${window.ShopData.formatPrice(product.price)}`;
    productSelect.append(option);
  });
  const productId = Number(new URLSearchParams(window.location.search).get('product'));
  if (availableProducts.some((product) => product.id === productId && product.isAvailable)) productSelect.value = String(productId);
}

document.querySelectorAll('.order-form').forEach((form) => {
  const clearError = (field) => {
    field.removeAttribute('aria-invalid');
    document.getElementById(`${field.id}-error`)?.remove();
    const descriptions = (field.getAttribute('aria-describedby') || '')
      .split(/\s+/).filter((id) => id && id !== `${field.id}-error`);
    if (descriptions.length) field.setAttribute('aria-describedby', descriptions.join(' '));
    else field.removeAttribute('aria-describedby');
  };
  const showError = (field) => {
    const label = field.labels?.[0]?.textContent.trim() || 'Поле';
    let explanation = `Проверьте поле «${label}».`;
    if (field.validity.valueMissing) explanation = `Заполните поле «${label}».`;
    else if (field.validity.typeMismatch) explanation = 'Введите корректный адрес электронной почты.';
    else if (field.validity.patternMismatch) explanation = 'Укажите телефон в формате +7 (900) 000-00-00.';
    else if (field.validity.tooShort) explanation = `Введите не менее ${field.minLength} символов в поле «${label}».`;
    field.setAttribute('aria-invalid', 'true');
    const error = document.createElement('p');
    error.id = `${field.id}-error`;
    error.className = 'form-error';
    error.setAttribute('role', 'alert');
    error.textContent = explanation;
    field.closest('.order-form__field')?.append(error);
    const previous = field.getAttribute('aria-describedby');
    field.setAttribute('aria-describedby', [previous, error.id].filter(Boolean).join(' '));
  };
  form.addEventListener('input', (event) => { if (event.target.id) clearError(event.target); });
  form.addEventListener('change', (event) => { if (event.target.id) clearError(event.target); });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const message = form.id === 'page-order-form'
      ? document.getElementById('page-success-message')
      : document.getElementById('success-message');
    if (message) message.hidden = true;
    const fields = Array.from(form.elements).filter((field) => field.willValidate);
    fields.forEach(clearError);
    const invalidFields = fields.filter((field) => !field.checkValidity());
    if (invalidFields.length) {
      invalidFields.forEach(showError);
      invalidFields[0].focus();
      return;
    }
    if (message) {
      message.textContent = 'Заявка успешно подготовлена. Это учебная демонстрация — данные не отправлены.';
      message.hidden = false;
    }
    form.reset();
    if (form.closest('dialog')) form.closest('dialog').close();
  });
});
})();
