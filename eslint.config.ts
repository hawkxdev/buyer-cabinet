import eslintPluginVue from 'eslint-plugin-vue'
import ts from 'typescript-eslint'
import nuxtUI from '@nuxt/ui/eslint'

export default ts.config(
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'auto-imports.d.ts',
      'components.d.ts',
      'src/route-map.d.ts',
      'coverage/**'
    ]
  },
  ...ts.configs.recommended,
  ...eslintPluginVue.configs['flat/recommended'],
  {
    files: ['*.vue', '**/*.vue'],
    languageOptions: {
      parserOptions: {
        parser: ts.parser
      }
    },
    rules: {
      'vue/multi-word-component-names': 'off',
      'no-undef': 'off'
    }
  },
  ...nuxtUI({
    entryPoint: 'src/assets/css/main.css',
    colors: {
      primary: 'teal',
      success: 'emerald',
      warning: 'amber',
      neutral: 'stone'
    },
    rules: {
      'no-unknown-classes': 'error',
      'no-conflicting-classes': 'error',
      'no-palette-colors': 'error'
    }
  })
)
