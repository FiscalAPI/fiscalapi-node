import { ApiResponse } from '../common/api-response';
import { SignManifestRequest, SignManifestResponse } from '../models/manifest';

/**
 * Servicio de manifiestos
 */
export interface IManifestService {
  /**
   * POST /api/v4/manifests
   * Firma la carta manifiesto con la FIEL. Con `idempotencyKey` (de 1 a 64 caracteres ASCII visibles, sin espacios) se
   * envía el header `Idempotency-Key`: repetir la misma llave de idempotencia con el mismo cuerpo, dentro de 24 h,
   * devuelve la respuesta original (con el header `Idempotent-Replayed: true`) sin firmar otra vez, también si fue un
   * 404, un 409 o un 502; con otro cuerpo, 422; con la original aún en proceso, 409 con Retry-After. Para reenviar
   * después de un error, usa una llave nueva. Sin ella, el header no se envía.
   * @param {SignManifestRequest} request - Solicitud con certificado, llave y contraseña
   * @param {string} [idempotencyKey] - Llave de idempotencia (idempotency key), valor del header Idempotency-Key
   * @returns {Promise<ApiResponse<SignManifestResponse>>} Respuesta con el archivo firmado
   */
  sign(request: SignManifestRequest, idempotencyKey?: string): Promise<ApiResponse<SignManifestResponse>>;
}
