/**
 * Accessibility testing utilities
 */

/**
 * Run comprehensive accessibility tests
 * @returns {Object} Test results
 */
export const runAccessibilityTests = () => {
  const results = {
    passed: [],
    failed: [],
    warnings: [],
    score: 0
  };

  // Test 1: Check for proper heading structure
  const headingTest = testHeadingStructure();
  if (headingTest.passed) {
    results.passed.push(headingTest);
  } else {
    results.failed.push(headingTest);
  }

  // Test 2: Check for ARIA labels
  const ariaTest = testAriaLabels();
  if (ariaTest.passed) {
    results.passed.push(ariaTest);
  } else {
    results.failed.push(ariaTest);
  }

  // Test 3: Check for keyboard navigation
  const keyboardTest = testKeyboardNavigation();
  if (keyboardTest.passed) {
    results.passed.push(keyboardTest);
  } else {
    results.failed.push(keyboardTest);
  }

  // Test 4: Check for color contrast
  const contrastTest = testColorContrast();
  if (contrastTest.passed) {
    results.passed.push(contrastTest);
  } else {
    results.warnings.push(contrastTest);
  }

  // Test 5: Check for focus management
  const focusTest = testFocusManagement();
  if (focusTest.passed) {
    results.passed.push(focusTest);
  } else {
    results.failed.push(focusTest);
  }

  // Test 6: Check for screen reader support
  const screenReaderTest = testScreenReaderSupport();
  if (screenReaderTest.passed) {
    results.passed.push(screenReaderTest);
  } else {
    results.failed.push(screenReaderTest);
  }

  // Calculate score
  const totalTests = results.passed.length + results.failed.length + results.warnings.length;
  const passedWeight = results.passed.length * 1;
  const warningWeight = results.warnings.length * 0.5;
  results.score = Math.round(((passedWeight + warningWeight) / totalTests) * 100);

  return results;
};

/**
 * Test heading structure
 */
const testHeadingStructure = () => {
  const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
  const hasH1 = document.querySelectorAll('h1').length > 0;
  const properOrder = Array.from(headings).every((heading, index, array) => {
    if (index === 0) return heading.tagName === 'H1';
    const currentLevel = parseInt(heading.tagName.charAt(1));
    const previousLevel = parseInt(array[index - 1].tagName.charAt(1));
    return currentLevel <= previousLevel + 1;
  });

  return {
    name: 'Heading Structure',
    passed: hasH1 && properOrder,
    message: hasH1 
      ? (properOrder ? 'Proper heading structure found' : 'Heading levels skip levels')
      : 'No H1 found on page',
    details: {
      hasH1,
      properOrder,
      totalHeadings: headings.length
    }
  };
};

/**
 * Test ARIA labels
 */
const testAriaLabels = () => {
  const interactiveElements = document.querySelectorAll('button, a, input, select, textarea, [role="button"]');
  const elementsWithLabels = Array.from(interactiveElements).filter(el => {
    return el.hasAttribute('aria-label') || 
           el.hasAttribute('aria-labelledby') || 
           el.textContent.trim().length > 0 ||
           el.hasAttribute('title');
  });

  const passed = elementsWithLabels.length === interactiveElements.length;

  return {
    name: 'ARIA Labels',
    passed,
    message: passed 
      ? 'All interactive elements have accessible labels'
      : `${interactiveElements.length - elementsWithLabels.length} interactive elements missing labels`,
    details: {
      totalInteractive: interactiveElements.length,
      withLabels: elementsWithLabels.length,
      missingLabels: interactiveElements.length - elementsWithLabels.length
    }
  };
};

/**
 * Test keyboard navigation
 */
const testKeyboardNavigation = () => {
  const focusableElements = document.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const hasTabIndexZero = Array.from(focusableElements).every(el => {
    return el.tabIndex >= 0;
  });

  return {
    name: 'Keyboard Navigation',
    passed: focusableElements.length > 0 && hasTabIndexZero,
    message: focusableElements.length > 0 
      ? (hasTabIndexZero ? 'Focusable elements have proper tab indices' : 'Some elements have negative tab indices')
      : 'No focusable elements found',
    details: {
      totalFocusable: focusableElements.length,
      hasTabIndexZero
    }
  };
};

