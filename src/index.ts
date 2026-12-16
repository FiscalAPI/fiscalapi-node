//Export public API

export { FiscalapiClient } from './services/fiscalapi-client';
export type { IFiscalapiClient } from './abstractions/fiscalapi-client.interface';

export type { IFiscalapiService, IImmutableFiscalapiService, OperationOptions, RequestOptions } from './abstractions/fiscalapi-service.interface';
export type { IApiKeyService } from './abstractions/api-key-service.interface';
export type { ICatalogService } from './abstractions/catalog-service.interface';
export type { IInvoiceService } from './abstractions/invoice-service.interface';
export type { IManifestService } from './abstractions/manifest-service.interface';
export type { IPersonService } from './abstractions/person-service.interface';
export type { IProductService } from './abstractions/product-service.interface';
export type { ITaxFileService } from './abstractions/tax-file-service.interface';
export type { IDownloadCatalogService } from './abstractions/download-catalog-service.interface';
export type { IDownloadRequestService } from './abstractions/download-request-service.interface';
export type { IDownloadRuleService } from './abstractions/download-rule-service.interface';
export type { IStampService } from './abstractions/stamp-service.interface';
export type { ISatValidationService } from './abstractions/sat-validation-service.interface';
export type { ITicketService } from './abstractions/ticket-service.interface';
export type { IMeService } from './abstractions/me-service.interface';
export type { IReportRuleService } from './abstractions/report-rule-service.interface';
export type { IReportService } from './abstractions/report-service.interface';
export type { IEmployeeService } from './abstractions/employee-service.interface';
export type { IEmployerService } from './abstractions/employer-service.interface';

// HTTP types
export type { HttpMethod } from './http/fiscalapi-http-client.interface';

// Models types
export type { ApiKey } from './models/api-key';
export type { Person, CreditBalance, PersonListFilters } from './models/person';
export type { EmployeeData, CreateEmployeeRequest, UpdateEmployeeRequest } from './models/employee-data';
export type { EmployerData, CreateEmployerRequest, UpdateEmployerRequest } from './models/employer-data';
export type { Product, ProductTax, ProductListFilters } from './models/product';
export type { TaxFile } from './models/tax-file';
export type {
  Invoice,
  InvoiceIssuer,
  TaxCredential,
  InvoiceRecipient,
  InvoiceItem,
  ItemTax,
  GlobalInformation,
  RelatedInvoice,
  InvoiceResponse,
  // Payments (legacy)
  InvoicePayment,
  PaidInvoice,
  PaidInvoiceTax,
  CancelInvoiceRequest,
  CancelInvoiceResponse,
  CreatePdfRequest,
  SendInvoiceRequest,
  InvoiceStatusRequest,
  InvoiceStatusResponse,
  // Inline data types for payroll (ByValues)
  InvoiceIssuerEmployerData,
  InvoiceRecipientEmployeeData,
  // Complement types
  Complement,
  LocalTaxesComplement,
  LocalTax,
  PaymentComplement,
  PaymentPaidInvoice,
  PaymentPaidInvoiceTax,
  PayrollComplement,
  PayrollEarnings,
  PayrollEarning,
  PayrollStockOptions,
  PayrollOvertime,
  PayrollOtherPayment,
  PayrollBalanceCompensation,
  PayrollRetirement,
  PayrollSeverance,
  PayrollDeduction,
  PayrollDisability,
  LadingComplement,
  LadingCustomsRegime,
  LadingLocationAddress,
  LadingFigureAddress,
  LadingLocation,
  LadingMerchandiseDetail,
  LadingCustomsDocument,
  LadingGuideIdentification,
  LadingQuantityTransported,
  LadingMerchandise,
  LadingTrailer,
  LadingAutoTransport,
  LadingSeaTrailerCCP,
  LadingSeaContainer,
  LadingSeaTransport,
  LadingAirTransport,
  LadingContainerCar as LadingRailContainer,
  LadingCar as LadingRailcar,
  LadingRailRightOfWay,
  LadingRailTransport,
  LadingTransportPart,
  LadingFigure,
  // Comercio Exterior complement
  ComercioExteriorComplement,
  ComercioExteriorEmisor,
  ComercioExteriorEmisorDomicilio,
  ComercioExteriorReceptor,
  ComercioExteriorReceptorDomicilio,
  ComercioExteriorPropietario,
  ComercioExteriorDestinatario,
  ComercioExteriorDestinatarioDomicilio,
  ComercioExteriorMercancia,
  ComercioExteriorMercanciaDescripcionEspecifica,
  InvoiceListFilters,
} from './models/invoice';

export { InvoiceListOrder } from './models/invoice';

export type {
  MeInfo,
  PersonFeatures,
  DeniedPermission,
  PersonFeature,
  PersonSubscription,
  PersonSeatAssignment
} from './models/me';

export type {
  SignManifestRequest,
  SignManifestResponse
} from './models/manifest';

export type {
  DownloadRule,
  DownloadRequest,
  MetadataItem,
  Xml,
  XmlGlobalInformation,
  XmlIssuer,
  XmlItemCustomsInformation,
  XmlItem,
  XmlItemPropertyAccount,
  XmlItemTax,
  XmlRecipient,
  XmlRelated,
  XmlTax,
  XmlComplement
} from './models/download';

export type { ReportRule } from './models/report-rule';
export type { Report } from './models/report';

export type {
  StampTransaction,
  StampTransactionParams,
  UserLookupDto
} from './models/stamp';

export {
  StampTransactionType,
  StampTransactionStatus,
  CreditType
} from './models/stamp';

export type {
  SatValidationType,
  SatValidationTypeStatus,
  SatValidationStatus,
  SatValidationResult,
  SatValidationRequest
} from './models/sat-validation';

export {
  SatValidationTypeIds,
  SatValidationStatusIds
} from './models/sat-validation';

export type {
  Ticket,
  TicketIssuer,
  TicketItem,
  TicketItemTax,
  TicketEvent,
  TicketIngestionResult,
  TicketCodeResult,
  TicketListFilters
} from './models/ticket';

export {
  TicketStatus,
  TicketEventType,
  TicketActorType
} from './models/ticket';

// Webhooks
export type { WebhookEvent, WebhookEventData, WebhookRelatedObject } from './models/webhook-event';
export { WebhookEventTypes } from './models/webhook-event';
export type { WebhookHeaders, WebhookHeadersGetter } from './webhooks/webhook';
export { Webhook } from './webhooks/webhook';
export { WebhookVerificationError } from './webhooks/webhook-verification-error';


// Common types
export type { FiscalapiSettings } from './common/fiscalapi-settings';
export type { ApiResponse, ValidationFailure, ProblemDetails } from './common/api-response';
export type { FileResponse } from './common/file-response';


//Values
export  { PagedList } from './common/paged-list';
export  { BaseDto } from './common/base-dto';
export { AuditableDto } from './common/auditable-dto';
export { SerializableDto } from './common/serializable-dto';
export { CatalogDto } from './common/catalog-dto';
export { formatSatDate, parseSatDate, SAT_DATE_FORMAT } from './utils/date-utils';
export { encodeToBase64, decodeFromBase64 } from './utils/encoding-utils';
export { isNullOrUndefined, isNullOrEmpty, isArrayNullOrEmpty, isObjectEmpty } from './utils/validation-utils';