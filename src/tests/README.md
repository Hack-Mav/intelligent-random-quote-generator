# Testing Framework Documentation

## Overview

This document provides comprehensive information about the testing framework setup for the Intelligent Random Quote Generator project.

## Testing Stack

- **Test Runner**: Jest
- **Component Testing**: React Testing Library
- **User Interaction Testing**: @testing-library/user-event
- **Coverage**: Jest Coverage Reporter
- **CI/CD**: GitHub Actions
- **Reporting**: Jest JUnit Reporter

## Test Structure

```
src/
├── tests/
│   ├── utils/
│   │   ├── testUtils.js           # General testing utilities
│   │   └── componentHelpers.js    # Component-specific helpers
│   ├── __mocks__/
│   │   └── fileMock.js           # File mocking utilities
│   └── runTests.js               # Custom test runner
├── components/
│   └── __tests__/
│       ├── App.test.jsx          # App component tests
│       └── QuoteCard.test.jsx    # QuoteCard component tests
├── services/
│   └── __tests__/
│       └── QuoteService.test.js  # Service layer tests
└── setupTests.js                 # Global test setup
```

## Running Tests

### Basic Commands

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run only unit tests
npm run test:unit

# Run only integration tests
npm run test:integration

# Run tests for CI environment
npm run test:ci

# Run comprehensive test suite
npm run test:run
```

### Custom Test Runner

The custom test runner provides enhanced reporting and organization:

```bash
# Run all tests with detailed reporting
node src/tests/runTests.js

# Run specific test types
node src/tests/runTests.js unit
node src/tests/runTests.js integration
node src/tests/runTests.js all
node src/tests/runTests.js watch
```

## Test Utilities

### testUtils.js

Provides common testing utilities and mock data generators:

```javascript
import { createMockQuote, createMockFavorites, renderWithUser } from '../tests/utils/testUtils';

// Create mock quote data
const mockQuote = createMockQuote({
  content: 'Test quote content',
  author: 'Test Author'
});

// Render with user event setup
const { user, ...renderResult } = renderWithUser(<Component />);
```

### componentHelpers.js

Provides component-specific testing helpers:

```javascript
import { getQuoteCardElements, clickButton, waitForLoadingToComplete } from '../tests/utils/componentHelpers';

// Get component elements
const { quoteContent, newQuoteButton } = getQuoteCardElements();

// Perform user interactions
await clickButton(user, 'New Quote');
await waitForLoadingToComplete();
```

## Mock Configuration

### Global Mocks (setupTests.js)

- **window.matchMedia**: Responsive design testing
- **ResizeObserver**: Component size testing
- **IntersectionObserver**: Scroll/visibility testing
- **localStorage**: Storage testing
- **navigator.clipboard**: Clipboard API testing
- **Web Share API**: Share functionality testing

### Service Mocks

All external services are mocked by default:

```javascript
jest.mock('../services/QuoteService');
jest.mock('../services/InterpretationEngine');
jest.mock('../services/UsageEngine');
jest.mock('../services/StorageService');
```

## Coverage Configuration

### Coverage Thresholds

- **Global**: 70% coverage
- **Services**: 80% coverage
- **Components**: 75% coverage

### Coverage Reports

Reports are generated in multiple formats:

- **Text**: Console output
- **HTML**: Interactive browser report (`coverage/lcov-report/index.html`)
- **LCOV**: For CI integration
- **JSON**: Programmatic access

### Exclusions

The following files are excluded from coverage:

- Test files (`src/tests/**/*`)
- Entry points (`src/main.jsx`, `src/index.js`)
- Setup files (`src/setupTests.js`)
- Storybook files (`src/**/*.stories.{js,jsx}`)

## Test Types

### Unit Tests

Test individual functions and components in isolation:

```javascript
describe('Component', () => {
  test('renders correctly', () => {
    render(<Component />);
    expect(screen.getByTestId('element')).toBeInTheDocument();
  });
});
```

### Integration Tests

Test multiple components working together:

```javascript
describe('User Journey', () => {
  test('generates and displays quote', async () => {
    render(<App />);
    await user.click(screen.getByText('New Quote'));
    expect(screen.getByTestId('quote-content')).toBeInTheDocument();
  });
});
```

### Service Tests

Test business logic and API integration:

```javascript
describe('QuoteService', () => {
  test('fetches quote from API', async () => {
    const result = await fetchRandomQuote();
    expect(result).toEqual(expectedQuote);
  });
});
```

## Best Practices

### Component Testing

1. **User-Centric Testing**: Test from user perspective
2. **Accessibility**: Include a11y testing
3. **Mock External Dependencies**: Isolate component logic
4. **Test Interactions**: Verify user workflows

### Service Testing

1. **Mock APIs**: Test success/failure scenarios
2. **Edge Cases**: Test error handling
3. **Performance**: Ensure acceptable response times
4. **Data Validation**: Verify data transformation

### General Guidelines

1. **Descriptive Tests**: Clear test names and descriptions
2. **Arrange-Act-Assert**: Structure tests logically
3. **Test Isolation**: Tests should not depend on each other
4. **Mock Management**: Clean up mocks between tests

## CI/CD Integration

### GitHub Actions

The testing pipeline includes:

1. **Multi-Version Testing**: Node.js 18.x and 20.x
2. **Linting**: Code quality checks
3. **Testing**: Full test suite with coverage
4. **Build**: Production build verification
5. **Artifact Upload**: Test results and build artifacts

### Coverage Reporting

Coverage reports are automatically uploaded to Codecov for tracking and visualization.

## Debugging Tests

### Debug Mode

Run tests with debug output:

```bash
DEBUG_TESTS=true npm test
```

### Specific Test

Run a single test file:

```bash
npm test -- --testPathPattern=App.test.jsx
```

### Verbose Output

Get detailed test information:

```bash
npm test -- --verbose
```

## Troubleshooting

### Common Issues

1. **Module Resolution**: Check moduleNameMapper in jest.config.js
2. **Async Tests**: Use proper async/await and waitFor
3. **Mock Timing**: Ensure mocks are properly configured
4. **Coverage**: Verify file exclusions and thresholds

### Performance Optimization

1. **Parallel Testing**: Jest runs tests in parallel
2. **Selective Runs**: Use test patterns to run specific tests
3. **Coverage Exclusions**: Exclude non-testable files
4. **Mock Efficiency**: Use lightweight mocks

## Future Enhancements

### Planned Improvements

1. **Visual Regression Testing**: Add screenshot comparison
2. **E2E Testing**: Add Playwright or Cypress
3. **Performance Testing**: Add performance benchmarks
4. **Accessibility Testing**: Add axe-core integration

### Monitoring

1. **Test Performance**: Track test execution times
2. **Coverage Trends**: Monitor coverage changes
3. **Flaky Tests**: Identify and fix unstable tests
4. **CI Performance**: Optimize pipeline execution

## Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Testing Best Practices](https://kentcdodds.com/blog/common-testing-mistakes)
- [Accessibility Testing](https://testing-library.com/docs/accessible-testing-intro/)
