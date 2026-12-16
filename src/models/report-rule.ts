import { BaseDto } from '../common/base-dto';

/**
 * Regla de reporte: define el logo y los colores del PDF de los CFDI de un emisor (`tin`) o, sin `tin`, de todo el
 * tenant. Sirve para crear (`reportRules.create`) y para actualizar (`reportRules.update`); en la actualización, el
 * back exige todos los campos salvo `tin`.
 */
export interface ReportRule extends BaseDto {
  /** RFC del emisor cuyos PDF usan la regla. Sin él, la regla es la general del tenant */
  tin?: string;

  /** Logo del PDF en base64: PNG o JPEG, sin el prefijo data:, de máximo 1 MB */
  base64Logo?: string;

  /** Color de las bandas del PDF, en formato #RRGGBB */
  bandColor?: string;

  /** Color del texto sobre las bandas del PDF, en formato #RRGGBB */
  fontColor?: string;

  /** Id del reporte de los CFDI de ingreso (I), de los que lista `reports.getList()` */
  incomeReportId?: string;

  /** Id del reporte de los CFDI de egreso (E), de los que lista `reports.getList()` */
  creditNoteReportId?: string;

  /** Id del reporte de los CFDI de pago (P), de los que lista `reports.getList()` */
  paymentReportId?: string;

  /** Id del reporte de los CFDI de nómina (N), de los que lista `reports.getList()` */
  payrollReportId?: string;

  /** Id del reporte de los CFDI de traslado (T), de los que lista `reports.getList()` */
  transportationReportId?: string;

  /** ID del tenant al que pertenece la regla de reporte. Atributo de sólo lectura */
  tenantId?: string;
}
