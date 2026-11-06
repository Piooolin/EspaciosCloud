import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EspaciosModule } from './espacios/espacios.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    // Carga las variables de conexión desde el archivo .env
    ConfigModule.forRoot({ isGlobal: true }),

    // Conexión a SQL Server. Las tablas se crean solas (synchronize) en desarrollo.
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        // SQL Server Express suele exponerse como instancia nombrada (p. ej. SQLEXPRESS).
        // Si se define DB_INSTANCE, se conecta por instancia (puerto dinámico vía SQL Browser);
        // si no, se usa el puerto fijo DB_PORT (1433).
        const instancia = config.get<string>('DB_INSTANCE');
        const opciones: Record<string, unknown> = {
          encrypt: false,
          trustServerCertificate: true,
        };
        if (instancia) opciones.instanceName = instancia;

        return {
          type: 'mssql',
          host: config.get<string>('DB_HOST', 'localhost'),
          port: instancia ? undefined : Number(config.get<string>('DB_PORT', '1433')),
          username: config.get<string>('DB_USER', 'sa'),
          password: config.get<string>('DB_PASSWORD', ''),
          database: config.get<string>('DB_NAME', 'yield_management'),
          options: opciones,
          autoLoadEntities: true,
          synchronize: true, // crea/actualiza las tablas automáticamente (solo en desarrollo)
        };
      },
    }),

    EspaciosModule,
    AuthModule,
  ],
})
export class AppModule {}
