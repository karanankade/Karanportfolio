import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^_' }],
      'react-refresh/only-export-components': ['error', {
        allowConstantExport: true,
        allowExportNames: ['useAchievements', 'useAudio', 'usePerformance', 'useScene', 'ACHIEVEMENTS', 'TIERS'],
      }],
    },
  },
  {
    // Three.js / React Three Fiber hooks return mutable GPU/scene/camera/texture objects by design
    files: [
      'src/App.jsx',
      'src/components/canvas/**/*.{js,jsx}',
      'src/hooks/**/*.{js,jsx}',
    ],
    rules: {
      'react-hooks/immutability': 'off',
    },
  },
  {
    files: ['scripts/**/*.{js,mjs}', 'tmp/**/*.js', 'seo-plugin.js', 'vite.config.js', 'portfolio-itom/**/*.js'],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.browser,
      },
    },
  },
])
