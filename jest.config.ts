
/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/libs','<rootDir>/apps'],
  testMatch: ['**/?(*.)+(spec|test).ts'],
  collectCoverageFrom: ['**/*.ts','!**/*.d.ts','!**/index.ts'],
  coverageDirectory: 'coverage',
  moduleFileExtensions: ['ts','js','json'],
  transform: { '^.+.ts$': 'ts-jest' },
};
