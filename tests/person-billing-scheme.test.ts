/**
 * Esquema de cobro y plazo de pago de la persona: campos de solo lectura de la respuesta de `people/{id}`. El API los
 * asigna, así que el SDK solo los deserializa.
 */
import { FakeApi } from './fake-api';
import { PersonService } from '../src/services/person-service';

const API_VERSION = 'v4';
const BASE_URL = 'https://sdk-tests.fiscalapi.invalid';
const PERSON_ID = '4b1c2d3e-0000-4000-8000-000000000002';

const personResponse = (person: Record<string, unknown>): string =>
  JSON.stringify({
    data: { id: PERSON_ID, legalName: 'Persona de Prueba', ...person },
    succeeded: true,
    message: '',
    details: '',
    httpStatusCode: 200,
  });

const CATALOG_TIMESTAMPS = { createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' };

let api: FakeApi;
let persons: PersonService;

beforeEach(() => {
  api = new FakeApi();
  persons = new PersonService(api.httpClient, API_VERSION);
});

test('la respuesta de people/{id} trae el esquema de cobro y el plazo de pago', async () => {
  api.respondWith(
    personResponse({
      billingSchemeId: 'PayAsYouGo',
      billingScheme: { id: 'PayAsYouGo', description: 'Pago por uso', ...CATALOG_TIMESTAMPS },
      paymentTermId: '30',
      paymentTerm: { id: '30', description: '30 días', ...CATALOG_TIMESTAMPS },
    })
  );

  const response = await persons.getById(PERSON_ID);

  expect(api.requests[0].url).toBe(`${BASE_URL}/api/v4/people/${PERSON_ID}`);
  expect(response.data.billingSchemeId).toBe('PayAsYouGo');
  expect(response.data.billingScheme?.id).toBe('PayAsYouGo');
  expect(response.data.billingScheme?.description).toBe('Pago por uso');
  expect(response.data.paymentTermId).toBe('30');
  expect(response.data.paymentTerm?.id).toBe('30');
  expect(response.data.paymentTerm?.description).toBe('30 días');
});

test('sin plazo de pago, paymentTermId y paymentTerm quedan en null', async () => {
  api.respondWith(
    personResponse({
      billingSchemeId: 'Prepaid',
      billingScheme: { id: 'Prepaid', description: 'Prepago', ...CATALOG_TIMESTAMPS },
      paymentTermId: null,
      paymentTerm: null,
    })
  );

  const response = await persons.getById(PERSON_ID);

  expect(response.data.billingSchemeId).toBe('Prepaid');
  expect(response.data.paymentTermId).toBeNull();
  expect(response.data.paymentTerm).toBeNull();
});

test('sin paymentTermId ni paymentTerm en el JSON, ambos quedan undefined', async () => {
  api.respondWith(personResponse({ billingSchemeId: 'Prepaid' }));

  const response = await persons.getById(PERSON_ID);

  expect(response.data.paymentTermId).toBeUndefined();
  expect(response.data.paymentTerm).toBeUndefined();
});
