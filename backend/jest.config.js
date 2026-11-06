/** Pruebas unitarias (T003): motor de precios y dominio Reserva. */
module.exports = {
  rootDir: '.',
  testMatch: ['<rootDir>/test/unit/**/*.spec.ts'],
  transform: { '^.+\.ts$': 'ts-jest' },
  moduleFileExtensions: ['ts', 'js', 'json'],
  testEnvironment: 'node',
  collectCoverageFrom: ['src/precios/**/*.ts', 'src/reservas/entidades/**/*.ts'],
};
