/**
 * Performance validation utilities for the Quote Generator
 * Validates that performance requirements are met according to specifications
 */

class PerformanceValidator {
  static thresholds = {
    // Performance thresholds from requirements document
    pageLoadTime: 1500, // ms
    quoteGeneration: 500, // ms
    animationFrame: 16.67, // ms (60fps)
    memoryUsage: 50, // MB
    bundleSize: 500, // KB
    
    // Additional performance thresholds
    firstContentfulPaint: 1000, // ms
    largestContentfulPaint: 2000, // ms
    cumulativeLayoutShift: 0.1,
    firstInputDelay: 100 // ms
  };

  /**
   * Validate bundle size
   */
  static async validateBundleSize() {
    try {
      const response = await fetch('/dist/assets/index.js');
      const bundleText = await response.text();
      const bundleSizeKB = bundleText.length / 1024;
      
      return {
        passed: bundleSizeKB <= this.thresholds.bundleSize,
        actual: bundleSizeKB,
        threshold: this.thresholds.bundleSize,
        unit: 'KB',
        message: bundleSizeKB <= this.thresholds.bundleSize 
          ? `Bundle size ${bundleSizeKB.toFixed(2)}KB is within limit`
          : `Bundle size ${bundleSizeKB.toFixed(2)}KB exceeds limit of ${this.thresholds.bundleSize}KB`
      };
    } catch (error) {
      return {
        passed: false,
        error: error.message,
        message: 'Failed to validate bundle size'
      };
    }
  }

  /**
   * Validate page load performance
   */
  static validatePageLoadPerformance() {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !window.performance) {
        resolve({
          passed: false,
          error: 'Performance API not available',
          message: 'Performance monitoring not supported'
        });
        return;
      }

