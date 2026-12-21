import { defineConfig } from 'oxlint';
import algoan from '@algoan/oxlint-config';

export default defineConfig({
  extends: [algoan],
  ignorePatterns: ['**/*.test.ts', '**/helpers.ts'],
  options: { typeAware: true },
  rules: {
    'no-magic-numbers': ['error', { ignoreArrayIndexes: false, ignore: [0, 1, -1] }],
    'typescript/method-signature-style': 'off',
    'typescript/no-dynamic-delete': 'off',
    'typescript/no-extraneous-class': ['error', { allowWithDecorator: true }],
    'typescript/no-unsafe-argument': 'off',
    'typescript/no-unsafe-assignment': 'off',
    'typescript/no-unsafe-call': 'off',
    'typescript/no-unsafe-member-access': 'off',
    'typescript/no-unsafe-return': 'off',
  },
});
