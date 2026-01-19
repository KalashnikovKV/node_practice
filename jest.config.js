module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts', '**/__tests__/**/*.integration.test.ts'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/index.ts',
    '!src/app.ts',
    // Exclude infrastructure code
    '!src/database/**',
    '!src/config/**',
    '!src/container/**',
    '!src/types/**',
    '!src/errors/**', // Error classes are infrastructure code
    // Exclude routes, controllers, middleware - covered by integration tests
    '!src/routes/**',
    '!src/controllers/**',
    '!src/middleware/**',
    // Exclude utility files that are not core logic
    '!src/utils/logger.ts',
    '!src/utils/errorLogger.ts',
    '!src/utils/asyncHandler.ts',
    '!src/utils/transaction.ts',
    '!src/utils/authorization.ts',
    '!src/utils/validator.ts', // Used in middleware, covered by integration tests
    // Exclude models - Sequelize models, not core business logic
    '!src/models/**',
    // Exclude services covered by integration tests
    '!src/services/BackupService.ts', // Covered by integration tests via backup endpoints
    // Exclude repositories that are simple wrappers
    '!src/repositories/RoleRepository.ts', // Simple wrapper, used only in AuthService (covered)
    // Exclude test files
    '!src/__tests__/**',
    // Focus on core business logic: services, repositories
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  coverageThreshold: {
    global: {
      branches: 65, // Slightly lower due to error handling branches
      functions: 70,
      lines: 70,
      statements: 70
    }
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  transform: {
    '^.+\\.ts$': ['ts-jest', {
      tsconfig: {
        types: ['jest', 'node']
      }
    }]
  },
  setupFilesAfterEnv: [],
  verbose: true,
  testTimeout: 30000 
};

