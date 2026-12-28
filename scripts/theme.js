const STORAGE_KEY = 'theme';

function preferredTheme() {
  let stored;
  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    console.warn('Unable to read the saved theme preference:', error);
  }

  if (stored === 'light' || stored === 'dark') return stored;
  return typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function applyTheme(theme, button) {
  document.documentElement.dataset.theme = theme;
  if (!button) return;

  const isDark = theme === 'dark';
  button.setAttribute('aria-pressed', String(isDark));
  button.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  const icon = document.createElement('img');
  icon.src = isDark ? '/icons/sun.svg' : '/icons/moon.svg';
  icon.alt = '';
  icon.setAttribute('aria-hidden', 'true');
  button.replaceChildren(icon);
}

function placeThemeToggle(button) {
  const navTools = document.querySelector('header nav .nav-tools');
  if (!navTools) return false;

  button.classList.add('theme-toggle--nav');
  navTools.append(button);
  return true;
}

function addThemeToggle() {
  if (document.querySelector('.theme-toggle')) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'theme-toggle';
  applyTheme(preferredTheme(), button);
  button.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next, button);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (error) {
      console.warn('Unable to save the theme preference:', error);
    }
  });
  if (!placeThemeToggle(button)) {
    document.body.append(button);
    const observer = new MutationObserver(() => {
      if (placeThemeToggle(button)) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
}

applyTheme(preferredTheme());
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', addThemeToggle, { once: true });
} else {
  addThemeToggle();
}
