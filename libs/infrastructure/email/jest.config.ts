import { defineConfig } from '@nx/jest/preset';

export default defineConfig({
  displayName: 'email',
  preset: '../../../../jest.preset.js',
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': ['@swc/jest'],
  },
});
