import './comun/zona-horaria';
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.setGlobalPrefix('api');
  // T045 · Detrás del proxy de Azure: la IP real del visitante llega en X-Forwarded-For (límite por IP).
  app.set('trust proxy', 1);
  // CORS: en la nube solo el dominio del frontend (CORS_ORIGIN, separado por comas); en local, cualquiera.
  const origenes = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim()).filter(Boolean);
  app.enableCors({ origin: origenes?.length ? origenes : true });
  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`[EspaciosCloud] API disponible en el puerto ${port} (zona horaria ${process.env.TZ})`);
}
bootstrap();
