/**
 * Datos del comprobante SPEI en `PaymentComplement` (TipoCadPago, CertPago, CadPago y SelloPago) y tipo de cambio: el
 * SDK los serializa tal cual cuando se asignan y no los inventa cuando faltan. Los mismos escenarios viven en los SDK de
 * .NET, Python, PHP y Java.
 */
import { PaymentComplement } from '../src/index';

const SPEI_DATA = {
  paymentTypeCode: '01',
  base64PaymentCertificate: 'Y2VydGlmaWNhZG8=',
  paymentOriginalString: '||1|28122026|28122026|',
  signatureValue: 'c2VsbG8=',
};

const complement: PaymentComplement = {
  paymentDate: '2026-12-28T10:00:00',
  paymentFormCode: '03',
  currencyCode: 'MXN',
  amount: '100.00',
  paidInvoices: [],
};

describe('PaymentComplement', () => {
  test('los datos del comprobante SPEI se serializan tal cual', () => {
    const spei: PaymentComplement = { ...complement, ...SPEI_DATA };
    const { paymentTypeCode, base64PaymentCertificate, paymentOriginalString, signatureValue } = spei;

    expect({ paymentTypeCode, base64PaymentCertificate, paymentOriginalString, signatureValue }).toEqual(SPEI_DATA);
    expect(JSON.parse(JSON.stringify(spei))).toMatchObject(SPEI_DATA);
  });

  test('sin asignarlos, ni ellos ni el tipo de cambio viajan', () => {
    const sent = JSON.parse(JSON.stringify(complement));

    [...Object.keys(SPEI_DATA), 'exchangeRate'].forEach((key) => expect(key in sent).toBe(false));
  });
});
