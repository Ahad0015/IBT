#!/usr/bin/env bash
# Day 65 smoke-test matrix. Set BASE_URL and API_KEY for a running app.
set -euo pipefail
: "${BASE_URL:=http://localhost:3000}"
: "${API_KEY:=}"
headers=(-H 'content-type: application/json')
if [[ -n "$API_KEY" ]]; then headers+=(-H "x-api-key: $API_KEY"); fi

echo '1. Place an order; expect HTTP 201 even with the failing MAILER adapter.'
curl -sS -o /tmp/day65-order.json -w 'HTTP %{http_code}\n' \
  -X POST "${BASE_URL}/api/v1/orders" "${headers[@]}" \
  --data "${ORDER_JSON:?Set ORDER_JSON to a valid order payload}"

echo '2. Confirm the HTML capture exists and is readable under ./tmp/mail.'
find ./tmp/mail -maxdepth 1 -type f -name '*.html' -print -quit | grep .

echo '3. Confirm a matching plain-text capture exists.'
find ./tmp/mail -maxdepth 1 -type f -name '*.txt' -print -quit | grep .

echo '4. Confirm the application log masks the recipient address.'
echo 'Inspect the app log: recipient must appear masked (for example a***@example.com).'

echo '5. Call NotificationsService.orderPlaced twice for one order in a unit/integration test; expect one send.'
echo '6. Confirm tmp/ is ignored by Git.'
git check-ignore -q tmp/mail/day65-check.html
echo 'Day 65 smoke-test matrix completed (criteria 4 and 5 require log/test assertions).'
