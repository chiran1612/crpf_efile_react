import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  /**
   * "TinyMCE is a compressed third-party library placed in the public folder.
   *  Because minified code naturally triggers ESLint formatting/style rules even though the 
   * underlying library works properly, 
   * we added public to globalIgnores in the ESLint config so ESLint only checks our actual source code."
   */
  globalIgnores(['dist', 'node_modules', 'public']),
  {
    files: ['src/**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
]);
