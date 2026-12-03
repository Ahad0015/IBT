import type { ConfigService } from '@nestjs/config';
import type { PinoLogger } from 'nestjs-pino';
import type { MailMessage, MailerService } from '../mail/mailer.service';
import { IdempotencyStore } from './idempotency.store';
import { NotificationsService } from './notifications.service';

const order = {
  id: 7, customerId: 1, restaurantId: 1, area: 'BOLE', totalSantim: 45050,
  lines: [{ dishId: 1, quantity: 2 }, { dishId: 2, quantity: 1 }],
} as unknown as Parameters<NotificationsService['orderPlaced']>[0]; // adjust to your Order

function build(mailer: MailerService) {
  const lines: unknown[] = [];
  const record = (obj: unknown, msg?: string): void => { lines.push({ obj, msg }); };
  const logger = { setContext: () => undefined, info: record, warn: record, error: record, debug: record } as unknown as PinoLogger;
  const users = { findById: (id: number) => (id === 1 ? { id: 1, email: 'selam@example.com' } : undefined) };
  const restaurants = { findById: () => ({ id: 1, name: 'Kategna' }) };
  const dishes = { findById: (id: number) => ({ id, name: id === 1 ? 'Doro Wat' : 'Shiro' }) };
  const config = { getOrThrow: () => 'http://localhost:5173' } as unknown as ConfigService;
  const service = new NotificationsService(
    mailer, users as never, restaurants as never, dishes as never, new IdempotencyStore(), logger, config,
  );
  return { service, lines };
}

class FakeMailer implements MailerService {
  readonly sent: MailMessage[] = [];
  async send(message: MailMessage): Promise<void> { this.sent.push(message); }
}

describe('NotificationsService.orderPlaced', () => {
  it("sends one confirmation, to the order owner's address", async () => {
    const mailer = new FakeMailer();
    await build(mailer).service.orderPlaced(order);
    expect(mailer.sent).toHaveLength(1);
    expect(mailer.sent[0]?.to).toBe('selam@example.com');
    expect(mailer.sent[0]?.subject).toContain('Kategna');
  });

  it('sends nothing the second time', async () => {
    const mailer = new FakeMailer();
    const { service } = build(mailer);
    await service.orderPlaced(order);
    await service.orderPlaced(order);
    expect(mailer.sent).toHaveLength(1);
  });

  it('does not throw when the mailer is broken, and logs no full address', async () => {
    const broken: MailerService = {
      send: async () => { throw new Error('550 selam@example.com rejected: connection refused'); },
    };
    const { service, lines } = build(broken);
    await expect(service.orderPlaced(order)).resolves.toBeUndefined();
    expect(JSON.stringify(lines)).toContain('could not be sent');
    expect(JSON.stringify(lines)).not.toContain('selam@example.com');
  });

  it('allows a retry after a failed send', async () => {
    const mailer = new FakeMailer();
    let fail = true;
    const flaky: MailerService = {
      send: async (m) => { if (fail) throw new Error('timeout'); await mailer.send(m); },
    };
    const { service } = build(flaky);
    await service.orderPlaced(order);
    fail = false;
    await service.orderPlaced(order);
    expect(mailer.sent).toHaveLength(1);
  });
});