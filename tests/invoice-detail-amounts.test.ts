/**
 * Importes de solo lectura de la factura en `invoices.getById(id, true)` (GET /api/v4/invoices/{id}?details=true): el
 * importe de cada concepto, la base y el importe de cada traslado o retención, los totales de impuestos trasladados y
 * retenidos (con su desglose federal y local) y los impuestos locales timbrados. La fixture es la respuesta real del
 * back (envoltura incluida), la misma en los SDK de .NET, Python, PHP y Java. El SDK no transforma las respuestas:
 * Node pierde los ceros finales de los decimales, así que se comparan como número.
 */
import { FakeApi, readFixture } from './fake-api';
import { InvoiceService } from '../src/services/invoice-service';
import { Invoice, InvoiceItem, ItemTax, LocalTax } from '../src/index';

const API_VERSION = 'v4';
const BASE_URL = 'https://sdk-tests.fiscalapi.invalid';
const INVOICE_ID = '6f24aa46-32cc-4a1b-ad07-3e49be8609f8';

let invoice: Invoice;
let api: FakeApi;

beforeEach(async () => {
  api = new FakeApi();
  api.respondWith(readFixture('invoice-detail-amounts.json'));

  const response = await new InvoiceService(api.httpClient, API_VERSION).getById(INVOICE_ID, true);

  expect(response.succeeded).toBe(true);
  invoice = response.data;
});

describe('invoices.getById con detalles: importes de la factura', () => {
  test('pide la factura con details=true', () => {
    expect(api.requests).toHaveLength(1);
    expect(api.requests[0].method).toBe('GET');
    expect(api.requests[0].url).toBe(`${BASE_URL}/api/v4/invoices/${INVOICE_ID}?details=true`);
  });

  test('cada concepto trae su importe', () => {
    const items: InvoiceItem[] = invoice.items ?? [];

    expect(items.map((item) => item.amount)).toEqual([34083.625, 2006.8, 7504.5]);
  });

  test('cada traslado o retención trae su base e importe', () => {
    const taxes: ItemTax[] = (invoice.items ?? []).flatMap((item) => item.itemTaxes ?? []);

    expect(taxes.map((tax) => [tax.taxFlagCode, tax.base, tax.amount])).toEqual([
      ['T', 33827.775, 5412.444],
      ['T', 1750.95, 280.152],
      ['T', 7504.5, 1200.72],
      ['R', 7504.5, 800.474997],
    ]);
  });

  test('trae los totales de impuestos trasladados y retenidos, con su desglose federal y local', () => {
    expect(invoice.totalTransferredTaxes).toBe(6893.32);
    expect(invoice.totalWithheldTaxes).toBe(822.47);
    expect(invoice.totalFederalTransferredTaxes).toBe(6893.32);
    expect(invoice.totalFederalWithheldTaxes).toBe(800.47);
    expect(invoice.totalLocalTransferredTaxes).toBe(0);
    expect(invoice.totalLocalWithheldTaxes).toBe(22);
  });

  test('trae los impuestos locales timbrados, con la tasa en porcentaje', () => {
    const localTaxes: LocalTax[] = invoice.localTaxes ?? [];

    expect(localTaxes).toEqual([
      { taxName: 'CEDULAR', taxRate: 3, taxAmount: 6, taxFlagCode: 'R' },
      { taxName: 'ISH', taxRate: 8, taxAmount: 16, taxFlagCode: 'R' },
    ]);
  });
});
