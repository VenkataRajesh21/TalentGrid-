/**
 * Dark Mode Theme Controller Module
 * Manages theme changes, localStorage caching, and system preference fallbacks.
 */

const THEME_KEY = 'job_portal_theme';

/**
 * Initialize theme based on localStorage or system preferences
 */
export function initTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
    applyTheme('dark');
  } else {
    applyTheme('light');
  }
}

/**
 * Apply the theme to documentElement and update localStorage
 * @param {'light'|'dark'} theme 
 */
function applyTheme(theme) {
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.setAttribute('data-theme', 'light');
    document.documentElement.classList.remove('dark');
  }
  localStorage.setItem(THEME_KEY, theme);
  updateToggleButtons(theme);
}

/**
 * Toggle between light and dark themes
 */
export function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  applyTheme(newTheme);
}

/**
 * Update UI toggle buttons to match current theme state and ARIA attributes
 * @param {'light'|'dark'} theme 
 */
function updateToggleButtons(theme) {
  const buttons = document.querySelectorAll('.theme-toggle');
  buttons.forEach(btn => {
    if (theme === 'dark') {
      btn.setAttribute('aria-label', 'Switch to Light Theme');
      btn.setAttribute('aria-checked', 'true');
      btn.classList.add('dark-active');
    } else {
      btn.setAttribute('aria-label', 'Switch to Dark Theme');
      btn.setAttribute('aria-checked', 'false');
      btn.classList.remove('dark-active');
    }
  });
}
