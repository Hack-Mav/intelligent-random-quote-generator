import { useEffect, useCallback, useRef } from 'react';

/**
 * Custom hook for keyboard navigation
 * @param {Object} options - Navigation options
 * @param {Array} options.actions - Array of action objects with key, handler, and description
 * @param {boolean} options.enabled - Whether keyboard navigation is enabled
 * @param {string} options.scope - Scope for keyboard navigation (global or component-specific)
 */
export const useKeyboardNavigation = ({ actions = [], enabled = true }) => {
  const handleKeyDown = useCallback((event) => {
    if (!enabled) return;

    // Don't interfere with keyboard navigation when user is typing in input fields
    const target = event.target;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.contentEditable === 'true') {
      return;
    }

    const matchingAction = actions.find(action => {
      if (Array.isArray(action.key)) {
        return action.key.includes(event.key.toLowerCase());
      }
      return action.key === event.key.toLowerCase();
    });

    if (matchingAction) {
      event.preventDefault();
      event.stopPropagation();
      matchingAction.handler(event);
    }
  }, [actions, enabled]);

  useEffect(() => {
    if (enabled) {
      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [handleKeyDown, enabled]);

  return {
    // Helper function to create accessible button props
    getButtonProps: (actionKey, additionalProps = {}) => ({
      ...additionalProps,
      'aria-label': additionalProps['aria-label'] || `Press ${actionKey.toUpperCase()} to ${additionalProps.title || 'perform action'}`,
      'data-key': actionKey,
      tabIndex: additionalProps.tabIndex || 0
    })
  };
};

/**
 * Hook for focus management within a component
 * @param {Object} options - Focus management options
 * @param {React.RefObject} options.containerRef - Ref to the container element
 * @param {boolean} options.trapFocus - Whether to trap focus within the container
 * @param {boolean} options.restoreFocus - Whether to restore focus when unmounting
 */
export const useFocusManagement = ({ containerRef, trapFocus = false, restoreFocus = true }) => {
  const previousFocusRef = useRef(null);

  const trapFocusInContainer = useCallback(() => {
    if (!containerRef.current || !trapFocus) return;

    const container = containerRef.current;
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    if (focusableElements.length === 0) return;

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
    return () => container.removeEventListener('keydown', handleTabKey);
  }, [containerRef, trapFocus]);

  useEffect(() => {
    if (restoreFocus) {
      previousFocusRef.current = document.activeElement;
    }

    const cleanup = trapFocusInContainer();

    return () => {
      cleanup?.();
      if (restoreFocus && previousFocusRef.current) {
        previousFocusRef.current.focus();
      }
    };
  }, [trapFocusInContainer, restoreFocus]);

  return {
    setFocus: useCallback((element) => {
      if (element && typeof element.focus === 'function') {
        element.focus();
      }
    }, []),
    focusFirst: useCallback(() => {
      if (!containerRef.current) return;
      
      const firstFocusable = containerRef.current.querySelector(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      
      if (firstFocusable) {
        firstFocusable.focus();
      }
    }, [containerRef])
  };
};

/**
 * Hook for managing keyboard shortcuts announcement to screen readers
 */
export const useKeyboardAnnouncements = () => {
  const announce = useCallback((message, priority = 'polite') => {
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
  }, []);

  return { announce };
};

export default useKeyboardNavigation;
