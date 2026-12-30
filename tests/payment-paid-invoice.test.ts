/**
 * La serie y el folio de la factura pagada son opcionales, como en la API y en el complemento de pago del SAT. Los pagos
 * solo viajan en `complement.payment`: la API no lee `payments` en la raíz de la factura.
 */
import { Invoice, PaymentPaidInvoice, PaymentPaidInvoiceTax } from '../src/index';

const PAID: PaymentPaidInvoice = {
  uuid: '5a3f1f0e-6f0b-4b5e-9d7a-3f2f6f1c9b10',
  currencyCode: 'MXN',
  partialityNumber: 1,
  subTotal: '100.00',
  previousBalance: '116.00',
  paymentAmount: '116.00',
  remainingBalance: '0.00',
  taxObjectCode: '02',
};

type HasRootPayments = 'payments' extends keyof Invoice ? true : false;

describe('Factura pagada del complemento de pago', () => {
  test('sin serie ni folio compila y no los envía', () => {
    const sent = JSON.parse(JSON.stringify(PAID));

    expect('series' in sent || 'number' in sent).toBe(false);
  });

  test('con serie y folio los envía tal cual', () => {
    const paid: PaymentPaidInvoice = { ...PAID, series: 'F', number: '1501' };

    expect(JSON.parse(JSON.stringify(paid))).toMatchObject({ series: 'F', number: '1501' });
  });

  test('un impuesto exento no lleva tasa', () => {
    const exempt: PaymentPaidInvoiceTax = { taxCode: '002', taxTypeCode: 'Exento', taxFlagCode: 'T' };

    expect('taxRate' in JSON.parse(JSON.stringify(exempt))).toBe(false);
  });

  test('la base del impuesto se envía tal cual', () => {
    const tax: PaymentPaidInvoiceTax = {
      base: '794.1638',
      taxCode: '002',
      taxTypeCode: 'Tasa',
      taxRate: '0.160000',
      taxFlagCode: 'T',
    };

    expect(JSON.parse(JSON.stringify(tax)).base).toBe('794.1638');
  });

  test('la factura no tiene payments en la raíz', () => {
    const hasRootPayments: HasRootPayments = false;

    expect(hasRootPayments).toBe(false);
  });
});
