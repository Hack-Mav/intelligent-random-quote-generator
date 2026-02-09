#!/usr/bin/env node

/**
 * Simple bundle size monitor for Vite dist output.
 * Usage (after build): node scripts/bundle-size-monitor.js
 */

import fs from 'fs';
import path from 'path';
import url from 'url';

const __filename = url.fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const DIST_DIR = path.join(projectRoot, 'dist');
const ASSETS_DIR = path.join(DIST_DIR, 'assets');

// Size limits (bytes)
const SIZE_LIMITS = {
  'index-*.js': 150 * 1024,       // 150 KB
  'react-vendor-*.js': 220 * 1024,// 220 KB
  'animations-*.js': 150 * 1024,  // 150 KB
  'index-*.css': 30 * 1024,       // 30 KB
  'index.html': 10 * 1024         // 10 KB
};

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const value = bytes / Math.pow(k, i);
  return `${value.toFixed(2)} ${sizes[i]}`;
}

function globToRegex(pattern) {
  // Very small glob → regex converter for patterns like "index-*.js"
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  const regexStr = '^' + escaped.replace(/\*/g, '.*') + '$';
  return new RegExp(regexStr);
}

function listFilesSafe(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir);
}

function findMatchingFiles(pattern) {
  const regex = globToRegex(pattern);

  // index.html lives in dist root, others in dist/assets
  if (pattern === 'index.html') {
    const files = listFilesSafe(DIST_DIR).filter((f) => regex.test(f));
    return files.map((f) => path.join(DIST_DIR, f));
  }

  const files = listFilesSafe(ASSETS_DIR).filter((f) => regex.test(f));
  return files.map((f) => path.join(ASSETS_DIR, f));
}

function checkBundleSizes() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error(`[bundle-size-monitor] dist directory not found at: ${DIST_DIR}`);
    console.error('Run the production build first: npm run build:prod');
    process.exit(1);
  }

  let hasFailures = false;
  console.log('=== Bundle Size Report ===');

  for (const [pattern, limit] of Object.entries(SIZE_LIMITS)) {
    const files = findMatchingFiles(pattern);

    if (files.length === 0) {
      console.warn(`Pattern "${pattern}": no matching files found (skipped)`);
      continue;
    }

    for (const filePath of files) {
      const stat = fs.statSync(filePath);
      const size = stat.size;
      const relative = path.relative(projectRoot, filePath);
      const ok = size <= limit;

      const status = ok ? 'OK' : 'EXCEEDED';
      console.log(
        `${status.padEnd(9)}  ${relative}  (${formatBytes(size)} / limit ${formatBytes(limit)})`
      );

      if (!ok) {
        hasFailures = true;
      }
    }
  }

  console.log('===========================');

  if (hasFailures) {
    console.error('[bundle-size-monitor] One or more bundles exceeded size limits.');
    process.exit(1);
  } else {
    console.log('[bundle-size-monitor] All bundles are within size limits.');
    process.exit(0);
  }
}

checkBundleSizes();