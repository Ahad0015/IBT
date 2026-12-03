# Day 65 — Confirmations That Survive an Outage

This project snapshot contains the Day 65 mail and notification implementation.

## What was added

- `MailerService` is an interface exposed through the `MAILER` injection token.
- `ConsoleMailerService` captures both HTML and plain-text messages under `./tmp/mail/`.
- Recipient addresses are masked in logs.
- `NotificationsService` builds the confirmation message and addresses it using
  `restaurantOwnerEmail` (the restaurant owner's email), not a controller-supplied
  address.
- The HTML and text templates include the same facts: customer, restaurant,
  order ID, total, and a single link back to the order.
- The subject names the restaurant and total.
- Notification delivery errors are logged and swallowed. The caller can return
  the successful order response even if the mail adapter throws.
- A notification key based on the order ID suppresses duplicate calls. Concurrent
  calls for the same order share one in-flight delivery.

## Integration point

Persist the order and return/use the saved order first. Then invoke the
notification service from the application service (not from the controller):

```ts
await this.notifications.orderPlaced({
  id: savedOrder.id,
  customerName: savedOrder.customer.name,
  restaurantName: savedOrder.restaurant.name,
  restaurantOwnerEmail: savedOrder.restaurant.owner.email,
  total: savedOrder.total,
});
return savedOrder;
```

The HTTP controller should call the order application service only; it should
not mention or inject mail. Import `NotificationsModule` in the module that
provides the order application service.

## Outage check

`FailingMailerService` is a deliberately broken adapter for the outage exercise.
In a test module, override `MAILER` with `FailingMailerService`; POSTing an order
must still return `201` because `NotificationsService.orderPlaced()` catches
transport errors. Calling `orderPlaced()` twice for the same order after a
successful delivery sends only once.

The idempotency set is process-local, matching this starter's in-memory scope.
For multi-instance or restart-safe production delivery, persist notification
keys in the database with a unique constraint/outbox record.

## Temporary output

`tmp/` is ignored by Git. The local mail adapter writes `.html` and `.txt`
captures there.
