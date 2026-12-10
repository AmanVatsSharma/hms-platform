import { defineConfig } from '@nx/jest/preset';

export default defineConfig({
  displayName: 'user-management',
  preset: '../../../../jest.preset.js',
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': ['@swc/jest'],
  },
  moduleNameMapper: {
    '^@hms/shared/(.*)$': '<rootDir>/../../libs/shared/$1/src',
    '^@hms/(.*)$': '<rootDir>/../../libs/$1/src',
    '^@hms/domains/(.*)$': '<rootDir>/../../libs/domains/$1/src',
  },
});