/**
 * Test color contrast (basic check)
 */
const testColorContrast = () => {
  // This is a simplified test - in production, you'd use a proper contrast checker
  const textElements = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, div');
  const elementsWithText = Array.from(textElements).filter(el => {
    const computedStyle = window.getComputedStyle(el);
    const color = computedStyle.color;
    const backgroundColor = computedStyle.backgroundColor;
    return color !== backgroundColor && color !== 'rgba(0, 0, 0, 0)' && backgroundColor !== 'rgba(0, 0, 0, 0)';
  });

  return {
    name: 'Color Contrast',
    passed: elementsWithText.length > 0,
    message: 'Color contrast check requires manual verification',
    details: {
      elementsWithText: elementsWithText.length,
      note: 'Use browser tools or axe extension for accurate contrast testing'
    }
  };
};

/**
 * Test focus management
 */
const testFocusManagement = () => {
  const hasFocusManagement = document.querySelector('[role="alert"], [aria-live], [role="status"]') !== null;
  const hasSkipLinks = document.querySelector('a[href^="#"]') !== null;

  return {
    name: 'Focus Management',
    passed: hasFocusManagement || hasSkipLinks,
    message: hasFocusManagement 
      ? 'Focus management elements found'
      : (hasSkipLinks ? 'Skip links found' : 'No focus management elements found'),
    details: {
      hasFocusManagement,
      hasSkipLinks
    }
  };
};

/**
 * Test screen reader support
 */
const testScreenReaderSupport = () => {
  const hasLandmarks = document.querySelector('main, [role="main"], nav, [role="navigation"], header, [role="banner"]') !== null;
  const hasAriaLive = document.querySelector('[aria-live]') !== null;
  const hasSemanticElements = document.querySelector('article, section, aside, footer') !== null;

  return {
    name: 'Screen Reader Support',
    passed: hasLandmarks && hasSemanticElements,
    message: hasLandmarks 
      ? 'Semantic landmarks found'
      : 'Consider adding semantic landmarks',
    details: {
      hasLandmarks,
      hasAriaLive,
      hasSemanticElements
    }
  };
};

/**
 * Generate accessibility report
 * @param {Object} results - Test results
 * @returns {string} Formatted report
 */
export const generateAccessibilityReport = (results) => {
  let report = '# Accessibility Test Report\n\n';
  report += `**Overall Score: ${results.score}%**\n\n`;
  
  report += `## Summary\n`;
  report += `- ✅ Passed: ${results.passed.length}\n`;
  report += `- ❌ Failed: ${results.failed.length}\n`;
  report += `- ⚠️ Warnings: ${results.warnings.length}\n\n`;

  if (results.passed.length > 0) {
    report += `## ✅ Passed Tests\n\n`;
    results.passed.forEach(test => {
      report += `### ${test.name}\n`;
      report += `${test.message}\n\n`;
    });
  }

  if (results.failed.length > 0) {
    report += `## ❌ Failed Tests\n\n`;
    results.failed.forEach(test => {
      report += `### ${test.name}\n`;
      report += `${test.message}\n\n`;
    });
  }

  if (results.warnings.length > 0) {
    report += `## ⚠️ Warnings\n\n`;
    results.warnings.forEach(test => {
      report += `### ${test.name}\n`;
      report += `${test.message}\n\n`;
    });
  }

  report += `## Recommendations\n\n`;
  report += `1. Fix all failed tests to improve accessibility\n`;
  report += `2. Review warnings for potential improvements\n`;
  report += `3. Test with actual screen readers and keyboard navigation\n`;
  report += `4. Use browser developer tools and axe extension for detailed testing\n`;

  return report;
};

/**
 * Run tests in browser console
 */
export const runConsoleTests = () => {
  console.log('🧪 Running accessibility tests...');
  const results = runAccessibilityTests();
  console.log('📊 Test Results:', results);
  console.log('📋 Detailed Report:', generateAccessibilityReport(results));
  return results;
};

export default {
  runAccessibilityTests,
  generateAccessibilityReport,
  runConsoleTests
};
