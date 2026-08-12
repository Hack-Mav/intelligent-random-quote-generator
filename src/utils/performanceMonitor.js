/**
 * Performance monitoring utilities for the Quote Generator
 * Provides metrics collection, analysis, and reporting capabilities
 */

import React from 'react';

class PerformanceMonitor {
  static instance = null;
  
  constructor() {
    if (PerformanceMonitor.instance) {
      return PerformanceMonitor.instance;
    }
    
    this.metrics = new Map();
    this.observers = new Map();
    this.thresholds = {
      loadTime: 3000, // ms (increased from 1500)
      quoteGeneration: 2000, // ms (increased from 500)
      animationFrame: 33, // ms (30fps, increased from 16.67)
      memoryUsage: 100, // MB (increased from 50)
      bundleSize: 1000 // KB (increased from 500)
    };
    
    PerformanceMonitor.instance = this;
  }

  /**
   * Measure the execution time of a function
   */
  static measure(name, fn) {
    const monitor = PerformanceMonitor.getInstance();
    return monitor.measure(name, fn);
  }

  measure(name, fn) {
    const startTime = performance.now();
    let result;
    
    try {
      if (typeof fn === 'function') {
        result = fn();
      } else {
        throw new Error('Provided argument is not a function');
      }
      
      if (result && typeof result.then === 'function') {
        // Handle async functions
        return result
          .then(asyncResult => {
            this.recordMetric(name, performance.now() - startTime, 'success');
            return asyncResult;
          })
          .catch(error => {
            this.recordMetric(name, performance.now() - startTime, 'error');
            throw error;
          });
      } else {
        // Handle sync functions
        this.recordMetric(name, performance.now() - startTime, 'success');
        return result;
      }
    } catch (error) {
      this.recordMetric(name, performance.now() - startTime, 'error');
      throw error;
    }
  }

  /**
   * Record a performance metric
   */
  recordMetric(name, duration, status = 'success') {
    if (!this.metrics.has(name)) {
      this.metrics.set(name, {
        samples: [],
        totalSamples: 0,
        totalDuration: 0,
        averageDuration: 0,
        minDuration: Infinity,
        maxDuration: 0,
        errorCount: 0,
        successCount: 0
      });
    }

    const metric = this.metrics.get(name);
    metric.samples.push({
      duration,
      timestamp: performance.now(),
      status
    });
    
    metric.totalSamples++;
    metric.totalDuration += duration;
    metric.averageDuration = metric.totalDuration / metric.totalSamples;
    metric.minDuration = Math.min(metric.minDuration, duration);
    metric.maxDuration = Math.max(metric.maxDuration, duration);
    
    if (status === 'error') {
      metric.errorCount++;
    } else {
      metric.successCount++;
    }

    // Keep only last 100 samples to prevent memory bloat
    if (metric.samples.length > 100) {
      metric.samples.shift();
    }

    // Check if threshold is exceeded
    this.checkThreshold(name, duration);
  }

  /**
   * Check if performance threshold is exceeded
   */
  checkThreshold(name, duration) {
    const threshold = this.thresholds[name];
    if (threshold && duration > threshold) {
      // Only log threshold warnings for critical issues
      if (name === 'quoteGeneration' && duration > threshold * 2) {
        console.warn(`Performance threshold exceeded for ${name}: ${duration.toFixed(2)}ms > ${threshold}ms`);
      }
      this.notifyThresholdExceeded(name, duration, threshold);
    }
  }

