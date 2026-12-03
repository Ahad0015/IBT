import { NotificationsModule } from './notifications/notifications.module';
import { LoggerModule } from 'nestjs-pino';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { buildLoggerParams } from './common/logger/logger.config';

@Module({
  imports: [
    NotificationsModule,
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        buildLoggerParams(
          config.get<string>('LOG_LEVEL', 'info'),
          config.get<string>('NODE_ENV', 'development'),
        ),
    }),
    // orders, restaurants, dishes...
  ],
  // providers + configure() from Day 59 stay as they are
})
export class AppModule implements NestModule { /* ... */ }