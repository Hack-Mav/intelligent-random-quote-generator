/**
 * Accessibility utility functions
 */

/**
 * Check if color contrast meets WCAG AA standards
 * @param {string} foreground - Foreground color (hex)
 * @param {string} background - Background color (hex)
 * @param {number} level - WCAG level (AA: 4.5, AAA: 7)
 * @returns {boolean} Whether contrast meets the standard
 */
export const checkContrast = (foreground, background, level = 4.5) => {
  const getLuminance = (hex) => {
    const rgb = hexToRgb(hex);
    const [r, g, b] = [rgb.r, rgb.g, rgb.b].map(val => {
      val = val / 255;
      return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  };

  const lum1 = getLuminance(foreground);
  const lum2 = getLuminance(background);
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  const contrast = (brightest + 0.05) / (darkest + 0.05);

  return contrast >= level;
};

/**
 * Announce message to screen readers
 * @param {string} message - Message to announce
 * @param {string} priority - 'polite' or 'assertive'
 */
export const announceToScreenReader = (message, priority = 'polite') => {
  const announcement = document.createElement('div');
  announcement.setAttribute('aria-live', priority);
  announcement.setAttribute('aria-atomic', 'true');
  announcement.style.position = 'absolute';
  announcement.style.left = '-10000px';
  announcement.style.width = '1px';
  announcement.style.height = '1px';
  announcement.style.overflow = 'hidden';
  
  document.body.appendChild(announcement);
  announcement.textContent = message;
  
  setTimeout(() => {
    document.body.removeChild(announcement);
  }, 1000);
};

/**
 * Create a skip link for keyboard navigation
 * @param {string} targetId - ID of the target element
 * @param {string} text - Link text
 * @returns {HTMLElement} Skip link element
 */
export const createSkipLink = (targetId, text = 'Skip to main content') => {
  const skipLink = document.createElement('a');
  skipLink.href = `#${targetId}`;
  skipLink.textContent = text;
  skipLink.className = 'sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary-600 text-white px-4 py-2 rounded-md z-50';
  skipLink.setAttribute('aria-label', text);
  
  return skipLink;
};

/**
 * Add skip links to the page
 */
export const addSkipLinks = () => {
  const existingSkipLinks = document.querySelectorAll('[data-skip-link]');
  existingSkipLinks.forEach(link => link.remove());

  // Add skip to main content
  const mainSkipLink = createSkipLink('main-content', 'Skip to main content');
  mainSkipLink.setAttribute('data-skip-link', 'true');
  document.body.insertBefore(mainSkipLink, document.body.firstChild);

  // Add skip to navigation if present
  const nav = document.querySelector('nav[role="navigation"]');
  if (nav) {
    const navSkipLink = createSkipLink('navigation', 'Skip to navigation');
    navSkipLink.setAttribute('data-skip-link', 'true');
    document.body.insertBefore(navSkipLink, document.body.firstChild);
  }
};

/**
 * Set focus to first focusable element in a container
 * @param {HTMLElement} container - Container element
 */
export const setFocusToFirst = (container) => {
  const focusableElements = container.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  
  if (focusableElements.length > 0) {
    focusableElements[0].focus();
  }
};

/**
 * Trap focus within a modal or dialog
 * @param {HTMLElement} container - Container element
 * @returns {Function} Cleanup function
 */
export const trapFocus = (container) => {
  const focusableElements = container.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  
  if (focusableElements.length === 0) return () => {};

  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  const handleTabKey = (event) => {
    if (event.key === 'Tab') {
      if (event.shiftKey) {
        if (document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    }
  };

  container.addEventListener('keydown', handleTabKey);
  
  return () => {
    container.removeEventListener('keydown', handleTabKey);
  };
};

/**
 * Check if user prefers reduced motion
 * @returns {boolean} Whether reduced motion is preferred
 */
export const prefersReducedMotion = () => {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Apply reduced motion styles if preferred
 */
export const applyReducedMotion = () => {
  if (prefersReducedMotion()) {
    document.documentElement.style.setProperty('--transition-duration', '0.01ms');
    document.documentElement.style.setProperty('--animation-duration', '0.01ms');
    
    // Add class to body for CSS targeting
    document.body.classList.add('reduce-motion');
  }
};

/**
 * Initialize accessibility features
 */
export const initializeAccessibility = () => {
  // Add skip links
  addSkipLinks();
  
  // Apply reduced motion if preferred
  applyReducedMotion();
  
  // Announce page load to screen readers
  setTimeout(() => {
    announceToScreenReader('Intelligent Quote Generator loaded. Press N for new quote, C to copy, F to favorite.');
  }, 1000);
};

/**
 * Get accessible color for text based on background
 * @param {string} backgroundColor - Background color (hex)
 * @returns {string} Accessible text color (hex)
 */
export const getAccessibleTextColor = (backgroundColor) => {
  const colors = {
    white: '#ffffff',
    black: '#000000',
    gray100: '#f5f5f5',
    gray800: '#262626',
    gray900: '#171717'
  };

  // Test different text colors against the background
  for (const [, color] of Object.entries(colors)) {
    if (checkContrast(color, backgroundColor)) {
      return color;
    }
  }

  // Default to black if no good contrast found
  return colors.black;
};

/**
 * Add keyboard navigation hints
 */
export const addKeyboardHints = () => {
  const hints = document.createElement('div');
  hints.setAttribute('aria-live', 'polite');
  hints.setAttribute('aria-atomic', 'true');
  hints.className = 'sr-only';
  hints.id = 'keyboard-hints';
  hints.innerHTML = `
    <p>Keyboard shortcuts:</p>
    <ul>
      <li>N: New quote</li>
      <li>C: Copy quote</li>
      <li>S: Share quote</li>
      <li>F: Toggle favorite</li>
      <li>U: New usage suggestion</li>
      <li>Space: New quote</li>
      <li>T: Cycle themes</li>
      <li>R: Retry on error</li>
    </ul>
  `;
  
  document.body.appendChild(hints);
};

/**
 * Remove keyboard hints
 */
export const removeKeyboardHints = () => {
  const hints = document.getElementById('keyboard-hints');
  if (hints) {
    hints.remove();
  }
};

export default {
  checkContrast,
  announceToScreenReader,
  createSkipLink,
  addSkipLinks,
  setFocusToFirst,
  trapFocus,
  prefersReducedMotion,
  applyReducedMotion,
  initializeAccessibility,
  getAccessibleTextColor,
  addKeyboardHints,
  removeKeyboardHints
};
