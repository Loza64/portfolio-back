import tseslint from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';

const FRAMEWORKS = ['express', 'express-rate-limit', 'multer', 'mongoose', 'mongoose-paginate-v2', 'cloudinary', 'sharp', 'croner'];

const layer = (files, message, group) => ({
  files,
  ignores: ['src/**/*.spec.ts'],
  rules: { 'no-restricted-imports': ['error', { patterns: [{ group, message }] }] },
});

const onlyFrom = (files, allowed) => ({
  files,
  rules: {
    'no-restricted-imports': [
      'error',
      { patterns: [{ regex: `^(?!${allowed})`, message: 'domain solo puede importar otros archivos de domain.' }] },
    ],
  },
});

export default [
  {
    ignores: ['build/**', 'node_modules/**'],
  },
  {
    files: ['src/**/*.ts'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
    },
    plugins: {
      '@typescript-eslint': tseslint,
    },
    rules: {
      ...tseslint.configs.recommended.rules,
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'warn',
      'no-console': 'warn',
    },
  },
  {
    files: ['src/**/*.ts'],
    ignores: ['src/**/*.spec.ts'],
    rules: {
      '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
    },
  },
  layer(['src/shared/**/*.ts'], 'shared no puede depender de un módulo.', ['src/modules/**']),
  layer(
    ['src/modules/*/application/**/*.ts'],
    'application no puede depender de infraestructura ni de HTTP.',
    ['**/infrastructure/**', 'src/interfaces/**', 'src/shared/config/**', 'src/shared/middlewares/**', ...FRAMEWORKS],
  ),
  onlyFrom(['src/modules/*/domain/**/*.ts'], 'src/(shared|modules/[^/]+)/domain/'),
  onlyFrom(['src/shared/domain/**/*.ts'], 'src/shared/domain/'),
];
