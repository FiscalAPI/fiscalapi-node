/**
 * Interoperabilidad con el back: una entrega firmada como la firma WebhookSigner de fapi-back (dos secretos durante una
 * rotación, el vigente primero) y con el sobre tal como lo serializa WebhookEnvelopeSerializer (camelCase, sin espacios,
 * createdAt al segundo con Z y las nulas presentes) verifica con Webhook.verify y se lee completa en WebhookEvent.
 */
import { Webhook, WebhookEventTypes } from '../src/index';
import type { WebhookEvent } from '../src/index';
import { generateSecret, signedHeaders } from './back-webhook-signer';

const EVENT_ID = '0f6b2c1e-7d3a-4e8b-9c51-2a4d6e8f0b13';
const PERSON_ID = '4b1c2d3e-0000-4000-8000-000000000002';
const INVOICE_ID = '9f8e7d6c-0000-4000-8000-0000000000a1';
const DOWNLOAD_REQUEST_ID = '3c2b1a09-0000-4000-8000-0000000000b7';
const WEBHOOK_ID = '6a5b4c3d-0000-4000-8000-0000000000c9';
const TIMESTAMP = 1791830873; // 2026-10-12T18:47:53Z, el createdAt de los sobres
const CREATED_AT_MS = Date.UTC(2026, 9, 12, 18, 47, 53);

// Los sobres de WebhookEnvelopeTests de fapi-back, con ids fijos.
const CANCELED_INVOICE_BODY =
  '{"id":"0f6b2c1e-7d3a-4e8b-9c51-2a4d6e8f0b13","type":"invoice.canceled","createdAt":"2026-10-12T18:47:53Z","personId":"4b1c2d3e-0000-4000-8000-000000000002","data":{"relatedObject":{"id":"9f8e7d6c-0000-4000-8000-0000000000a1","type":"invoice","url":"/api/v4/invoices/9f8e7d6c-0000-4000-8000-0000000000a1"},"status":"X","previousStatus":"C","reason":null,"creditType":null}}';

const REJECTED_CANCELLATION_BODY =
  '{"id":"0f6b2c1e-7d3a-4e8b-9c51-2a4d6e8f0b13","type":"invoice.cancellation_rejected","createdAt":"2026-10-12T18:47:53Z","personId":"4b1c2d3e-0000-4000-8000-000000000002","data":{"relatedObject":{"id":"9f8e7d6c-0000-4000-8000-0000000000a1","type":"invoice","url":"/api/v4/invoices/9f8e7d6c-0000-4000-8000-0000000000a1"},"status":"V","previousStatus":"C","reason":"rejectedByRecipient","creditType":null}}';

const COMPLETED_DOWNLOAD_REQUEST_BODY =
  '{"id":"0f6b2c1e-7d3a-4e8b-9c51-2a4d6e8f0b13","type":"download_request.completed","createdAt":"2026-10-12T18:47:53Z","personId":null,"data":{"relatedObject":{"id":"3c2b1a09-0000-4000-8000-0000000000b7","type":"download_request","url":"/api/v4/download-requests/3c2b1a09-0000-4000-8000-0000000000b7"},"status":null,"previousStatus":null,"reason":null,"creditType":null}}';

const CREDIT_BALANCE_OWNER_ID = 'rl-test-wh011-owner-a000000000000000';

// El sobre real de un evento de saldo del back.
const CREDIT_BALANCE_CRITICAL_BODY =
  '{"id":"52bc066d-78dd-4210-ad20-8043aeff257d","type":"credit_balance.critical","createdAt":"2026-12-02T12:42:38Z","personId":"rl-test-wh011-owner-a000000000000000","data":{"relatedObject":{"id":"rl-test-wh011-owner-a000000000000000","type":"person","url":"/api/v4/people/rl-test-wh011-owner-a000000000000000"},"status":"critical","previousStatus":"low","reason":null,"creditType":"stamp"}}';

// Los sobres del pago por uso: la orden en usage_order.* y el owner del tenant en billing_scheme.*.
const USAGE_ORDER_ID = '7e1d2c3b-0000-4000-8000-0000000000d4';

