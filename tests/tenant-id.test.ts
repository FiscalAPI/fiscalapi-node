/**
 * `tenantId` (sólo lectura) en factura, producto, impuesto de producto, regla y solicitud de descarga, y en las personas
 * de una transacción de timbres (`fromPerson`/`toPerson`): el tenant al que pertenece la fila. Las fixtures son las respuestas reales del API (envoltura incluida), capturadas del back.
 * El SDK no transforma las respuestas: la prueba fija que los tipos exponen el campo y que llega tal cual.
 */
import { FakeApi, readFixture } from './fake-api';
import { InvoiceService } from '../src/services/invoice-service';
import { ProductService } from '../src/services/product-service';
import { DownloadRuleService } from '../src/services/download-rule-service';
import { DownloadRequestService } from '../src/services/download-request-service';
import { StampService } from '../src/services/stamp-service';
import { Invoice } from '../src/models/invoice';
import { Product, ProductTax } from '../src/models/product';
import { DownloadRequest, DownloadRule } from '../src/models/download';
import { UserLookupDto } from '../src/models/stamp';

const TENANT_ID = 'rl-test-be017-tenant0000000000000000';
const ROOT_TENANT_ID = '1';
const API_VERSION = 'v4';

let api: FakeApi;

beforeEach(() => {
  api = new FakeApi();
});

describe('tenantId de la fila', () => {
  test('la factura trae su tenantId', async () => {
    api.respondWith(readFixture('invoice-tenant-id.json'));

    const response = await new InvoiceService(api.httpClient, API_VERSION).getById('rl-test-be22-invoice0000000000000000');

    const invoice: Invoice = response.data;
    expect(invoice.tenantId).toBe(TENANT_ID);
  });

  test('el producto y cada impuesto del producto traen su tenantId', async () => {
    api.respondWith(readFixture('product-tenant-id.json'));

    const response = await new ProductService(api.httpClient, API_VERSION).getById('rl-test-be22-product0000000000000000');

    const product: Product = response.data;
    const taxes: ProductTax[] = product.productTaxes ?? [];
    expect(product.tenantId).toBe(TENANT_ID);
    expect(taxes.map((tax) => tax.tenantId)).toEqual([TENANT_ID]);
  });

  test('la regla de descarga trae su tenantId', async () => {
    api.respondWith(readFixture('download-rule-tenant-id.json'));

    const response = await new DownloadRuleService(api.httpClient, API_VERSION).getById('rl-test-be22-downloadrule00000000000');

    const rule: DownloadRule = response.data;
    expect(rule.tenantId).toBe(TENANT_ID);
  });

  test('la solicitud de descarga trae su tenantId', async () => {
    api.respondWith(readFixture('download-request-tenant-id.json'));

    const response = await new DownloadRequestService(api.httpClient, API_VERSION).getById('rl-test-be22-downloadrequest00000000');

    const request: DownloadRequest = response.data;
    expect(request.tenantId).toBe(TENANT_ID);
  });

  test('las personas de una transacción de timbres traen su tenantId', async () => {
    api.respondWith(readFixture('stamp-transaction-tenant-id.json'));

    const response = await new StampService(api.httpClient, API_VERSION).getById('rl-test-be22-stamptransaction0000000');

    const fromPerson: UserLookupDto | undefined = response.data.fromPerson;
    const toPerson: UserLookupDto | undefined = response.data.toPerson;
    expect(fromPerson?.tenantId).toBe(ROOT_TENANT_ID);
    expect(toPerson?.tenantId).toBe(TENANT_ID);
  });
});
