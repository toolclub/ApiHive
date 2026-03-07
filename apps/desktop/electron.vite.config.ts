import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import { resolve } from 'path'
import vue from '@vitejs/plugin-vue'

// electron-vite uses esbuild to compile this config (CJS format), __dirname is available
const root = typeof __dirname !== 'undefined' ? __dirname : process.cwd()

// Workspace packages use TypeScript source as main, so we need to bundle them
const workspacePackages = ['@apihive/core', '@apihive/storage', '@apihive/plugin-sdk']

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin({ exclude: workspacePackages })],
    build: {
      rollupOptions: {
        input: {
          index: resolve(root, 'electron/main.ts'),
        },
      },
    },
    resolve: {
      alias: {
        '@': resolve(root, 'electron'),
        '@apihive/core': resolve(root, '../../packages/core/src'),
        '@apihive/storage': resolve(root, '../../packages/storage/src'),
        '@apihive/plugin-sdk': resolve(root, '../../packages/plugin-sdk/src'),
      },
    },
  },
  preload: {
    plugins: [externalizeDepsPlugin({ exclude: workspacePackages })],
    build: {
      rollupOptions: {
        input: {
          index: resolve(root, 'electron/preload.ts'),
        },
      },
    },
    resolve: {
      alias: {
        '@apihive/core': resolve(root, '../../packages/core/src'),
        '@apihive/storage': resolve(root, '../../packages/storage/src'),
        '@apihive/plugin-sdk': resolve(root, '../../packages/plugin-sdk/src'),
      },
    },
  },
  renderer: {
    root: resolve(root, 'src'),
    build: {
      rollupOptions: {
        input: {
          index: resolve(root, 'src/index.html'),
        },
      },
    },
    resolve: {
      alias: {
        '@': resolve(root, 'src'),
        '@apihive/core': resolve(root, '../../packages/core/src'),
        '@apihive/storage': resolve(root, '../../packages/storage/src'),
        '@apihive/plugin-sdk': resolve(root, '../../packages/plugin-sdk/src'),
      },
    },
    plugins: [vue()],
  },
})
