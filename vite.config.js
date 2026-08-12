import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const isProduction = mode === 'production'
  const env = loadEnv(mode, __dirname, 'VITE_')
  
  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
      },
    },
    build: {
      // Enable code splitting
      rollupOptions: {
        output: {
          manualChunks: (id) => {
            // Split vendor libraries
            if (id.includes('node_modules')) {
              if (id.includes('react') || id.includes('react-dom')) {
                return 'react-vendor'
              }
              // Split animation library
              if (id.includes('framer-motion')) {
                return 'animations'
              }
              // Split other vendors
              return 'vendor'
            }
          }
        }
      },
      // Optimize chunks
      chunkSizeWarningLimit: 1000,
      // Minify options
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: isProduction,
          drop_debugger: isProduction,
          pure_funcs: isProduction ? ['console.log', 'console.info'] : [],
        },
        mangle: isProduction,
        format: {
          comments: false,
        }
      },
      // Generate source maps for production debugging
      sourcemap: !isProduction,
      // Optimize assets
      assetsInlineLimit: 4096,
      // Target modern browsers
      target: 'es2020',
      // CSS code splitting
      cssCodeSplit: true,
      // Empty outDir on build
      emptyOutDir: true,
      // Report compressed size
      reportCompressedSize: isProduction,
      // Asset directory
      assetsDir: 'assets',
      // Output directory
      outDir: 'dist',
    },
    // Optimize dependencies
    optimizeDeps: {
      include: ['react', 'react-dom', 'framer-motion']
    },
    // CSS optimization
    css: {
      devSourcemap: !isProduction,
      preprocessorOptions: {},
      modules: {
        localsConvention: 'camelCase'
      }
    },
    // Development server optimization
    server: {
      hmr: {
        overlay: false
      }
    },
    // Preview server configuration
    preview: {
      port: 4173,
      host: true
    },
    // Environment variables prefix
    envPrefix: 'VITE_',
    // Expose selected environment variables to client as process.env
    define: {
      'process.env.VITE_ENABLE_ERROR_REPORTING': JSON.stringify(env.VITE_ENABLE_ERROR_REPORTING),
      'process.env.VITE_API_BASE_URL': JSON.stringify(env.VITE_API_BASE_URL || 'https://api.quotable.io/random'),
      'process.env.VITE_FALLBACK_API_URL': JSON.stringify(env.VITE_FALLBACK_API_URL || 'https://stoic-quotes.com/api/quote'),
      'process.env.VITE_ENABLE_SERVICE_WORKER': JSON.stringify(env.VITE_ENABLE_SERVICE_WORKER || 'true'),
    }
  }
})
