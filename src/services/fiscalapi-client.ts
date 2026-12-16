import { IFiscalapiClient } from '../abstractions/fiscalapi-client.interface';
import { IInvoiceService } from '../abstractions/invoice-service.interface';
import { IManifestService } from '../abstractions/manifest-service.interface';
import { IProductService } from '../abstractions/product-service.interface';
import { IPersonService } from '../abstractions/person-service.interface';
import { IApiKeyService } from '../abstractions/api-key-service.interface';
import { ICatalogService } from '../abstractions/catalog-service.interface';
import { ITaxFileService } from '../abstractions/tax-file-service.interface';
import { IDownloadCatalogService } from '../abstractions/download-catalog-service.interface';
import { IDownloadRuleService } from '../abstractions/download-rule-service.interface';
import { IDownloadRequestService } from '../abstractions/download-request-service.interface';
import { ISatValidationService } from '../abstractions/sat-validation-service.interface';
import { ITicketService } from '../abstractions/ticket-service.interface';
import { IMeService } from '../abstractions/me-service.interface';
import { IStampService } from '../abstractions/stamp-service.interface';
import { FiscalapiSettings } from '../common/fiscalapi-settings';
import { FiscalapiHttpClientFactory } from '../http/fiscalapi-http-client-factory';
import { ApiKeyService } from './api-key-service';
import { CatalogService } from './catalog-service';
import { DownloadCatalogService } from './download-catalog-service';
import { DownloadRuleService } from './download-rule-service';
import { DownloadRequestService } from './download-request-service';
import { IReportRuleService } from '../abstractions/report-rule-service.interface';
import { IReportService } from '../abstractions/report-service.interface';
import { ReportRuleService } from './report-rule-service';
import { ReportService } from './report-service';
import { InvoiceService } from './invoice-service';
import { ManifestService } from './manifest-service';
import { PersonService } from './person-service';
import { ProductService } from './product-service';
import { SatValidationService } from './sat-validation-service';
import { TicketService } from './ticket-service';
import { MeService } from './me-service';
import { StampService } from './stamp-service';
import { TaxFileService } from './tax-file-service';

/**
 * Cliente principal para FiscalAPI
 */
export class FiscalapiClient implements IFiscalapiClient {
  /**
   * Servicio de facturas
   */
  readonly invoices: IInvoiceService;
  
  /**
   * Servicio de productos
   */
  readonly products: IProductService;
  
  /**
   * Servicio de personas
   */
  readonly persons: IPersonService;
  
  /**
   * Servicio de claves de API
   */
  readonly apiKeys: IApiKeyService;
  
  /**
   * Servicio de catálogos
   */
  readonly catalogs: ICatalogService;
  
  /**
   * Servicio de archivos fiscales
   */
  readonly taxFiles: ITaxFileService;

  /**
   * Servicio de catálogos de descarga masiva
   */
  readonly downloadCatalogs: IDownloadCatalogService;

  /**
   * Servicio de reglas de descarga masiva
   */
  readonly downloadRules: IDownloadRuleService;

  /**
   * Servicio de solicitudes de descarga masiva
   */
  readonly downloadRequests: IDownloadRequestService;

  /**
   * Servicio de timbres fiscales
   */
  readonly stamps: IStampService;

  /**
   * Servicio de manifiestos
   */
  readonly manifests: IManifestService;

  /**
   * Servicio de validaciones del SAT
   */
  readonly satValidations: ISatValidationService;

  /**
   * Servicio de tickets de Auto CFDI
   */
  readonly tickets: ITicketService;

  /**
   * Servicio de la persona de la credencial (GET /api/v4/me)
   */
  readonly me: IMeService;

  /**
   * Servicio de reglas de reporte
   */
  readonly reportRules: IReportRuleService;

  /**
   * Servicio de reportes
   */
  readonly reports: IReportService;

  /**
   * Crea una nueva instancia del cliente de FiscalAPI
   * @param {FiscalapiSettings} settings - Configuración
   * @private
   */
  private constructor(settings: FiscalapiSettings) {
    // Crea el cliente HTTP
    const httpClient = FiscalapiHttpClientFactory.create(settings);
    const apiVersion = settings.apiVersion || 'v4';
    
    // Inicializa los servicios
    this.invoices = new InvoiceService(httpClient, apiVersion);
    this.products = new ProductService(httpClient, apiVersion);
    this.persons = new PersonService(httpClient, apiVersion);
    this.apiKeys = new ApiKeyService(httpClient, apiVersion);
    this.catalogs = new CatalogService(httpClient, apiVersion);
    this.taxFiles = new TaxFileService(httpClient, apiVersion);
    this.downloadCatalogs = new DownloadCatalogService(httpClient, apiVersion);
    this.downloadRules = new DownloadRuleService(httpClient, apiVersion);
    this.downloadRequests = new DownloadRequestService(httpClient, apiVersion);
    this.stamps = new StampService(httpClient, apiVersion);
    this.manifests = new ManifestService(httpClient, apiVersion);
    this.satValidations = new SatValidationService(httpClient, apiVersion);
    this.tickets = new TicketService(httpClient, apiVersion);
    this.me = new MeService(httpClient, apiVersion);
    this.reportRules = new ReportRuleService(httpClient, apiVersion);
    this.reports = new ReportService(httpClient, apiVersion);
  }

  /**
   * Crea una nueva instancia del cliente de FiscalAPI
   * @param {FiscalapiSettings} settings - Configuración
   * @returns {IFiscalapiClient} Instancia del cliente de FiscalAPI
   */
  static create(settings: FiscalapiSettings): IFiscalapiClient {
    if (!settings) {
      throw new Error('La configuración no puede ser nula o indefinida');
    }
    
    // Valida la configuración
    FiscalapiClient.validateSettings(settings);
    
    // Establece valores predeterminados para configuraciones opcionales
    settings.apiVersion = settings.apiVersion || 'v4';
    settings.timeZone = settings.timeZone || 'America/Mexico_City';
    settings.debug = settings.debug || false;
    
    return new FiscalapiClient(settings);
  }

  /**
   * Valida la configuración
   * @param {FiscalapiSettings} settings - Configuración
   * @private
   */
  private static validateSettings(settings: FiscalapiSettings): void {
    if (!settings.apiUrl) {
      throw new Error('apiUrl es requerido');
    }
    
    if (!settings.apiKey) {
      throw new Error('apiKey es requerido');
    }
    
    if (!settings.tenant) {
      throw new Error('tenant es requerido');
    }
  }
}
