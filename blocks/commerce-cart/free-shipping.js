const FREE_SHIPPING_THRESHOLD = 50;
const CELEBRATION_DURATION_MS = 1800;

function canRunCelebrationAnimation() {
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function renderScreenCelebrationBlast() {
  if (!canRunCelebrationAnimation()) return;

  const existingBlast = document.querySelector('.cart__free-shipping-screen-blast');
  existingBlast?.remove();

  const blast = document.createElement('div');
  blast.className = 'cart__free-shipping-screen-blast';
  blast.setAttribute('aria-hidden', 'true');

  const particleCount = 48;
  for (let i = 0; i < particleCount; i += 1) {
    const particle = document.createElement('span');
    particle.className = 'cart__free-shipping-screen-blast-particle';
    const startX = Math.random() * 100;
    const drift = (Math.random() * 18) - 9;
    const endX = Math.max(0, Math.min(100, startX + drift));
    const delay = Math.round(Math.random() * 240);
    const duration = 1100 + Math.round(Math.random() * 700);
    const rotate = Math.round(Math.random() * 360);
    particle.style.setProperty('--blast-start-x', `${startX}vw`);
    particle.style.setProperty('--blast-end-x', `${endX}vw`);
    particle.style.setProperty('--blast-delay', `${delay}ms`);
    particle.style.setProperty('--blast-duration', `${duration}ms`);
    particle.style.setProperty('--blast-rotate', `${rotate}deg`);
    blast.appendChild(particle);
  }

  document.body.appendChild(blast);
  setTimeout(() => {
    blast.remove();
  }, CELEBRATION_DURATION_MS);
}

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
  message.className = 'cart__free-shipping-message';
  message.textContent = 'Free shipping on orders over $50!';

  notification.append(icon, message);
  return notification;
}

export function updateFreeShippingNotification(notification, cartData) {
  const subtotal = cartData?.subtotal?.excludingTax;
  const amount = subtotal?.value;
  const isUsdSubtotal = subtotal?.currency === 'USD'
    && typeof amount === 'number'
    && Number.isFinite(amount)
    && amount > 0;
  const isEligible = isUsdSubtotal && amount >= FREE_SHIPPING_THRESHOLD;
  const isInProgress = isUsdSubtotal && amount < FREE_SHIPPING_THRESHOLD;
  const wasEligible = notification.dataset.freeShippingEligible === 'true';
  const crossedThreshold = !wasEligible && isEligible;
  const message = notification.querySelector('.cart__free-shipping-message');
  const icon = notification.querySelector('.cart__free-shipping-icon');

  if (message) {
    message.textContent = isEligible
      ? 'Hurray! 🎉 Free shipping unlocked.'
      : 'Free shipping on orders over $50!';
  }
  if (icon) icon.textContent = isEligible ? '🎉' : '🚚';

  notification.classList.toggle('cart__free-shipping--visible', isEligible || isInProgress);
  notification.classList.toggle('cart__free-shipping--eligible', isEligible);
  notification.setAttribute('aria-hidden', String(!(isEligible || isInProgress)));
  notification.dataset.freeShippingEligible = String(isEligible);

  if (crossedThreshold) {
    renderScreenCelebrationBlast();
  }
}
