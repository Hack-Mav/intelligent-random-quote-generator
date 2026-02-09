// Basic test to verify Jest is working
describe('Test Framework Setup', () => {
  test('Jest is configured correctly', () => {
    expect(true).toBe(true);
  });

  test('React Testing Library is available', () => {
    const { screen } = require('@testing-library/react');
    expect(screen).toBeDefined();
  });

  test('Jest DOM matchers are available', () => {
    const { render } = require('@testing-library/react');
    const React = require('react');
    const { container } = render(React.createElement('div', null, 'Test'));
    expect(container.querySelector('div')).toBeInTheDocument();
  });

  test('Mock functions work correctly', () => {
    const mockFn = jest.fn();
    mockFn('test');
    expect(mockFn).toHaveBeenCalledWith('test');
    expect(mockFn).toHaveBeenCalledTimes(1);
  });

  test('Async/await works', async () => {
    const result = await Promise.resolve('test');
    expect(result).toBe('test');
  });
});
