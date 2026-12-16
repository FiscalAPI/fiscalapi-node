import { ApiResponse } from '../common/api-response';
import { IFiscalapiHttpClient } from '../http/fiscalapi-http-client.interface';
import { IReportRuleService } from '../abstractions/report-rule-service.interface';
import { ReportRule } from '../models/report-rule';

/**
 * Implementación del servicio de reglas de reporte
 */
export class ReportRuleService implements IReportRuleService {
  /** Cliente HTTP */
  private readonly httpClient: IFiscalapiHttpClient;

  /** Ruta del recurso */
  private readonly endpoint: string;

  /**
   * Crea una nueva instancia del servicio de reglas de reporte
   * @param {IFiscalapiHttpClient} httpClient - Cliente HTTP
   * @param {string} apiVersion - Versión de la API
   */
  constructor(httpClient: IFiscalapiHttpClient, apiVersion: string = 'v4') {
    if (!httpClient) throw new Error('httpClient no puede ser nulo o indefinido');
    if (!apiVersion) throw new Error('apiVersion no puede ser nulo o indefinido');

    this.httpClient = httpClient;
    this.endpoint = `api/${apiVersion}/reportrules`;
  }

  /**
   * @inheritdoc
   */
  async getList(): Promise<ApiResponse<ReportRule[]>> {
    return this.httpClient.getAsync<ReportRule[]>(this.endpoint);
  }

  /**
   * @inheritdoc
   */
  async getById(id: string): Promise<ApiResponse<ReportRule>> {
    ensureId(id);

    return this.httpClient.getAsync<ReportRule>(this.itemEndpoint(id));
  }

  /**
   * @inheritdoc
   */
  async create(rule: ReportRule): Promise<ApiResponse<string>> {
    ensureRule(rule);

    return this.httpClient.postAsync<string, ReportRule>(this.endpoint, rule);
  }

  /**
   * @inheritdoc
   */
  async update(id: string, rule: ReportRule): Promise<ApiResponse<boolean>> {
    ensureId(id);
    ensureRule(rule);

    // El back exige que el id del cuerpo coincida con el de la ruta
    return this.httpClient.putAsync<boolean, ReportRule>(this.itemEndpoint(id), { ...rule, id });
  }

  /**
   * @inheritdoc
   */
  async delete(id: string): Promise<ApiResponse<boolean>> {
    ensureId(id);

    return this.httpClient.deleteAsync(this.itemEndpoint(id));
  }

  /**
   * Endpoint de una regla por su id
   * @param {string} id - Id de la regla
   * @returns {string} Ruta de la regla
   * @private
   */
  private itemEndpoint(id: string): string {
    return `${this.endpoint}/${encodeURIComponent(id)}`;
  }
}

/**
 * Sin id, la ruta sería la de la colección (GET, PUT o DELETE): se rechaza antes de llamar al API.
 * @param {string} id - Id de la regla
 */
function ensureId(id: string): void {
  if (!id || id.trim() === '') {
    throw new Error('id cannot be null or empty');
  }
}

/**
 * Sin regla no hay cuerpo que enviar: se rechaza antes de llamar al API.
 * @param {ReportRule} rule - Regla de reporte
 */
function ensureRule(rule: ReportRule): void {
  if (!rule) {
    throw new Error('rule cannot be null');
  }
}
