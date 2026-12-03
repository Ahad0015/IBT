import { Module } from '@nestjs/common';
import { ConsoleMailerService } from './console-mailer.service';
import { MAILER } from './mailer.interface';

@Module({
  providers: [
    ConsoleMailerService,
    { provide: MAILER, useExisting: ConsoleMailerService },
  ],
  exports: [MAILER, ConsoleMailerService],
})
export class MailModule {}