const PAID_USAGE_ORDER_BODY =
  '{"id":"0f6b2c1e-7d3a-4e8b-9c51-2a4d6e8f0b13","type":"usage_order.paid","createdAt":"2026-10-12T18:47:53Z","personId":"4b1c2d3e-0000-4000-8000-000000000002","data":{"relatedObject":{"id":"7e1d2c3b-0000-4000-8000-0000000000d4","type":"usage_order","url":"/api/v4/pay-as-you-go/orders/7e1d2c3b-0000-4000-8000-0000000000d4"},"status":"paid","previousStatus":"open","reason":"automaticCharge","creditType":null}}';

const PREPAID_BILLING_SCHEME_BODY =
  '{"id":"0f6b2c1e-7d3a-4e8b-9c51-2a4d6e8f0b13","type":"billing_scheme.prepaid","createdAt":"2026-10-12T18:47:53Z","personId":"4b1c2d3e-0000-4000-8000-000000000002","data":{"relatedObject":{"id":"4b1c2d3e-0000-4000-8000-000000000002","type":"person","url":"/api/v4/people/4b1c2d3e-0000-4000-8000-000000000002"},"status":"Prepaid","previousStatus":"PayAsYouGo","reason":"overdue","creditType":null}}';

// El sobre de "Enviar prueba" del back (POST /api/v4/webhooks/{id}/test): el recurso es el webhook mismo.
const WEBHOOK_TEST_BODY =
  '{"id":"0f6b2c1e-7d3a-4e8b-9c51-2a4d6e8f0b13","type":"webhook.test","createdAt":"2026-10-12T18:47:53Z","personId":null,"data":{"relatedObject":{"id":"6a5b4c3d-0000-4000-8000-0000000000c9","type":"webhook","url":"/api/v4/webhooks/6a5b4c3d-0000-4000-8000-0000000000c9"},"status":null,"previousStatus":null,"reason":null,"creditType":null}}';

function verifyDelivered(body: string, receiverSecrets: string[], ...signingSecrets: string[]): WebhookEvent {
  jest.spyOn(Date, 'now').mockReturnValue(TIMESTAMP * 1000);
  return Webhook.verify(signedHeaders(EVENT_ID, TIMESTAMP, body, ...signingSecrets), body, receiverSecrets);
}

const originalTimeZone = process.env.TZ;

afterEach(() => {
  jest.restoreAllMocks();
  if (originalTimeZone === undefined) {
    delete process.env.TZ;
  } else {
    process.env.TZ = originalTimeZone;
  }
});

test('una entrega del back firmada durante una rotación verifica con cualquiera de los dos secretos y se lee completa', () => {
  const current = generateSecret();
  const previous = generateSecret();

  for (const receiverSecret of [current, previous]) {
    const event = verifyDelivered(CANCELED_INVOICE_BODY, [receiverSecret], current, previous);

    expect(event.id).toBe(EVENT_ID);
    expect(event.type).toBe(WebhookEventTypes.InvoiceCanceled);
    expect(event.createdAt).toBeInstanceOf(Date);
    expect(event.createdAt.getTime()).toBe(CREATED_AT_MS);
    expect(event.personId).toBe(PERSON_ID);
    expect(event.data.relatedObject.id).toBe(INVOICE_ID);
    expect(event.data.relatedObject.type).toBe('invoice');
    expect(event.data.relatedObject.url).toBe(`/api/v4/invoices/${INVOICE_ID}`);
    expect(event.data.status).toBe('X');
    expect(event.data.previousStatus).toBe('C');
    expect(event.data.reason).toBeNull();
    expect(event.data.creditType).toBeNull();
  }
});

test('un evento de saldo del back lee nivel, persona, tipo de crédito y el recurso persona', () => {
  const secret = generateSecret();

  const event = verifyDelivered(CREDIT_BALANCE_CRITICAL_BODY, [secret], secret);

  expect(event.type).toBe(WebhookEventTypes.CreditBalanceCritical);
  expect(event.personId).toBe(CREDIT_BALANCE_OWNER_ID);
  expect(event.data.status).toBe('critical');
  expect(event.data.previousStatus).toBe('low');
  expect(event.data.creditType).toBe('stamp');
  expect(event.data.relatedObject).toEqual({
    id: CREDIT_BALANCE_OWNER_ID,
    type: 'person',
    url: `/api/v4/people/${CREDIT_BALANCE_OWNER_ID}`,
  });
});