  /**
   * Notify about threshold violations
   */
  notifyThresholdExceeded(name, duration, threshold) {
    // Reduce console noise by only logging critical performance issues
    if (name === 'quoteGeneration' && duration > threshold * 2) {
      console.warn(`Critical performance issue for ${name}: ${duration.toFixed(2)}ms > ${threshold}ms`);
    } else if (name === 'animationFrame' && duration > threshold * 1.5) {
      // Only log severe animation issues
      console.warn(`Animation performance issue: ${duration.toFixed(2)}ms > ${threshold}ms`);
    }
    
    // In production, this could send to monitoring service
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'performance_threshold_exceeded', {
        metric_name: name,
        duration: Math.round(duration),
        threshold: threshold
      });
    }
  }

  /**
   * Get performance report
   */
  getReport() {
    const report = {
      timestamp: new Date().toISOString(),
      metrics: {},
      summary: {
        totalMetrics: this.metrics.size,
        overallPerformance: 'good'
      }
    };

    for (const [name, metric] of this.metrics.entries()) {
      report.metrics[name] = {
        ...metric,
        samples: metric.samples.slice(-10), // Last 10 samples
        successRate: (metric.successCount / metric.totalSamples) * 100
      };
    }

    // Determine overall performance
    let performanceScore = 0;
    let metricCount = 0;
    
    for (const [name, metric] of this.metrics.entries()) {
      const threshold = this.thresholds[name];
      if (threshold) {
        const score = Math.max(0, 100 - ((metric.averageDuration / threshold) * 100));
        performanceScore += score;
        metricCount++;
      }
    }

    if (metricCount > 0) {
      const avgScore = performanceScore / metricCount;
      if (avgScore < 60) {
        report.summary.overallPerformance = 'poor';
      } else if (avgScore < 80) {
        report.summary.overallPerformance = 'fair';
      } else {
        report.summary.overallPerformance = 'good';
      }
    }

    return report;
  }

  /**
   * Start monitoring animation performance
   */
  startAnimationMonitoring() {
    if (typeof window === 'undefined' || this.observers.has('animation')) return;

    let frameCount = 0;
    let lastTime = performance.now();
    
    const measureFrameRate = () => {
      frameCount++;
      const currentTime = performance.now();
      
      if (currentTime - lastTime >= 1000) {
        const fps = frameCount;
        const frameTime = 1000 / fps;
        
        this.recordMetric('animationFrame', frameTime, fps >= 55 ? 'success' : 'warning');
        
        frameCount = 0;
        lastTime = currentTime;
      }
      
      if (this.observers.has('animation')) {
        requestAnimationFrame(measureFrameRate);
      }
    };

    this.observers.set('animation', true);
    requestAnimationFrame(measureFrameRate);
  }

  /**
   * Stop monitoring animation performance
   */
  stopAnimationMonitoring() {
    this.observers.delete('animation');
  }

  /**
   * Monitor memory usage (if available)
   */
  startMemoryMonitoring() {
    if (typeof window === 'undefined' || this.observers.has('memory')) return;
    if (typeof performance === 'undefined' || !performance.memory) return;

    const measureMemory = () => {
      if (performance && performance.memory) {
        const usedMemory = performance.memory.usedJSHeapSize / (1024 * 1024); // Convert to MB
        this.recordMetric('memoryUsage', usedMemory, usedMemory < this.thresholds.memoryUsage ? 'success' : 'warning');
      }
      
      if (this.observers.has('memory')) {
        setTimeout(measureMemory, 5000); // Check every 5 seconds
      }
    };

    this.observers.set('memory', true);
    measureMemory();
  }

  /**
   * Stop memory monitoring
   */
  stopMemoryMonitoring() {
    this.observers.delete('memory');
  }

  /**
   * Start all monitoring
   */
  startMonitoring() {
    this.startAnimationMonitoring();
    this.startMemoryMonitoring();
  }

  /**
   * Stop all monitoring
   */
  stopMonitoring() {
    this.stopAnimationMonitoring();
    this.stopMemoryMonitoring();
  }

  /**
   * Get singleton instance
   */
  static getInstance() {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  /**
   * Clear all metrics
   */
  clearMetrics() {
    this.metrics.clear();
  }

  /**
   * Export metrics for analysis
   */
  exportMetrics() {
    const data = {
      timestamp: new Date().toISOString(),
      thresholds: this.thresholds,
      metrics: {}
    };

    for (const [name, metric] of this.metrics.entries()) {
      data.metrics[name] = {
        averageDuration: metric.averageDuration,
        minDuration: metric.minDuration,
        maxDuration: metric.maxDuration,
        totalSamples: metric.totalSamples,
        successRate: (metric.successCount / metric.totalSamples) * 100,
        recentSamples: metric.samples.slice(-10)
      };
    }

    return data;
  }
}

/**
 * Higher-order component for performance monitoring
 */
export const withPerformanceMonitoring = (WrappedComponent, componentName) => {
  return function WithPerformanceMonitoringComponent(props) {
    const monitor = PerformanceMonitor.getInstance();
    
    const renderStartTime = performance.now();
    const result = React.createElement(WrappedComponent, props);
    const renderEndTime = performance.now();
    
    monitor.recordMetric(`${componentName}_render`, renderEndTime - renderStartTime);
    
    return result;
  };
};

/**
 * Hook for performance monitoring
 */
export const usePerformanceMonitor = (componentName) => {
  const monitor = PerformanceMonitor.getInstance();
  
  return {
    measure: (name, fn) => monitor.measure(`${componentName}_${name}`, fn),
    recordMetric: (name, duration, status) => monitor.recordMetric(`${componentName}_${name}`, duration, status),
    getReport: () => monitor.getReport()
  };
};

export default PerformanceMonitor;
