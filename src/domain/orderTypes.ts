export type Locale = 'ru' | 'en'

export type OrderProcessingStatus =
  | 'received'
  | 'matching'
  | 'offer_ready'
  | 'confirmed'
  | 'shipping'
  | 'completed'
  | 'cancelled'

export type PaymentStatus =
  | 'not_invoiced'
  | 'unpaid'
  | 'partially_paid'
  | 'paid'

export type OrderItemStatus = 'matched' | 'pending'

export type ShippingWave = 'fast' | 'standard' | 'pending'

export type ScenarioId =
  | 'received_no_invoice'
  | 'matching_unpaid'
  | 'offer_ready_unpaid'
  | 'paid_shipping_prep'
  | 'completed_paid'

export type SemanticColor =
  | 'primary'
  | 'neutral'
  | 'info'
  | 'warning'
  | 'success'
  | 'error'

export type TimelineTone = 'neutral' | 'primary' | 'info' | 'warning' | 'success'

export interface OrderItem {
  id: number
  clientName: string
  supplierName: string | null
  supplierSku: string | null
  quantity: number
  unit: string
  unitPriceKopecks: number | null
  lineTotalKopecks: number | null
  shippingEta: string | null
  status: OrderItemStatus
}

export interface PayerInfo {
  name: string
  inn: string
  kpp: string
  address: string
  email: string
  isFictional: boolean
  note: string
  noteEn?: string
}

export interface InvoiceInfo {
  number: string
  filename: string
  url: string
  isTraining: boolean
  note: string
  noteEn?: string
}

export interface StatusEvent {
  id: string
  timestamp: string
  stage: OrderProcessingStatus | 'invoice' | 'payment'
  titleRu: string
  titleEn: string
  detailRu: string
  detailEn: string
  tone: TimelineTone
}

export interface OrderComment {
  id: string
  authorRole: 'buyer' | 'manager'
  authorNameRu: string
  authorNameEn: string
  createdAt: string
  body: string
  bodyEn?: string
}

export interface OrderRequest {
  number: string
  processingStatus: OrderProcessingStatus
  paymentStatus: PaymentStatus
  processedCount: number
  totalCount: number
  currency: 'RUB'
  totalKopecks: number
  createdAt: string
  updatedAt: string
  payer: PayerInfo
  invoice: InvoiceInfo | null
  items: OrderItem[]
  processingNote: string
  processingNoteEn?: string
  timeline: StatusEvent[]
  comments: OrderComment[]
}

export interface CabinetPersistedState {
  version: 1
  scenarioId: ScenarioId
  request: OrderRequest
  userComments: OrderComment[]
}
