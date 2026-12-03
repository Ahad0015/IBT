import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';
import { mountDocs } from './docs/swagger.setup';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger)); // Nest's own startup lines become JSON too
  configureApp(app);
  mountDocs(app, app.get(ConfigService).get<string>('NODE_ENV'));
  await app.listen(3000);
}
void bootstrap();