//  @ts-check

import { tanstackConfig } from '@tanstack/eslint-config'

export default [
  ...tanstackConfig,
  {
    rules: {
      'import/no-cycle': 'warn',
      'import/order': 'warn',
      'sort-imports': 'off',
      '@typescript-eslint/array-type': 'off',
      '@typescript-eslint/require-await': 'off',
      'pnpm/json-enforce-catalog': 'off',
      'no-console': [
        'warn',
        {
          allow: ['warn', 'error'],
        },
      ],
    },
  },

  {
    ignores: [
      'eslint.config.js',
      'prettier.config.js',
      'node_modules',
      'dist',
      'build',
      'coverage',
      '.tanstack',
      '.turbo',
      '.vite',
      'public',
      '**/routeTree.gen.ts',
    ],
  },
]