test('un evento de orden de pago por uso del back lee la orden, sus estados y la vía del pago', () => {
  const secret = generateSecret();

  const event = verifyDelivered(PAID_USAGE_ORDER_BODY, [secret], secret);

  expect(event.type).toBe(WebhookEventTypes.UsageOrderPaid);
  expect(event.personId).toBe(PERSON_ID);
  expect(event.data.relatedObject).toEqual({
    id: USAGE_ORDER_ID,
    type: 'usage_order',
    url: `/api/v4/pay-as-you-go/orders/${USAGE_ORDER_ID}`,
  });
  expect(event.data.status).toBe('paid');
  expect(event.data.previousStatus).toBe('open');
  expect(event.data.reason).toBe('automaticCharge');
  expect(event.data.creditType).toBeNull();
});

test('un evento de esquema de cobro del back lee el owner, los esquemas y el motivo', () => {
  const secret = generateSecret();

  const event = verifyDelivered(PREPAID_BILLING_SCHEME_BODY, [secret], secret);

  expect(event.type).toBe(WebhookEventTypes.BillingSchemePrepaid);
  expect(event.personId).toBe(PERSON_ID);
  expect(event.data.relatedObject).toEqual({
    id: PERSON_ID,
    type: 'person',
    url: `/api/v4/people/${PERSON_ID}`,
  });
  expect(event.data.status).toBe('Prepaid');
  expect(event.data.previousStatus).toBe('PayAsYouGo');
  expect(event.data.reason).toBe('overdue');
});

test('una cancelación rechazada trae el motivo en data.reason', () => {
  const secret = generateSecret();

  const event = verifyDelivered(REJECTED_CANCELLATION_BODY, [secret], secret);

  expect(event.type).toBe(WebhookEventTypes.InvoiceCancellationRejected);
  expect(event.data.status).toBe('V');
  expect(event.data.previousStatus).toBe('C');
  expect(event.data.reason).toBe('rejectedByRecipient');
});

test('una entrega del back sin persona ni estados los lee como null', () => {
  const secret = generateSecret();

  const event = verifyDelivered(COMPLETED_DOWNLOAD_REQUEST_BODY, [secret], secret);

  expect(event.type).toBe(WebhookEventTypes.DownloadRequestCompleted);
  expect(event.personId).toBeNull();
  expect(event.data.relatedObject.id).toBe(DOWNLOAD_REQUEST_ID);
  expect(event.data.relatedObject.type).toBe('download_request');
  expect(event.data.relatedObject.url).toBe(`/api/v4/download-requests/${DOWNLOAD_REQUEST_ID}`);
  expect(event.data.status).toBeNull();
  expect(event.data.previousStatus).toBeNull();
});

test('un tipo y campos desconocidos se leen sin error', () => {
  const body =
    '{"id":"evt_1","type":"invoice.future_state","createdAt":"2026-10-12T18:47:53Z","personId":null,"extra":1,"data":{"relatedObject":{"id":"r1","type":"future_resource","url":"/api/v4/future/r1","extra":true},"status":"Z","previousStatus":null}}';
  const secret = generateSecret();

  const event = verifyDelivered(body, [secret], secret);

  expect(event.type).toBe('invoice.future_state');
  expect(event.data.relatedObject.type).toBe('future_resource');
  expect(event.data.status).toBe('Z');
});

test('una entrega de prueba del back apunta al webhook, sin persona ni estados', () => {
  const secret = generateSecret();

  const event = verifyDelivered(WEBHOOK_TEST_BODY, [secret], secret);

  expect(event.type).toBe(WebhookEventTypes.WebhookTest);
  expect(event.personId).toBeNull();
  expect(event.data.relatedObject).toEqual({
    id: WEBHOOK_ID,
    type: 'webhook',
    url: `/api/v4/webhooks/${WEBHOOK_ID}`,
  });
  expect(event.data.status).toBeNull();
  expect(event.data.previousStatus).toBeNull();
});

