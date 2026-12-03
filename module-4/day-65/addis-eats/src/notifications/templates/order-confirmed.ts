import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { escapeHtml as esc } from '../../common/escape-html';

export interface OrderConfirmedData {
  restaurantName: string;
  orderId: number;
  area: string;
  lines: { name: string; quantity: number }[];
  total: string;      // already formatted with formatEtb
  orderUrl: string;   // the one link back to the app
}

// the MJML-compiled partials from the starter; they are copied to dist by the nest-cli "assets" entry
const header = readFileSync(join(__dirname, 'header.html'), 'utf8');
const footer = readFileSync(join(__dirname, 'footer.html'), 'utf8');

// the front of the subject is what a lock screen shows: restaurant and total first
export function buildSubject(restaurantName: string, total: string): string {
  const name = restaurantName.replace(/[\r\n]+/g, ' ').trim(); // a newline here would be header injection
  const short = name.length > 24 ? `${name.slice(0, 23)}…` : name;
  return `${short} · ${total} · order confirmed`;
}

export function renderOrderConfirmedHtml(d: OrderConfirmedData): string {
  const rows = d.lines
    .map((l) => `<tr><td style="padding:4px 0">${esc(l.name)}</td><td style="padding:4px 0;text-align:right">× ${l.quantity}</td></tr>`)
    .join('');
  const body = `
<h1 style="font-size:22px;margin:0 0 12px">Your order is confirmed</h1>
<p style="margin:0 0 4px"><strong>${esc(d.restaurantName)}</strong> · order #${d.orderId}</p>
<p style="margin:0 0 16px">Delivering to ${esc(d.area)}</p>
<table role="presentation" width="100%" style="border-collapse:collapse">${rows}</table>
<p style="font-size:18px;margin:16px 0"><strong>Total: ${esc(d.total)}</strong></p>
<p><a href="${esc(d.orderUrl)}" style="display:inline-block;padding:10px 18px;background:#1b4b8a;color:#ffffff;text-decoration:none;border-radius:4px">View your order</a></p>`;
  return header + body + footer;
}

export function renderOrderConfirmedText(d: OrderConfirmedData): string {
  return [
    'Your order is confirmed',
    '',
    `Restaurant: ${d.restaurantName}`,
    `Order number: #${d.orderId}`,
    `Delivering to: ${d.area}`,
    '',
    'Items:',
    ...d.lines.map((l) => `  ${l.quantity} x ${l.name}`),
    '',
    `Total: ${d.total}`,
    '',
    `View your order: ${d.orderUrl}`,
  ].join('\n');
}