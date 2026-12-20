import { z } from 'zod'
import type {
  CabinetPersistedState,
  InvoiceInfo,
  OrderComment,
  OrderItem,
  OrderRequest,
  PayerInfo,
  StatusEvent
} from './orderTypes'

export const localeSchema = z.enum(['ru', 'en'])

export const orderProcessingStatusSchema = z.enum([
  'received',
  'matching',
  'offer_ready',
  'confirmed',
  'shipping',
  'completed',
  'cancelled'
])

export const paymentStatusSchema = z.enum([
  'not_invoiced',
  'unpaid',
  'partially_paid',
  'paid'
])

export const orderItemStatusSchema = z.enum(['matched', 'pending'])

export const shippingWaveSchema = z.enum(['fast', 'standard', 'pending'])

export const scenarioIdSchema = z.enum([
  'received_no_invoice',
  'matching_unpaid',
  'offer_ready_unpaid',
  'paid_shipping_prep',
  'completed_paid'
])

export const timelineToneSchema = z.enum([
  'neutral',
  'primary',
  'info',
  'warning',
  'success'
])

export const orderItemSchema: z.ZodType<OrderItem> = z
  .object({
    id: z.number().int().positive(),
    clientName: z.string().trim().min(1),
    supplierName: z.string().nullable(),
    supplierSku: z.string().nullable(),
    quantity: z.number().int().positive(),
    unit: z.string().trim().min(1),
    unitPriceKopecks: z.number().int().positive().nullable(),
    lineTotalKopecks: z.number().int().positive().nullable(),
    shippingEta: z.string().nullable(),
    status: orderItemStatusSchema
  })
  .superRefine((item, ctx) => {
    if (item.status === 'matched') {
      if (!item.supplierName || item.supplierName.trim().length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['supplierName'],
          message: 'Matched item must have a non-empty supplierName'
        })
      }
      if (!item.supplierSku || item.supplierSku.trim().length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['supplierSku'],
          message: 'Matched item must have a non-empty supplierSku'
        })
      }
      if (!item.shippingEta || item.shippingEta.trim().length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['shippingEta'],
          message: 'Matched item must have a non-empty shippingEta'
        })
      }
      if (item.unitPriceKopecks === null || !Number.isInteger(item.unitPriceKopecks) || item.unitPriceKopecks <= 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['unitPriceKopecks'],
          message: 'Matched item must have a positive integer unitPriceKopecks'
        })
      }
      if (
        item.lineTotalKopecks === null
        || item.unitPriceKopecks === null
        || item.lineTotalKopecks !== item.unitPriceKopecks * item.quantity
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['lineTotalKopecks'],
          message: 'Matched item lineTotalKopecks must equal unitPriceKopecks * quantity'
        })
      }
      return
    }

    if (item.supplierName !== null) {
      ctx.addIssue({
        code: 'custom',
        path: ['supplierName'],
        message: 'Pending item must have supplierName: null'
      })
    }
    if (item.supplierSku !== null) {
      ctx.addIssue({
        code: 'custom',
        path: ['supplierSku'],
        message: 'Pending item must have supplierSku: null'
      })
    }
    if (item.unitPriceKopecks !== null) {
      ctx.addIssue({
        code: 'custom',
        path: ['unitPriceKopecks'],
        message: 'Pending item must have unitPriceKopecks: null'
      })
    }
    if (item.lineTotalKopecks !== null) {
      ctx.addIssue({
        code: 'custom',
        path: ['lineTotalKopecks'],
        message: 'Pending item must have lineTotalKopecks: null'
      })
    }
    if (item.shippingEta !== null) {
      ctx.addIssue({
        code: 'custom',
        path: ['shippingEta'],
        message: 'Pending item must have shippingEta: null'
      })
    }
  })

export const payerInfoSchema: z.ZodType<PayerInfo> = z.object({
  name: z.string().trim().min(1),
  inn: z.string().trim().min(1),
  kpp: z.string().trim().min(1),
  address: z.string().trim().min(1),
  email: z.string().trim().min(1),
  isFictional: z.boolean(),
  note: z.string().trim().min(1),
  noteEn: z.string().trim().min(1).optional()
})

export const invoiceInfoSchema: z.ZodType<InvoiceInfo> = z.object({
  number: z.string().trim().min(1),
  filename: z.string().trim().min(1),
  url: z.string().trim().min(1),
  isTraining: z.boolean(),
  note: z.string().trim().min(1),
  noteEn: z.string().trim().min(1).optional()
})

export const statusEventSchema: z.ZodType<StatusEvent> = z.object({
  id: z.string().trim().min(1),
  timestamp: z.string().trim().min(1),
  stage: z.union([orderProcessingStatusSchema, z.enum(['invoice', 'payment'])]),
  titleRu: z.string().trim().min(1),
  titleEn: z.string().trim().min(1),
  detailRu: z.string().trim().min(1),
  detailEn: z.string().trim().min(1),
  tone: timelineToneSchema
})

export const orderCommentSchema: z.ZodType<OrderComment> = z.object({
  id: z.string().trim().min(1),
  authorRole: z.enum(['buyer', 'manager']),
  authorNameRu: z.string().trim().min(1),
  authorNameEn: z.string().trim().min(1),
  createdAt: z.string().trim().min(1),
  body: z.string().trim().min(1),
  bodyEn: z.string().trim().min(1).optional()
})

export const orderRequestSchema: z.ZodType<OrderRequest> = z
  .object({
    number: z.string().trim().min(1),
    processingStatus: orderProcessingStatusSchema,
    paymentStatus: paymentStatusSchema,
    processedCount: z.number().int().nonnegative(),
    totalCount: z.number().int().positive(),
    currency: z.literal('RUB'),
    totalKopecks: z.number().int().nonnegative(),
    createdAt: z.string().trim().min(1),
    updatedAt: z.string().trim().min(1),
    payer: payerInfoSchema,
    invoice: invoiceInfoSchema.nullable(),
    items: z.array(orderItemSchema).min(1),
    processingNote: z.string().trim().min(1),
    processingNoteEn: z.string().trim().min(1).optional(),
    timeline: z.array(statusEventSchema),
    comments: z.array(orderCommentSchema)
  })
  .superRefine((req, ctx) => {
    let matchedCount = 0
    let matchedTotalKopecks = 0
    for (const item of req.items) {
      if (item.status === 'matched') {
        matchedCount += 1
        matchedTotalKopecks += item.lineTotalKopecks ?? 0
      }
    }

    if (req.processedCount !== matchedCount) {
      ctx.addIssue({
        code: 'custom',
        path: ['processedCount'],
        message: `processedCount (${req.processedCount}) must equal matched item count (${matchedCount})`
      })
    }

    if (req.totalCount !== req.items.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['totalCount'],
        message: `totalCount (${req.totalCount}) must equal items.length (${req.items.length})`
      })
    }

    if (req.totalKopecks !== matchedTotalKopecks) {
      ctx.addIssue({
        code: 'custom',
        path: ['totalKopecks'],
        message: `totalKopecks (${req.totalKopecks}) must equal sum of matched lineTotalKopecks (${matchedTotalKopecks})`
      })
    }

    if (req.paymentStatus === 'not_invoiced' && req.invoice !== null) {
      ctx.addIssue({
        code: 'custom',
        path: ['invoice'],
        message: 'invoice must be null when paymentStatus is not_invoiced'
      })
    }
  })

export const cabinetPersistedStateSchema: z.ZodType<CabinetPersistedState> = z.object({
  version: z.literal(1),
  scenarioId: scenarioIdSchema,
  request: orderRequestSchema,
  userComments: z.array(orderCommentSchema)
})