test('las constantes de tipo son los tipos del back', () => {
  expect(WebhookEventTypes).toEqual({
    InvoiceCancellationRequested: 'invoice.cancellation_requested',
    InvoiceCanceled: 'invoice.canceled',
    InvoiceCancellationRejected: 'invoice.cancellation_rejected',
    InvoiceRecovered: 'invoice.recovered',
    DownloadRequestCompleted: 'download_request.completed',
    DownloadRequestAbandoned: 'download_request.abandoned',
    DownloadRuleSuspended: 'download_rule.suspended',
    WebhookTest: 'webhook.test',
    CreditBalanceLow: 'credit_balance.low',
    CreditBalanceCritical: 'credit_balance.critical',
    CreditBalanceDepleted: 'credit_balance.depleted',
    UsageOrderOpen: 'usage_order.open',
    UsageOrderPaid: 'usage_order.paid',
    UsageOrderWaived: 'usage_order.waived',
    UsageOrderUncollectible: 'usage_order.uncollectible',
    BillingSchemePayAsYouGo: 'billing_scheme.pay_as_you_go',
    BillingSchemePrepaid: 'billing_scheme.prepaid',
  });
});

describe('createdAt se lee en UTC, aislado de la zona horaria del proceso del integrador', () => {
  test.each([
    ['con Z', '2026-10-12T18:47:53Z'],
    ['sin zona', '2026-10-12T18:47:53'],
    ['con fracción', '2026-10-12T18:47:53.000Z'],
    ['con desplazamiento', '2026-10-12T12:47:53-06:00'],
  ])('%s', (_, createdAt) => {
    process.env.TZ = 'America/Mexico_City';
    const body = `{"id":"evt_1","type":"invoice.canceled","createdAt":"${createdAt}","personId":null,"data":{"relatedObject":{"id":"r1","type":"invoice","url":"/api/v4/invoices/r1"},"status":"X","previousStatus":"C"}}`;
    const secret = generateSecret();

    const event = verifyDelivered(body, [secret], secret);

    expect(event.createdAt.getTime()).toBe(CREATED_AT_MS);
  });

  test.each([
    'ayer',
    '2026-13-45T99:99:99Z',
    '1791830873',
    '2026-02-30T00:00:00Z',
    '2026-10-12T24:00:00Z',
    '2026-10-12T18:47:60Z',
    '2026-10-12T18:47:53+24:00',
  ])('un createdAt que no es una fecha ISO 8601 posible se rechaza nombrando el campo: "%s"', (createdAt) => {
    const body = `{"id":"evt_1","type":"invoice.canceled","createdAt":"${createdAt}","personId":null,"data":null}`;
    const secret = generateSecret();

    expect(() => verifyDelivered(body, [secret], secret)).toThrow(/no es un evento.*createdAt/);
  });
});

describe('validación mínima del sobre, después de la firma', () => {
  test.each([
    ['id', 'texto', '{"id":5,"type":"invoice.canceled"}'],
    ['type', 'texto', '{"id":"evt_1","type":{"x":1}}'],
    ['createdAt', 'texto', '{"id":"evt_1","createdAt":1791830873}'],
    ['data', 'un objeto', '{"id":"evt_1","data":"texto"}'],
    ['data', 'un objeto', '{"id":"evt_1","data":[]}'],
    ['relatedObject', 'un objeto', '{"id":"evt_1","data":{"relatedObject":"r1"}}'],
  ])('un %s que no es %s se rechaza nombrando el campo', (field, kind, body) => {
    const secret = generateSecret();

    expect(() => verifyDelivered(body, [secret], secret)).toThrow(`no es un evento de webhook: el campo ${field} no es ${kind}.`);
  });

  test('los campos ausentes o nulos se aceptan', () => {
    const body = '{"id":null,"type":null,"createdAt":null,"data":{"relatedObject":null,"status":null}}';
    const secret = generateSecret();

    expect(verifyDelivered(body, [secret], secret).data.relatedObject).toBeNull();
  });
});
