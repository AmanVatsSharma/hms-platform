export default {
  displayName: 'cdn',
  preset: '../../../../jest.config.ts',
  coverageDirectory: '../../../../coverage/libs/infrastructure/cdn',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.lib.json' }],
  },
};
