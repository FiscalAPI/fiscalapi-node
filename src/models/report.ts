import { BaseDto } from '../common/base-dto';

/**
 * Reporte que puede usar una regla de reporte en sus campos `*ReportId`.
 */
export interface Report extends BaseDto {
  /** Descripción del reporte */
  description?: string;

  /** `System`: reporte del sistema, disponible en todos los tenants. `Custom`: reporte personalizado del tenant */
  category?: string;
}
