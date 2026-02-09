/**
 * Accessibility Test Script
 * Run this script in the browser console to test the application's accessibility
 */

// Import the testing utilities (this would work if the modules were bundled)
// For console testing, we'll define the functions inline

function runAccessibilityTests() {
  console.log('🧪 Starting Accessibility Tests...\n');
  
  const results = {
    passed: [],
    failed: [],
    warnings: [],
    score: 0
  };

  // Test 1: Semantic HTML Structure
  console.log('📋 Testing Semantic HTML Structure...');
  const semanticTest = testSemanticStructure();
  if (semanticTest.passed) {
    results.passed.push(semanticTest);
    console.log('✅ Semantic HTML: PASSED');
  } else {
    results.failed.push(semanticTest);
    console.log('❌ Semantic HTML: FAILED');
  }

  // Test 2: ARIA Labels
  console.log('🏷️ Testing ARIA Labels...');
  const ariaTest = testAriaLabels();
  if (ariaTest.passed) {
    results.passed.push(ariaTest);
    console.log('✅ ARIA Labels: PASSED');
  } else {
    results.failed.push(ariaTest);
    console.log('❌ ARIA Labels: FAILED');
  }

  // Test 3: Keyboard Navigation
  console.log('⌨️ Testing Keyboard Navigation...');
  const keyboardTest = testKeyboardNavigation();
  if (keyboardTest.passed) {
    results.passed.push(keyboardTest);
    console.log('✅ Keyboard Navigation: PASSED');
  } else {
    results.failed.push(keyboardTest);
    console.log('❌ Keyboard Navigation: FAILED');
  }

  // Test 4: Focus Management
  console.log('🎯 Testing Focus Management...');
  const focusTest = testFocusManagement();
  if (focusTest.passed) {
    results.passed.push(focusTest);
    console.log('✅ Focus Management: PASSED');
  } else {
    results.failed.push(focusTest);
    console.log('❌ Focus Management: FAILED');
  }

  // Test 5: Screen Reader Support
  console.log('🔊 Testing Screen Reader Support...');
  const screenReaderTest = testScreenReaderSupport();
  if (screenReaderTest.passed) {
    results.passed.push(screenReaderTest);
    console.log('✅ Screen Reader Support: PASSED');
  } else {
    results.failed.push(screenReaderTest);
    console.log('❌ Screen Reader Support: FAILED');
  }

  // Test 6: Color Contrast (Basic Check)
  console.log('🎨 Testing Color Contrast...');
  const contrastTest = testColorContrast();
  if (contrastTest.passed) {
    results.passed.push(contrastTest);
    console.log('✅ Color Contrast: PASSED (manual verification recommended)');
  } else {
    results.warnings.push(contrastTest);
    console.log('⚠️ Color Contrast: WARNING (manual verification needed)');
  }

  // Calculate score
  const totalTests = results.passed.length + results.failed.length + results.warnings.length;
  const passedWeight = results.passed.length * 1;
  const warningWeight = results.warnings.length * 0.5;
  results.score = Math.round(((passedWeight + warningWeight) / totalTests) * 100);

  // Display results
  console.log('\n📊 Test Results:');
  console.log(`Overall Score: ${results.score}%`);
  console.log(`✅ Passed: ${results.passed.length}`);
  console.log(`❌ Failed: ${results.failed.length}`);
  console.log(`⚠️ Warnings: ${results.warnings.length}`);

  if (results.failed.length > 0) {
    console.log('\n❌ Failed Tests:');
    results.failed.forEach(test => {
      console.log(`- ${test.name}: ${test.message}`);
    });
  }

  if (results.warnings.length > 0) {
    console.log('\n⚠️ Warnings:');
    results.warnings.forEach(test => {
      console.log(`- ${test.name}: ${test.message}`);
    });
  }

  console.log('\n🎯 Recommendations:');
  console.log('1. Fix all failed tests to improve accessibility');
  console.log('2. Use browser developer tools for detailed testing');
  console.log('3. Test with actual screen readers (NVDA, JAWS, VoiceOver)');
  console.log('4. Test keyboard navigation thoroughly');
  console.log('5. Use axe extension for automated testing');

  return results;
}

function testSemanticStructure() {
  const hasMain = document.querySelector('main, [role="main"]') !== null;
  const hasHeader = document.querySelector('header, [role="banner"]') !== null;
  const hasNav = document.querySelector('nav, [role="navigation"]') !== null;
  const hasH1 = document.querySelector('h1') !== null;
  const hasButton = document.querySelector('button, [role="button"]') !== null;

  return {
    name: 'Semantic Structure',
    passed: hasMain && hasHeader && hasH1 && hasButton,
    message: hasMain && hasHeader && hasH1 && hasButton 
      ? 'Proper semantic structure found'
      : 'Missing semantic elements',
    details: { hasMain, hasHeader, hasNav, hasH1, hasButton }
  };
}

