import { ApiResponse } from '../common/api-response';
import { ReportRule } from '../models/report-rule';

/**
 * Interfaz del servicio de reglas de reporte
 */
export interface IReportRuleService {
  /**
   * GET /api/v4/reportrules
   * Lista todas las reglas de reporte del tenant, sin paginar
   *
   * @returns Lista de reglas de reporte
   */
  getList(): Promise<ApiResponse<ReportRule[]>>;

  /**
   * GET /api/v4/reportrules/{id}
   * Obtiene una regla de reporte por su id
   *
   * @param id - Id de la regla de reporte
   * @returns Regla de reporte
   */
  getById(id: string): Promise<ApiResponse<ReportRule>>;

  /**
   * POST /api/v4/reportrules
   * Crea una regla de reporte
   *
   * @param rule - Regla de reporte a crear
   * @returns Id de la regla creada
   */
  create(rule: ReportRule): Promise<ApiResponse<string>>;

  /**
   * PUT /api/v4/reportrules/{id}
   * Reemplaza el RFC, el logo, los colores y los cinco ids de reporte de una regla
   *
   * @param id - Id de la regla de reporte; viaja en la ruta y en el cuerpo
   * @param rule - Datos de la regla
   * @returns true si la regla se actualizó
   */
  update(id: string, rule: ReportRule): Promise<ApiResponse<boolean>>;

  /**
   * DELETE /api/v4/reportrules/{id}
   * Elimina una regla de reporte de forma definitiva
   *
   * @param id - Id de la regla de reporte
   * @returns true si la regla se eliminó
   */
  delete(id: string): Promise<ApiResponse<boolean>>;
}
