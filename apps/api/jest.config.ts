export default {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '.',
  testRegex: '.*\\.spec\\.ts$',
  transform: { '^.+\\.(t|j)s$': 'ts-jest' },
  collectCoverageFrom: ['src/**/*.(t|j)s', '!src/**/*.spec.ts'],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@hms/shared/(.*)$': '<rootDir>/../../libs/shared/$1/src',
    '^@hms/domains/(.*)$': '<rootDir>/../../libs/domains/$1/src',
    '^@hms/(.*)$': '<rootDir>/../../libs/$1/src',
  },
};
