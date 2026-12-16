import { ApiResponse } from '../common/api-response';
import { IFiscalapiHttpClient } from '../http/fiscalapi-http-client.interface';
import { IReportService } from '../abstractions/report-service.interface';
import { Report } from '../models/report';

/**
 * Implementación del servicio de reportes
 */
export class ReportService implements IReportService {
  /** Cliente HTTP */
  private readonly httpClient: IFiscalapiHttpClient;

  /** Ruta del recurso */
  private readonly endpoint: string;

  /**
   * Crea una nueva instancia del servicio de reportes
   * @param {IFiscalapiHttpClient} httpClient - Cliente HTTP
   * @param {string} apiVersion - Versión de la API
   */
  constructor(httpClient: IFiscalapiHttpClient, apiVersion: string = 'v4') {
    if (!httpClient) throw new Error('httpClient no puede ser nulo o indefinido');
    if (!apiVersion) throw new Error('apiVersion no puede ser nulo o indefinido');

    this.httpClient = httpClient;
    this.endpoint = `api/${apiVersion}/reports`;
  }

  /**
   * @inheritdoc
   */
  async getList(): Promise<ApiResponse<Report[]>> {
    return this.httpClient.getAsync<Report[]>(this.endpoint);
  }
}