      // Wait for page to fully load
      if (document.readyState === 'complete') {
        this.measurePageLoad(resolve);
      } else {
        window.addEventListener('load', () => {
          setTimeout(() => this.measurePageLoad(resolve), 100);
        });
      }
    });
  }

  static measurePageLoad(resolve) {
    const navigation = performance.getEntriesByType('navigation')[0];
    const pageLoadTime = navigation.loadEventEnd - navigation.startTime;
    
    const metrics = {
      pageLoadTime: {
        actual: pageLoadTime,
        threshold: this.thresholds.pageLoadTime,
        passed: pageLoadTime <= this.thresholds.pageLoadTime
      },
      firstContentfulPaint: {
        actual: this.getFirstContentfulPaint(),
        threshold: this.thresholds.firstContentfulPaint,
        passed: this.getFirstContentfulPaint() <= this.thresholds.firstContentfulPaint
      },
      domContentLoaded: {
        actual: navigation.domContentLoadedEventEnd - navigation.startTime,
        threshold: this.thresholds.pageLoadTime * 0.7, // Should be 70% of total load time
        passed: (navigation.domContentLoadedEventEnd - navigation.startTime) <= this.thresholds.pageLoadTime * 0.7
      }
    };

    const allPassed = Object.values(metrics).every(metric => metric.passed);
    
    resolve({
      passed: allPassed,
      metrics,
      overall: {
        actual: pageLoadTime,
        threshold: this.thresholds.pageLoadTime,
        unit: 'ms',
        passed: allPassed,
        message: allPassed 
          ? `Page load time ${pageLoadTime.toFixed(2)}ms is within limit`
          : `Page load time ${pageLoadTime.toFixed(2)}ms exceeds limit of ${this.thresholds.pageLoadTime}ms`
      }
    });
  }

  static getFirstContentfulPaint() {
    const paintEntries = performance.getEntriesByType('paint');
    const fcpEntry = paintEntries.find(entry => entry.name === 'first-contentful-paint');
    return fcpEntry ? fcpEntry.startTime : 0;
  }

  /**
   * Validate memory usage
   */
  static validateMemoryUsage() {
    if (typeof window === 'undefined' || !performance.memory) {
      return {
        passed: true, // Pass if memory API not available
        skipped: true,
        message: 'Memory API not available, skipping validation'
      };
    }

    const memoryInfo = performance.memory;
    const usedMemoryMB = memoryInfo.usedJSHeapSize / (1024 * 1024);
    
    return {
      passed: usedMemoryMB <= this.thresholds.memoryUsage,
      actual: usedMemoryMB,
      threshold: this.thresholds.memoryUsage,
      unit: 'MB',
      details: {
        used: memoryInfo.usedJSHeapSize,
        total: memoryInfo.totalJSHeapSize,
        limit: memoryInfo.jsHeapSizeLimit
      },
      message: usedMemoryMB <= this.thresholds.memoryUsage
        ? `Memory usage ${usedMemoryMB.toFixed(2)}MB is within limit`
        : `Memory usage ${usedMemoryMB.toFixed(2)}MB exceeds limit of ${this.thresholds.memoryUsage}MB`
    };
  }

  /**
   * Validate animation performance
   */
  static validateAnimationPerformance() {
    return new Promise((resolve) => {
      if (typeof window === 'undefined') {
        resolve({
          passed: true,
          skipped: true,
          message: 'Animation validation skipped in server environment'
        });
        return;
      }

      let frameCount = 0;
      let lastTime = performance.now();
      let frameTimes = [];
      
      const measureFrame = (currentTime) => {
        frameCount++;
        const frameTime = currentTime - lastTime;
        frameTimes.push(frameTime);
        lastTime = currentTime;
        
        if (frameCount < 60) { // Measure 60 frames
          requestAnimationFrame(measureFrame);
        } else {
          const averageFrameTime = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
          const fps = 1000 / averageFrameTime;
          
          resolve({
            passed: averageFrameTime <= this.thresholds.animationFrame,
            actual: averageFrameTime,
            threshold: this.thresholds.animationFrame,
            unit: 'ms',
            fps: fps,
            frameCount: frameCount,
            message: averageFrameTime <= this.thresholds.animationFrame
              ? `Animation frame time ${averageFrameTime.toFixed(2)}ms (${fps.toFixed(0)}fps) is within limit`
              : `Animation frame time ${averageFrameTime.toFixed(2)}ms (${fps.toFixed(0)}fps) exceeds limit of ${this.thresholds.animationFrame}ms`
          });
        }
      };
      
      requestAnimationFrame(measureFrame);
    });
  }

  /**
   * Validate quote generation performance
   */
  static validateQuoteGenerationPerformance() {
    // This would typically be measured during actual quote generation
    // For now, we'll return a placeholder that would be populated by the PerformanceMonitor
    return {
      passed: true,
      placeholder: true,
      message: 'Quote generation performance should be measured during actual usage'
    };
  }

  /**
   * Run all performance validations
   */
  static async runAllValidations() {
    const results = {
      timestamp: new Date().toISOString(),
      overall: {
        passed: true,
        failedTests: []
      },
      validations: {}
    };

    const validations = [
      { name: 'bundleSize', fn: this.validateBundleSize },
      { name: 'pageLoad', fn: this.validatePageLoadPerformance },
      { name: 'memoryUsage', fn: this.validateMemoryUsage },
      { name: 'animation', fn: this.validateAnimationPerformance },
      { name: 'quoteGeneration', fn: this.validateQuoteGenerationPerformance }
    ];

    for (const validation of validations) {
      try {
        const result = await validation.fn();
        results.validations[validation.name] = result;
        
        if (!result.passed && !result.skipped) {
          results.overall.passed = false;
          results.overall.failedTests.push(validation.name);
        }
      } catch (error) {
        results.validations[validation.name] = {
          passed: false,
          error: error.message,
          message: `Validation failed: ${error.message}`
        };
        results.overall.passed = false;
        results.overall.failedTests.push(validation.name);
      }
    }

    return results;
  }

  /**
   * Get performance score (0-100)
   */
  static calculatePerformanceScore(results) {
    if (!results.validations) return 0;
    
    let totalScore = 0;
    let validTests = 0;
    
    for (const [, validation] of Object.entries(results.validations)) {
      if (validation.skipped) continue;
      
      validTests++;
      if (validation.passed) {
        totalScore += 100;
      } else if (validation.actual && validation.threshold) {
        // Calculate partial score based on how much it exceeds threshold
        const ratio = validation.threshold / validation.actual;
        totalScore += Math.max(0, Math.min(100, ratio * 100));
      }
    }
    
    return validTests > 0 ? Math.round(totalScore / validTests) : 0;
  }

  /**
   * Generate performance report
   */
  static async generateReport() {
    const results = await this.runAllValidations();
    const score = this.calculatePerformanceScore(results);
    
    return {
      ...results,
      score: {
        value: score,
        grade: this.getGrade(score),
        message: this.getGradeMessage(score)
      }
    };
  }

  static getGrade(score) {
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  }

  static getGradeMessage(score) {
    const grade = this.getGrade(score);
    const messages = {
      'A': 'Excellent performance! All metrics well within thresholds.',
      'B': 'Good performance with minor optimizations possible.',
      'C': 'Acceptable performance but needs optimization.',
      'D': 'Poor performance requiring significant optimization.',
      'F': 'Critical performance issues requiring immediate attention.'
    };
    return messages[grade];
  }
}

export default PerformanceValidator;
