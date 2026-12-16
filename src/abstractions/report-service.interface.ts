import { ApiResponse } from '../common/api-response';
import { Report } from '../models/report';

/**
 * Interfaz del servicio de reportes
 */
export interface IReportService {
  /**
   * GET /api/v4/reports
   * Lista los reportes que puede usar una regla de reporte: primero los del sistema y después los del tenant
   *
   * @returns Lista de reportes
   */
  getList(): Promise<ApiResponse<Report[]>>;
}
