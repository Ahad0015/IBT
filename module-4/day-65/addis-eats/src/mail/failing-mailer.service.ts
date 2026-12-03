import { Injectable } from '@nestjs/common';
import { MailerService, MailMessage } from './mailer.interface';

/** Test/demo adapter used to prove that mail is not an order dependency. */
@Injectable()
export class FailingMailerService implements MailerService {
  async send(_message: MailMessage): Promise<void> {
    throw new Error('Deliberately broken mail transport');
  }
}
