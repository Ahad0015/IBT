import { Injectable, Logger } from '@nestjs/common';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { MailerService, MailMessage } from './mailer.interface';

@Injectable()
export class ConsoleMailerService implements MailerService {
  private readonly logger = new Logger(ConsoleMailerService.name);

  async send(message: MailMessage): Promise<void> {
    const directory = join(process.cwd(), 'tmp', 'mail');
    await mkdir(directory, { recursive: true });

    const id = randomUUID();
    const htmlPath = join(directory, `${id}.html`);
    const textPath = join(directory, `${id}.txt`);

    // Keep the full recipient out of logs and filenames.
    await Promise.all([
      writeFile(htmlPath, message.html, { encoding: 'utf8', flag: 'wx' }),
      writeFile(textPath, message.text, { encoding: 'utf8', flag: 'wx' }),
    ]);

    this.logger.log(
      `Mail captured for ${this.maskAddress(message.to)}; subject="${message.subject}"; file=${htmlPath}`,
    );
  }

  private maskAddress(address: string): string {
    const at = address.lastIndexOf('@');
    if (at <= 0) return '***';
    const local = address.slice(0, at);
    const domain = address.slice(at + 1);
    return `${local.slice(0, 1)}***@${domain}`;
  }
}
