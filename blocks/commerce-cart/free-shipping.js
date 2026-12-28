const FREE_SHIPPING_THRESHOLD = 50;

export function createFreeShippingNotification() {
  const notification = document.createElement('div');
  notification.className = 'cart__free-shipping';
  notification.setAttribute('role', 'status');
  notification.setAttribute('aria-live', 'polite');
  notification.setAttribute('aria-hidden', 'true');

  const icon = document.createElement('span');
  icon.className = 'cart__free-shipping-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = '🚚';

  const message = document.createElement('span');
  message.textContent = 'Free shipping on orders over $50!';

  notification.append(icon, message);
  return notification;
}

export function updateFreeShippingNotification(notification, cartData) {
  const subtotal = cartData?.subtotal?.excludingTax;
  const amount = subtotal?.value;
  const isEligible = subtotal?.currency === 'USD'
    && typeof amount === 'number'
    && Number.isFinite(amount)
    && amount > 0
    && amount <= FREE_SHIPPING_THRESHOLD;

  notification.classList.toggle('cart__free-shipping--visible', isEligible);
  notification.setAttribute('aria-hidden', String(!isEligible));
}