function testAriaLabels() {
  const buttons = document.querySelectorAll('button, [role="button"]');
  const buttonsWithLabels = Array.from(buttons).filter(btn => {
    return btn.hasAttribute('aria-label') || 
           btn.hasAttribute('aria-labelledby') || 
           btn.textContent.trim().length > 0 ||
           btn.hasAttribute('title');
  });

  const passed = buttonsWithLabels.length === buttons.length;

  return {
    name: 'ARIA Labels',
    passed,
    message: passed 
      ? 'All buttons have accessible labels'
      : `${buttons.length - buttonsWithLabels.length} buttons missing labels`,
    details: { total: buttons.length, withLabels: buttonsWithLabels.length }
  };
}

function testKeyboardNavigation() {
  const focusableElements = document.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const hasTabIndexZero = Array.from(focusableElements).every(el => el.tabIndex >= 0);

  return {
    name: 'Keyboard Navigation',
    passed: focusableElements.length > 0 && hasTabIndexZero,
    message: focusableElements.length > 0 
      ? (hasTabIndexZero ? 'Proper tab indices found' : 'Some elements have negative tab indices')
      : 'No focusable elements found',
    details: { total: focusableElements.length, hasTabIndexZero }
  };
}

function testFocusManagement() {
  const hasFocusManagement = document.querySelector('[role="alert"], [aria-live], [role="status"]') !== null;
  const hasSkipLinks = document.querySelector('a[href^="#"]') !== null;

  return {
    name: 'Focus Management',
    passed: hasFocusManagement || hasSkipLinks,
    message: hasFocusManagement 
      ? 'Focus management elements found'
      : (hasSkipLinks ? 'Skip links found' : 'No focus management elements found'),
    details: { hasFocusManagement, hasSkipLinks }
  };
}

function testScreenReaderSupport() {
  const hasLandmarks = document.querySelector('main, [role="main"], nav, [role="navigation"], header, [role="banner"]') !== null;
  const hasAriaLive = document.querySelector('[aria-live]') !== null;
  const hasSemanticElements = document.querySelector('article, section, aside, footer, blockquote, cite') !== null;

  return {
    name: 'Screen Reader Support',
    passed: hasLandmarks && hasSemanticElements,
    message: hasLandmarks 
      ? 'Semantic landmarks found'
      : 'Consider adding semantic landmarks',
    details: { hasLandmarks, hasAriaLive, hasSemanticElements }
  };
}

function testColorContrast() {
  // This is a basic check - for accurate testing, use proper contrast tools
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
    message: 'Color contrast requires manual verification with tools',
    details: { elementsWithText: elementsWithText.length }
  };
}

// Test keyboard shortcuts
function testKeyboardShortcuts() {
  console.log('⌨️ Testing Keyboard Shortcuts...');
  console.log('Try these shortcuts:');
  console.log('N - New quote');
  console.log('C - Copy quote');
  console.log('S - Share quote');
  console.log('F - Toggle favorite');
  console.log('U - New usage suggestion');
  console.log('Space - New quote');
  console.log('T - Cycle themes');
  console.log('R - Retry on error');
}

// Manual checklist
function showManualChecklist() {
  console.log('\n📋 Manual Accessibility Checklist:');
  console.log('□ Navigate using only keyboard (Tab, Shift+Tab, Enter, Space)');
  console.log('□ Test with screen reader (NVDA, JAWS, VoiceOver)');
  console.log('□ Check color contrast with browser tools');
  console.log('□ Test touch interactions on mobile devices');
  console.log('□ Verify text resizing (200% zoom)');
  console.log('□ Test with high contrast mode');
  console.log('□ Test with reduced motion preferences');
  console.log('□ Check focus indicators are visible');
  console.log('□ Verify all interactive elements are reachable');
  console.log('□ Test form validation and error messages');
}

// Run all tests
console.log('🔧 Accessibility Testing Tools Loaded');
console.log('Run runAccessibilityTests() to start testing');
console.log('Run testKeyboardShortcuts() to test keyboard shortcuts');
console.log('Run showManualChecklist() to see manual testing checklist');

// Auto-run tests
window.runAccessibilityTests = runAccessibilityTests;
window.testKeyboardShortcuts = testKeyboardShortcuts;
window.showManualChecklist = showManualChecklist;

console.log('\n🚀 Ready to test! Type runAccessibilityTests() to begin.');
