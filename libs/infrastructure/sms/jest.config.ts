const { createJestConfig } = require('@nx/jest');

module.exports = createJestConfig(__dirname, {
  displayName: 'sms',
  preset: 'ts-jest/presets/default',
  testMatch: ['**/+(*.)+(spec|test).[jt]s?(x)'],
});
