import { escapeHtml } from '../common/escape-html';
import { formatEtb } from '../common/format-etb';
import { buildSubject, renderOrderConfirmedHtml, renderOrderConfirmedText, OrderConfirmedData } from './templates/order-confirmed';

const data: OrderConfirmedData = {
  restaurantName: 'Kategna', orderId: 7, area: 'BOLE',
  lines: [{ name: 'Doro Wat', quantity: 2 }, { name: 'Shiro', quantity: 1 }],
  total: 'ETB 450.50', orderUrl: 'http://localhost:5173/orders/7',
};

it('carries every fact in both the HTML and the text version', () => {
  const html = renderOrderConfirmedHtml(data);
  const text = renderOrderConfirmedText(data);
  const facts = ['Kategna', '#7', 'BOLE', 'Doro Wat', 'Shiro', '2', '1', 'ETB 450.50', 'http://localhost:5173/orders/7'];
  for (const fact of facts) {
    expect(html).toContain(escapeHtml(fact));
    expect(text).toContain(fact);
  }
});

it('contains exactly one link', () => {
  expect(renderOrderConfirmedHtml(data).match(/<a /g)).toHaveLength(1);
});

it('escapes a hostile restaurant name', () => {
  const html = renderOrderConfirmedHtml({ ...data, restaurantName: '<script>alert(1)</script>' });
  expect(html).not.toContain('<script>');
  expect(html).toContain('&lt;script&gt;');
});

it('puts the restaurant and total in a short, single-line subject', () => {
  const subject = buildSubject('Kategna', 'ETB 450.50');
  expect(subject).toContain('Kategna');
  expect(subject).toContain('ETB 450.50');
  expect(subject.length).toBeLessThanOrEqual(70);
  expect(buildSubject('Evil\r\nBcc: x@y.z', 'ETB 1.00')).not.toMatch(/[\r\n]/);
});

it('formats santim as ETB', () => {
  expect([0, 5, 100, 123456].map(formatEtb)).toEqual(['ETB 0.00', 'ETB 0.05', 'ETB 1.00', 'ETB 1,234.56']);
});