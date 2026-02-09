#!/usr/bin/env node

/**
 * Comprehensive Test Runner
 * 
 * This script provides a unified interface for running different types of tests
 * and generating comprehensive reports.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Test configuration
const TEST_CONFIG = {
  unit: {
    command: 'npm run test -- --testPathPattern=src/.*\\.test\\.(js|jsx)$',
    coverage: false,
    watch: false,
  },
  integration: {
    command: 'npm run test -- --testPathPattern=src/.*\\.integration\\.(js|jsx)$',
    coverage: false,
    watch: false,
  },
  all: {
    command: 'npm run test:coverage',
    coverage: true,
    watch: false,
  },
  watch: {
    command: 'npm run test:watch',
    coverage: false,
    watch: true,
  },
};

// ANSI color codes for output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function colorLog(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function runCommand(command, description) {
  try {
    colorLog(`\n🧪 ${description}`, 'cyan');
    colorLog(`Running: ${command}`, 'blue');
    
    const startTime = Date.now();
    const result = execSync(command, { 
      stdio: 'inherit',
      encoding: 'utf8',
      maxBuffer: 1024 * 1024 * 10, // 10MB buffer
    });
    const endTime = Date.now();
    
    colorLog(`✅ ${description} completed in ${endTime - startTime}ms`, 'green');
    return { success: true, duration: endTime - startTime, result };
  } catch (error) {
    colorLog(`❌ ${description} failed`, 'red');
    colorLog(`Error: ${error.message}`, 'red');
    return { success: false, error: error.message };
  }
}

function generateTestReport(results) {
  const reportPath = path.join(process.cwd(), 'test-results', 'summary.json');
  
  // Ensure test-results directory exists
  if (!fs.existsSync(path.dirname(reportPath))) {
    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  }
  
  const summary = {
    timestamp: new Date().toISOString(),
    totalTests: results.length,
    passed: results.filter(r => r.success).length,
    failed: results.filter(r => !r.success).length,
    totalDuration: results.reduce((acc, r) => acc + (r.duration || 0), 0),
    results: results.map(r => ({
      success: r.success,
      duration: r.duration,
      error: r.error,
    })),
  };
  
  fs.writeFileSync(reportPath, JSON.stringify(summary, null, 2));
  colorLog(`📊 Test report generated: ${reportPath}`, 'green');
}

function checkTestEnvironment() {
  const requiredFiles = [
    'jest.config.js',
    'src/setupTests.js',
    'package.json',
  ];
  
  const missingFiles = requiredFiles.filter(file => !fs.existsSync(file));
  
  if (missingFiles.length > 0) {
    colorLog('❌ Missing required test configuration files:', 'red');
    missingFiles.forEach(file => colorLog(`  - ${file}`, 'red'));
    return false;
  }
  
  return true;
}

function main() {
  const args = process.argv.slice(2);
  const testType = args[0] || 'all';
  
  colorLog('🚀 Intelligent Random Quote Generator - Test Runner', 'bright');
  colorLog('===================================================', 'bright');
  
  // Check test environment
  if (!checkTestEnvironment()) {
    process.exit(1);
  }
  
  // Get test configuration
  const config = TEST_CONFIG[testType];
  if (!config) {
    colorLog(`❌ Unknown test type: ${testType}`, 'red');
    colorLog('Available test types: unit, integration, all, watch', 'yellow');
    process.exit(1);
  }
  
  // Run tests
  const results = [];
  
  if (testType === 'all') {
    // Run unit tests
    const unitResult = runCommand(
      'npm run test -- --testPathPattern=src/.*\\.test\\.(js|jsx)$ --passWithNoTests',
      'Unit Tests'
    );
    results.push(unitResult);
    
    // Run integration tests
    const integrationResult = runCommand(
      'npm run test -- --testPathPattern=src/.*\\.integration\\.(js|jsx)$ --passWithNoTests',
      'Integration Tests'
    );
    results.push(integrationResult);
    
    // Generate coverage
    if (unitResult.success && integrationResult.success) {
      const coverageResult = runCommand(
        'npm run test:coverage',
        'Coverage Report'
      );
      results.push(coverageResult);
    }
  } else {
    // Run specific test type
    const result = runCommand(config.command, `${testType.charAt(0).toUpperCase() + testType.slice(1)} Tests`);
    results.push(result);
  }
  
  // Generate summary report
  generateTestReport(results);
  
  // Print summary
  colorLog('\n📋 Test Summary', 'bright');
  colorLog('==============', 'bright');
  
  const passed = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  
  colorLog(`Total: ${results.length} test suites`, 'blue');
  colorLog(`Passed: ${passed}`, 'green');
  colorLog(`Failed: ${failed}`, failed > 0 ? 'red' : 'green');
  
  if (failed > 0) {
    colorLog('\n❌ Some tests failed. Check the logs above for details.', 'red');
    process.exit(1);
  } else {
    colorLog('\n✅ All tests passed successfully!', 'green');
  }
}

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  colorLog(`❌ Uncaught exception: ${error.message}`, 'red');
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  colorLog(`❌ Unhandled rejection at: ${promise}, reason: ${reason}`, 'red');
  process.exit(1);
});

// Run main function
if (require.main === module) {
  main();
}

module.exports = { runCommand, generateTestReport, checkTestEnvironment };
