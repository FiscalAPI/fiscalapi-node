import { ApiResponse } from '../common/api-response';
import { FileResponse } from '../common/file-response';
import { 
  Invoice, 
  CancelInvoiceRequest, 
  CancelInvoiceResponse, 
  CreatePdfRequest, 
  SendInvoiceRequest,
  InvoiceStatusRequest,
  InvoiceStatusResponse,
  InvoiceListFilters
} from '../models/invoice';
import { PagedList } from '../common/paged-list';
import { IFiscalapiService } from './fiscalapi-service.interface';

/**
 * Interfaz para el servicio de facturas
 */
export interface IInvoiceService extends IFiscalapiService<Invoice> {
  /**
   * GET /api/v4/invoices?PageNumber=…&PageSize=…
   * Recupera una página de facturas, sin filtros.
   * @param {number} pageNumber - Número de página (base 1)
   * @param {number} pageSize - Número de elementos por página
   * @returns {Promise<ApiResponse<PagedList<Invoice>>>} Página de facturas
   */
  getList(pageNumber: number, pageSize: number): Promise<ApiResponse<PagedList<Invoice>>>;

  /**
   * GET /api/v4/invoices
   * Lista las facturas del tenant con los filtros y el orden asignados (sin filtros: la lista de siempre, primera
   * página).
   * @param {InvoiceListFilters} [filters] - Filtros de la consulta
   * @returns {Promise<ApiResponse<PagedList<Invoice>>>} Página de facturas
   */
  getList(filters?: InvoiceListFilters): Promise<ApiResponse<PagedList<Invoice>>>;

  /**
   * POST /api/v4/invoices
   * Crea una factura. Con `idempotencyKey` (hasta 64 caracteres) se envía el header `Idempotency-Key`: repetir la llave de idempotencia
   * con la misma petición devuelve la factura original sin timbrar otra vez; con otra petición, 422. Sin ella, el
   * header no se envía.
   * Si un 500 dice que no se recibió a tiempo la confirmación del timbrado, repite la misma petición con la misma
   * llave cada minuto: responde 409 durante la verificación y después la factura, o la emite de nuevo si no se
   * timbró. No uses una llave nueva.
   * Un 422 también llega cuando el emisor va por id y la llave privada (.key) de su CSD guardado no tiene su
   * contraseña; hay que volver a cargar el certificado (.cer) y la llave privada (.key) con su contraseña y, si
   * enviaste una llave de idempotencia, reintentar con una nueva.
   * @param {Invoice} model - Datos de la factura
   * @param {string} [idempotencyKey] - Valor del header Idempotency-Key
   * @returns {Promise<ApiResponse<Invoice>>} Factura creada
   */
  create(model: Invoice, idempotencyKey?: string): Promise<ApiResponse<Invoice>>;

  /**
   * Cancela una factura
   * Al cancelar por referencias (con id), un 422 también llega cuando la llave privada (.key) del CSD guardado del
   * emisor no tiene su contraseña; hay que volver a cargar el certificado (.cer) y la llave privada (.key) con su
   * contraseña.
   * @param {CancelInvoiceRequest} request - Solicitud para cancelar factura
   * @returns {Promise<ApiResponse<CancelInvoiceResponse>>} Respuesta de la cancelación
   */
  cancel(request: CancelInvoiceRequest): Promise<ApiResponse<CancelInvoiceResponse>>;
  
  /**
   * Obtiene el PDF de una factura
   * @param {CreatePdfRequest} request - Solicitud para crear PDF
   * @returns {Promise<ApiResponse<FileResponse>>} Respuesta con el archivo PDF
   */
  getPdf(request: CreatePdfRequest): Promise<ApiResponse<FileResponse>>;
  
  /**
   * Obtiene el XML de una factura
   * @param {string} id - ID de la factura
   * @returns {Promise<ApiResponse<FileResponse>>} Respuesta con el archivo XML
   */
  getXml(id: string): Promise<ApiResponse<FileResponse>>;
  
  /**
   * Envía una factura por correo electrónico
   * @param {SendInvoiceRequest} request - Solicitud para enviar factura
   * @returns {Promise<ApiResponse<boolean>>} Resultado de la operación
   */
  send(request: SendInvoiceRequest): Promise<ApiResponse<boolean>>;
  
  /**
   * Obtiene el estado de una factura
   * @param {InvoiceStatusRequest} request - Solicitud para consultar estado
   * @returns {Promise<ApiResponse<InvoiceStatusResponse>>} Respuesta con el estado de la factura
   */
  getStatus(request: InvoiceStatusRequest): Promise<ApiResponse<InvoiceStatusResponse>>;
}