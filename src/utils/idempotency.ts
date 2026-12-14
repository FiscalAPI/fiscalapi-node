import { AxiosRequestConfig } from 'axios';

/** Header de la llave de idempotencia: el mismo en facturas, timbres, tickets y la firma de la carta manifiesto. */
const IDEMPOTENCY_KEY_HEADER = 'Idempotency-Key';

/**
 * Configuración de la petición con el header `Idempotency-Key` solo si se pasa una llave; sin llave devuelve
 * `undefined` y la petición es la de siempre. El SDK no genera la llave ni reintenta.
 * @param {string} [idempotencyKey] - Valor del header Idempotency-Key
 * @returns {AxiosRequestConfig | undefined} Configuración con el header, o undefined sin llave
 */
export function idempotencyKeyConfig(idempotencyKey?: string): AxiosRequestConfig | undefined {
  return idempotencyKey === undefined ? undefined : { headers: { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey } };
}
