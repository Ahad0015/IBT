export interface OrderConfirmationTemplateData {
  orderId: number | string;
  customerName: string;
  restaurantName: string;
  total: number;
  currency?: string;
  appUrl: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function money(total: number, currency: string): string {
  return `${currency} ${(total / 100).toFixed(2)}`;
}

export function orderConfirmationSubject(data: OrderConfirmationTemplateData): string {
  return `Order confirmed — ${data.restaurantName} — ${money(data.total, data.currency ?? 'ETB')}`;
}

export function orderConfirmationHtml(data: OrderConfirmationTemplateData): string {
  const customer = escapeHtml(data.customerName);
  const restaurant = escapeHtml(data.restaurantName);
  const total = escapeHtml(money(data.total, data.currency ?? 'ETB'));
  const url = escapeHtml(data.appUrl);
  const orderId = escapeHtml(String(data.orderId));

  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body>
  <main>
    <h1>Your order is confirmed</h1>
    <p>Hello ${customer},</p>
    <p>${restaurant} has received your order.</p>
    <p><strong>Order:</strong> #${orderId}</p>
    <p><strong>Total:</strong> ${total}</p>
    <p>Thank you for ordering with Addis Eats.</p>
    <p><a href="${url}">View your order</a></p>
  </main>
</body>
</html>`;
}

export function orderConfirmationText(data: OrderConfirmationTemplateData): string {
  const currency = data.currency ?? 'ETB';
  return [
    'Your order is confirmed',
    '',
    `Hello ${data.customerName},`,
    `${data.restaurantName} has received your order.`,
    `Order: #${data.orderId}`,
    `Total: ${money(data.total, currency)}`,
    'Thank you for ordering with Addis Eats.',
    `View your order: ${data.appUrl}`,
  ].join('\n');
}
