import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PinoLogger } from 'nestjs-pino';
import { formatEtb } from '../common/format-etb';
import { MAILER_SERVICE, MailMessage, MailerService } from '../mail/mailer.service';
import { scrubEmails } from '../mail/mask-email';
import type { Order } from '../orders/order';
import { USER_REPOSITORY, UserRepository } from '../users/user.repository';
// adjust these two imports to where your Day 55 repositories and tokens live
import { RESTAURANT_REPOSITORY, RestaurantRepository } from '../restaurants/restaurant.repository';
import { DISH_REPOSITORY, DishRepository } from '../dishes/dish.repository';
import { IdempotencyStore } from './idempotency.store';
import {
  OrderConfirmedData, buildSubject, renderOrderConfirmedHtml, renderOrderConfirmedText,
} from './templates/order-confirmed';

@Injectable()
export class NotificationsService {
  private readonly appBaseUrl: string;

  constructor(
    @Inject(MAILER_SERVICE) private readonly mailer: MailerService,
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(RESTAURANT_REPOSITORY) private readonly restaurants: RestaurantRepository,
    @Inject(DISH_REPOSITORY) private readonly dishes: DishRepository,
    private readonly sent: IdempotencyStore,
    private readonly logger: PinoLogger,
    config: ConfigService,
  ) {
    this.logger.setContext(NotificationsService.name);
    this.appBaseUrl = config.getOrThrow<string>('APP_BASE_URL');
  }

  /** Never rejects: a notification is not a dependency of the order. */
  async orderPlaced(order: Order): Promise<void> {
    const key = `order-confirmed:${order.id}`;
    if (!this.sent.claim(key)) {
      this.logger.debug({ key }, 'notification already handled, skipping');
      return;
    }
    try {
      await this.mailer.send(await this.composeOrderConfirmed(order));
    } catch (err) {
      this.sent.release(key); // a failed send can be tried again later
      this.logger.error(
        {
          key,
          orderId: order.id,
          errorName: err instanceof Error ? err.name : 'Error',
          error: scrubEmails(err instanceof Error ? err.message : 'unknown error'),
        },
        'order confirmation could not be sent',
      );
    }
  }

  private async composeOrderConfirmed(order: Order): Promise<MailMessage> {
    const owner = await this.users.findById(order.customerId); // the address comes from the order's owner
    if (!owner) throw new Error(`Order ${order.id} has no owner to notify`);
    const restaurant = await this.restaurants.findById(order.restaurantId);

    const lines = await Promise.all(
      order.lines.map(async (line) => ({
        name: (await this.dishes.findById(line.dishId))?.name ?? `Dish #${line.dishId}`,
        quantity: line.quantity,
      })),
    );

    const data: OrderConfirmedData = {
      restaurantName: restaurant?.name ?? `Restaurant #${order.restaurantId}`,
      orderId: order.id,
      area: order.area,
      lines,
      total: formatEtb(order.totalSantim),
      orderUrl: new URL(`/orders/${order.id}`, this.appBaseUrl).toString(),
    };

    return {
      to: owner.email,
      subject: buildSubject(data.restaurantName, data.total),
      html: renderOrderConfirmedHtml(data),
      text: renderOrderConfirmedText(data),
    };
  }
}