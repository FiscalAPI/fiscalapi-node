/**
 * Reglas de reporte y reportes: las rutas, los métodos y las formas de respuesta del API (`data` es el id en el alta,
 * un bool en la edición y el borrado, y la lista no está paginada), la validación de id y regla antes de llamar al API,
 * y su exposición en el cliente.
 */
import { FakeApi } from './fake-api';
import { FiscalapiClient } from '../src/index';
import { ReportRuleService } from '../src/services/report-rule-service';
import { ReportService } from '../src/services/report-service';
import { ReportRule } from '../src/models/report-rule';

const API_VERSION = 'v4';
const BASE_URL = 'https://sdk-tests.fiscalapi.invalid';
const RULE_ID = '38b64b6d-1066-4db6-a08e-1e268cbf49c1';
const TENANT_ID = '3f1c2a7e-5b4d-4e6f-9a8b-0c1d2e3f4a5b';

const RULE: ReportRule = {
  tin: 'EKU9003173C9',
  base64Logo: 'iVBORw0KGgo=',
  bandColor: '#E01B84',
  fontColor: '#FFFFFF',
  incomeReportId: 'SYS-REPORT-0001',
  creditNoteReportId: 'SYS-REPORT-0002',
  paymentReportId: 'SYS-REPORT-0003',
  payrollReportId: 'SYS-REPORT-0004',
  transportationReportId: 'SYS-REPORT-0005',
};

const RULE_RESPONSE = {
  tin: 'EKU9003173C9',
  bandColor: '#E01B84',
  fontColor: '#FFFFFF',
  incomeReportId: 'SYS-REPORT-0001',
  creditNoteReportId: 'SYS-REPORT-0002',
  paymentReportId: 'SYS-REPORT-0003',
  payrollReportId: 'SYS-REPORT-0004',
  transportationReportId: 'SYS-REPORT-0005',
  tenantId: TENANT_ID,
  id: RULE_ID,
  createdAt: '2026-12-15T23:51:38.219',
  updatedAt: '2026-12-15T23:51:38.219',
};

let api: FakeApi;

beforeEach(() => {
  api = new FakeApi();
});

function envelope(data: unknown): string {
  return JSON.stringify({ data, succeeded: true, message: '', details: '', httpStatusCode: 200 });
}

describe('reglas de reporte', () => {
  test('getList hace GET a la colección sin paginar y devuelve el arreglo', async () => {
    api.respondWith(envelope([RULE_RESPONSE]));

    const response = await new ReportRuleService(api.httpClient, API_VERSION).getList();

    expect(api.requests[0].method).toBe('GET');
    expect(api.requests[0].url).toBe(`${BASE_URL}/api/v4/reportrules`);
    expect(response.data[0].id).toBe(RULE_ID);
    expect(response.data[0].tenantId).toBe(TENANT_ID);
  });

  test('getById hace GET a la ruta de la regla sin query string', async () => {
    api.respondWith(envelope(RULE_RESPONSE));

    const response = await new ReportRuleService(api.httpClient, API_VERSION).getById(RULE_ID);

    expect(api.requests[0].method).toBe('GET');
    expect(api.requests[0].url).toBe(`${BASE_URL}/api/v4/reportrules/${RULE_ID}`);
    expect(response.data.bandColor).toBe('#E01B84');
  });

  test('create hace POST con la regla y devuelve el id de data', async () => {
    api.respondWith(envelope(RULE_ID));

    const response = await new ReportRuleService(api.httpClient, API_VERSION).create(RULE);

    expect(api.requests[0].method).toBe('POST');
    expect(api.requests[0].url).toBe(`${BASE_URL}/api/v4/reportrules`);
    expect(api.requests[0].body).toMatchObject({ tin: 'EKU9003173C9', bandColor: '#E01B84' });
    expect(response.data).toBe(RULE_ID);
  });

  test('update hace PUT a la ruta y pone el mismo id en el cuerpo', async () => {
    api.respondWith(envelope(true));

    const response = await new ReportRuleService(api.httpClient, API_VERSION).update(RULE_ID, RULE);

    expect(api.requests[0].method).toBe('PUT');
    expect(api.requests[0].url).toBe(`${BASE_URL}/api/v4/reportrules/${RULE_ID}`);
    expect(api.requests[0].body).toMatchObject({ id: RULE_ID, tin: 'EKU9003173C9' });
    expect(response.data).toBe(true);
  });

  test('delete hace DELETE a la ruta y devuelve el bool de data', async () => {
    api.respondWith(envelope(true));

    const response = await new ReportRuleService(api.httpClient, API_VERSION).delete(RULE_ID);

    expect(api.requests[0].method).toBe('DELETE');
    expect(api.requests[0].url).toBe(`${BASE_URL}/api/v4/reportrules/${RULE_ID}`);
    expect(response.data).toBe(true);
  });
});

describe('reportes', () => {
  test('getList hace GET a reports y devuelve los reportes del sistema y del tenant', async () => {
    api.respondWith(
      envelope([
        { description: 'Reporte para facturas de ingreso.', category: 'System', id: 'SYS-REPORT-0001' },
        { description: 'Reporte personalizado.', category: 'Custom', id: 'CUSTOM-0001' },
      ]),
    );

    const response = await new ReportService(api.httpClient, API_VERSION).getList();

    expect(api.requests[0].method).toBe('GET');
    expect(api.requests[0].url).toBe(`${BASE_URL}/api/v4/reports`);
    expect(response.data.map((report) => report.category)).toEqual(['System', 'Custom']);
  });
});

describe('id y regla obligatorios', () => {
  test.each(['', ' '])('getById, update y delete rechazan el id %p sin llamar al API', async (id) => {
    const rules = new ReportRuleService(api.httpClient, API_VERSION);

    await expect(rules.getById(id)).rejects.toThrow('id cannot be null or empty');
    await expect(rules.update(id, RULE)).rejects.toThrow('id cannot be null or empty');
    await expect(rules.delete(id)).rejects.toThrow('id cannot be null or empty');
    expect(api.requests).toHaveLength(0);
  });

  test('create y update rechazan una regla nula sin llamar al API', async () => {
    const rules = new ReportRuleService(api.httpClient, API_VERSION);
    const nullRule = null as unknown as ReportRule;

    await expect(rules.create(nullRule)).rejects.toThrow('rule cannot be null');
    await expect(rules.update(RULE_ID, nullRule)).rejects.toThrow('rule cannot be null');
    expect(api.requests).toHaveLength(0);
  });
});

describe('cliente', () => {
  test('el cliente expone reportRules y reports', () => {
    const client = FiscalapiClient.create({ apiUrl: BASE_URL, apiKey: 'sk_test_sdk', tenant: 'tenant-sdk' });

    expect(client.reportRules).toBeInstanceOf(ReportRuleService);
    expect(client.reports).toBeInstanceOf(ReportService);
  });
});
