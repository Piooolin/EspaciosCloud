import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { EspaciosModule } from './espacios/espacios.module';
import { ReservasModule } from './reservas/reservas.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(), // T013 · necesario para TemporizadorExpiracion

    // Conexión a SQL Server. En desarrollo las tablas se crean/actualizan solas (synchronize).
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const instancia = config.get<string>('DB_INSTANCE');
        // T046 · Azure SQL exige conexión cifrada (DB_ENCRYPT=true); en local se acepta el certificado propio.
        const cifrar = config.get<string>('DB_ENCRYPT') === 'true';
        const opciones: Record<string, unknown> = { encrypt: cifrar, trustServerCertificate: !cifrar };
        if (instancia) opciones.instanceName = instancia;
        return {
          type: 'mssql',
          host: config.get<string>('DB_HOST', 'localhost'),
          port: instancia ? undefined : Number(config.get<string>('DB_PORT', '1433')),
          username: config.get<string>('DB_USER', 'sa'),
          password: config.get<string>('DB_PASSWORD', ''),
          database: config.get<string>('DB_NAME', 'espacioscloud'),
          options: opciones,
          autoLoadEntities: true,
          synchronize: true,
          dropSchema: config.get<string>('DB_DROP_SCHEMA') === 'true', // solo en pruebas e2e
        };
      },
    }),

    // T044 · FR-016: 100 peticiones por minuto y por IP (se omite en las pruebas automáticas).
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 100 }],
      skipIf: () => process.env.NODE_ENV === 'test',
      errorMessage: 'Demasiados intentos seguidos. Espera un minuto y vuelve a intentarlo.',
    }),

    AuthModule,
    EspaciosModule,
    ReservasModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
