import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  // Habilita CORS para que el frontend (React) pueda consumir la API
  app.enableCors();
  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`[Yield Management] API disponible en http://localhost:${port}/api`);
}
bootstrap();
