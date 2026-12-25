/**
 * Un evento de webhook de FiscalAPI: el mismo sobre para todo tipo de evento. Lo devuelve `Webhook.verify` después de
 * validar la firma. Es una notificación ligera: para el estado autoritativo del recurso (el orden de llegada no está
 * garantizado), consulte `data.relatedObject` con el servicio de su tipo (por ejemplo `client.invoices.getById(id)`).
 */
export interface WebhookEvent {
  /**
   * Id del evento; es también el header `webhook-id` y no cambia entre reintentos: úselo para descartar entregas
   * repetidas.
   */
  id: string;

  /**
   * Tipo de evento (ver `WebhookEventTypes`). Es texto y no un enum: un tipo que esta versión del SDK no conoce llega
   * tal cual, sin error, y se ignora.
   */
  type: string;

  /** Momento del cambio de estado, al segundo. El sobre lo trae en UTC (`2026-10-12T18:47:53Z`). */
  createdAt: Date;

  /** Persona del tenant dueña del recurso; null si el recurso no tiene una (factura emitida por valores). */
  personId: string | null;

  /** El recurso que cambió y sus estados. */
  data: WebhookEventData;
}

/** Datos de un `WebhookEvent`. */
export interface WebhookEventData {
  /** El recurso que cambió de estado. */
  relatedObject: WebhookRelatedObject;

  /**
   * Estado al que llegó el recurso, con los códigos públicos de la API v4 (factura `V`, `C`, `X`; solicitud de descarga
   * `1`, `2`, `3`, `-1`; regla de descarga `1`..`4`, `-1`); en `credit_balance.*` es el nivel del saldo: `normal`, `low`,
   * `critical` o `depleted`; en `usage_order.*`, el estado de la orden: `open`, `paid`, `waived` o `uncollectible`; en
   * `billing_scheme.*`, el esquema de cobro: `Prepaid` o `PayAsYouGo`. Null si el tipo de evento no lo lleva.
   */
  status: string | null;

  /** Estado del que salió el recurso, con los mismos códigos que `status`; null si no aplica. */
  previousStatus: string | null;

  /**
   * El motivo del cambio; null en los demás eventos. En `invoice.cancellation_rejected`, por qué no procedió la
   * cancelación. En `usage_order.paid`, la vía del pago: `automaticCharge` o `checkout`. En `billing_scheme.*`, por qué
   * cambió el esquema: `accepted`, `restored`, `overdue`, `uncollectible` o `ended`.
   */
  reason?: string | null;

  /** Código del tipo de crédito (`stamp`, `validation`, `ticket`) en los eventos `credit_balance.*`; null en los demás. */
  creditType?: string | null;
}

/** El recurso al que se refiere un `WebhookEvent`. */
export interface WebhookRelatedObject {
  /** Id del recurso: el que reciben los `getById` de los servicios del SDK. */
  id: string;

  /**
   * Tipo de recurso: `invoice`, `download_request`, `download_rule`, `person`, `usage_order` (`url`
   * `/api/v4/pay-as-you-go/orders/{id}`) o `webhook` (el de `WebhookEventTypes.WebhookTest`); el conjunto puede crecer.
   */
  type: string;

  /**
   * Ruta relativa del GET v4 del recurso (por ejemplo `/api/v4/invoices/{id}`), sin host: el mismo evento es idéntico
   * en pruebas y en producción. Para leer el recurso use su servicio con `id`.
   */
  url: string;
}

/**
 * Tipos de evento de webhook, como llegan en `WebhookEvent.type`. Los de un cambio de estado nombran el estado al que
 * llegó el recurso. Son una ayuda para comparar: el catálogo puede crecer y un tipo desconocido se ignora. Los
 * `usage_order.*` y `billing_scheme.*` son de selección explícita: un webhook con `*` no los recibe; hay que listarlos en
 * sus eventos.
 */
export const WebhookEventTypes = {
  /** La factura pasó de vigente a cancelación en proceso (`V` → `C`). */
  InvoiceCancellationRequested: 'invoice.cancellation_requested',
  /** La cancelación en proceso terminó y la factura quedó cancelada (`C` → `X`). */
  InvoiceCanceled: 'invoice.canceled',
  /** La cancelación en proceso se rechazó y la factura volvió a vigente (`C` → `V`). */
  InvoiceCancellationRejected: 'invoice.cancellation_rejected',
  /** Fiscalapi confirmó el timbrado de una factura cuya respuesta pudo no llegar; la factura está vigente (→ `V`). */
  InvoiceRecovered: 'invoice.recovered',
  /** La solicitud de descarga masiva terminó con éxito (→ `3`). */
  DownloadRequestCompleted: 'download_request.completed',
  /**
   * La solicitud de descarga masiva se abandonó (→ `-1`). No implica un error: el motivo está en la solicitud
   * (`client.downloadRequests.getById(id)`).
   */
  DownloadRequestAbandoned: 'download_request.abandoned',
  /** La regla de descarga masiva quedó suspendida (`2` → `4`). */
  DownloadRuleSuspended: 'download_rule.suspended',
  /**
   * Prueba de un webhook: no se suscribe; llega solo al pulsar "Enviar prueba" (`POST /api/v4/webhooks/{id}/test`), y
   * solo a ese webhook. Su `data.relatedObject` es el webhook mismo (`type` `webhook`, `url` `/api/v4/webhooks/{id}`),
   * sin persona ni estados.
   */
  WebhookTest: 'webhook.test',
  /** El saldo de un tipo de crédito bajó al nivel `low`; el tipo está en `data.creditType`. */
  CreditBalanceLow: 'credit_balance.low',
  /** El saldo de un tipo de crédito llegó al nivel `critical`; el tipo está en `data.creditType`. */
  CreditBalanceCritical: 'credit_balance.critical',
  /** El saldo de un tipo de crédito se agotó (`depleted`); el tipo está en `data.creditType`. */
  CreditBalanceDepleted: 'credit_balance.depleted',
  /**
   * La orden de pago por uso quedó abierta (`open`): nació con cargo o una reversa de su pago la reabrió. El recurso es
   * la orden (`usage_order`). De selección explícita.
   */
  UsageOrderOpen: 'usage_order.open',
  /** La orden de pago por uso se pagó (`paid`); `data.reason` dice la vía: `automaticCharge` o `checkout`. De selección explícita. */
  UsageOrderPaid: 'usage_order.paid',
  /** FiscalAPI condonó la orden de pago por uso (`waived`). De selección explícita. */
  UsageOrderWaived: 'usage_order.waived',
  /** Una disputa perdida dejó la orden de pago por uso sin pagar (`uncollectible`). De selección explícita. */
  UsageOrderUncollectible: 'usage_order.uncollectible',
  /**
   * El tenant pasó al esquema de pago por uso (`PayAsYouGo`); `data.reason` es `accepted` o `restored`. El recurso es el
   * owner del tenant (`person`). De selección explícita.
   */
  BillingSchemePayAsYouGo: 'billing_scheme.pay_as_you_go',
  /**
   * El tenant pasó a prepago (`Prepaid`); `data.reason` es `overdue`, `uncollectible` o `ended`. El recurso es el owner
   * del tenant (`person`). De selección explícita.
   */
  BillingSchemePrepaid: 'billing_scheme.prepaid',
} as const;
