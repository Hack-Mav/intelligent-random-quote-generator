import { describe, test, expect, beforeEach, jest } from '@jest/globals';
import { renderHook, fireEvent } from '@testing-library/react';
import { useKeyboardNavigation, useKeyboardAnnouncements } from '../useKeyboardNavigation';

describe('useKeyboardNavigation', () => {
  const actions = [{ key: 'n', handler: jest.fn() }];

  beforeEach(() => {
    actions[0].handler.mockClear();
  });

  test('calls the matching handler on keydown', () => {
    renderHook(() => useKeyboardNavigation({ actions, enabled: true }));
    fireEvent.keyDown(document, { key: 'N' });
    expect(actions[0].handler).toHaveBeenCalled();
  });

  test('ignores keydown when disabled', () => {
    renderHook(() => useKeyboardNavigation({ actions, enabled: false }));
    fireEvent.keyDown(document, { key: 'N' });
    expect(actions[0].handler).not.toHaveBeenCalled();
  });

  test('ignores keys when the target is an input', () => {
    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();

    renderHook(() => useKeyboardNavigation({ actions, enabled: true }));
    fireEvent.keyDown(input, { key: 'N' });

    expect(actions[0].handler).not.toHaveBeenCalled();
    document.body.removeChild(input);
  });

  test('supports array of keys', () => {
    const multiActions = [{ key: ['n', 'r'], handler: actions[0].handler }];
    renderHook(() => useKeyboardNavigation({ actions: multiActions, enabled: true }));
    fireEvent.keyDown(document, { key: 'R' });
    expect(actions[0].handler).toHaveBeenCalled();
  });

  test('getButtonProps returns accessible props', () => {
    const { result } = renderHook(() => useKeyboardNavigation({ actions }));
    const props = result.current.getButtonProps('n', { title: 'Load quote' });

    expect(props['aria-label']).toBe('Press N to Load quote');
    expect(props['data-key']).toBe('n');
    expect(props.tabIndex).toBe(0);
  });
});

describe('useKeyboardAnnouncements', () => {
  test('announces and cleans up the aria-live region', () => {
    jest.useFakeTimers();
    const { result } = renderHook(() => useKeyboardAnnouncements());

    result.current.announce('Hello screen reader');
    const announcement = document.querySelector('[aria-live="polite"]');
    expect(announcement).toBeInTheDocument();
    expect(announcement.textContent).toBe('Hello screen reader');

    jest.advanceTimersByTime(1000);
    expect(document.querySelector('[aria-live="polite"]')).not.toBeInTheDocument();

    jest.useRealTimers();
  });
});
