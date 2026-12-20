import type {
  Locale,
  OrderProcessingStatus,
  OrderRequest,
  PaymentStatus,
  SemanticColor
} from './orderTypes'
import { calculateOrderTotals, formatKopecksToRub } from './money'
import { formatMessage, getMessages } from '../i18n'

export const ALLOWED_PROCESSING_TRANSITIONS: Record<
  OrderProcessingStatus,
  readonly OrderProcessingStatus[]
> = {
  received: ['matching', 'cancelled'],
  matching: ['offer_ready', 'cancelled'],
  offer_ready: ['confirmed', 'matching', 'cancelled'],
  confirmed: ['shipping', 'cancelled'],
  shipping: ['completed', 'cancelled'],
  completed: [],
  cancelled: []
}

export const ALLOWED_PAYMENT_TRANSITIONS: Record<
  PaymentStatus,
  readonly PaymentStatus[]
> = {
  not_invoiced: ['unpaid', 'paid'],
  unpaid: ['partially_paid', 'paid'],
  partially_paid: ['paid'],
  paid: []
}

export function canTransitionProcessing(
  from: OrderProcessingStatus,
  to: OrderProcessingStatus
): boolean {
  return ALLOWED_PROCESSING_TRANSITIONS[from].includes(to)
}

export function canTransitionPayment(
  from: PaymentStatus,
  to: PaymentStatus
): boolean {
  return ALLOWED_PAYMENT_TRANSITIONS[from].includes(to)
}

export const PROCESSING_STEPPER_ORDER: readonly Exclude<
  OrderProcessingStatus,
  'cancelled'
>[] = [
  'received',
  'matching',
  'offer_ready',
  'confirmed',
  'shipping',
  'completed'
]

export interface ProcessingPresentation {
  status: OrderProcessingStatus
  label: string
  shortLabel: string
  description: string
  color: SemanticColor
  icon: string
}

export interface PaymentPresentation {
  status: PaymentStatus
  label: string
  description: string
  color: SemanticColor
  icon: string
}

export interface StepperStepPresentation {
  status: Exclude<OrderProcessingStatus, 'cancelled'>
  index: number
  label: string
  hint: string
  state: 'completed' | 'current' | 'upcoming'
}

export interface ActionCalloutPresentation {
  tone: 'info' | 'warning' | 'success' | 'neutral'
  icon: string
  title: string
  body: string
  nextStep: string
}

export type InvoiceAvailabilityState =
  | 'unavailable'
  | 'preliminary'
  | 'ready'
  | 'paid'

export interface RequestStatusPresentation {
  processing: ProcessingPresentation
  payment: PaymentPresentation
  stepper: StepperStepPresentation[]
  activeStepIndex: number
  isCancelled: boolean
  actionCallout: ActionCalloutPresentation
  invoiceState: InvoiceAvailabilityState
}

const PROCESSING_VISUALS: Record<
  OrderProcessingStatus,
  { color: SemanticColor; icon: string }
> = {
  received: { color: 'info', icon: 'i-lucide-inbox' },
  matching: { color: 'warning', icon: 'i-lucide-clock' },
  offer_ready: { color: 'primary', icon: 'i-lucide-file-check-2' },
  confirmed: { color: 'info', icon: 'i-lucide-circle-check' },
  shipping: { color: 'primary', icon: 'i-lucide-truck' },
  completed: { color: 'success', icon: 'i-lucide-package-check' },
  cancelled: { color: 'error', icon: 'i-lucide-x-circle' }
}

const PAYMENT_VISUALS: Record<
  PaymentStatus,
  { color: SemanticColor; icon: string }
> = {
  not_invoiced: { color: 'neutral', icon: 'i-lucide-file-minus' },
  unpaid: { color: 'warning', icon: 'i-lucide-credit-card' },
  partially_paid: { color: 'info', icon: 'i-lucide-coins' },
  paid: { color: 'success', icon: 'i-lucide-badge-check' }
}

function resolveInvoiceState(
  request: OrderRequest,
  isPreliminary: boolean
): InvoiceAvailabilityState {
  if (!request.invoice || request.paymentStatus === 'not_invoiced') {
    return 'unavailable'
  }
  if (request.paymentStatus === 'paid') {
    return 'paid'
  }
  if (
    isPreliminary
    || request.processingStatus === 'matching'
    || request.processingStatus === 'received'
  ) {
    return 'preliminary'
  }
  return 'ready'
}

function resolveActionCallout(
  request: OrderRequest,
  locale: Locale,
  paymentLabel: string
): ActionCalloutPresentation {
  const m = getMessages(locale).statuses.callout
  const totals = calculateOrderTotals(request.items)
  const totalSum = formatKopecksToRub(totals.matchedTotalKopecks, locale)
  const invoiceNum = request.invoice?.number ?? '—'

  const params = {
    number: request.number,
    matched: totals.matchedCount,
    pending: totals.pendingCount,
    total: totals.totalCount,
    totalSum,
    invoice: invoiceNum,
    fastCount: totals.fastWaveCount,
    standardCount: totals.standardWaveCount,
    paymentLabel
  }

  switch (request.processingStatus) {
    case 'cancelled':
      return {
        tone: 'neutral',
        icon: 'i-lucide-x-circle',
        title: formatMessage(m.cancelledTitle, params),
        body: formatMessage(m.cancelledBody, params),
        nextStep: formatMessage(m.cancelledNext, params)
      }
    case 'received':
      return {
        tone: 'info',
        icon: 'i-lucide-inbox',
        title: formatMessage(m.receivedTitle, params),
        body: formatMessage(m.receivedBody, params),
        nextStep: formatMessage(m.receivedNext, params)
      }
    case 'matching':
      if (totals.pendingCount > 0) {
        return {
          tone: 'warning',
          icon: 'i-lucide-clock',
          title: formatMessage(m.matchingPendingTitle, params),
          body: request.invoice
            ? formatMessage(m.matchingPendingBodyWithInvoice, params)
            : formatMessage(m.matchingPendingBodyNoInvoice, params),
          nextStep: formatMessage(m.matchingPendingNext, params)
        }
      }
      return {
        tone: 'info',
        icon: 'i-lucide-check-check',
        title: formatMessage(m.matchingCompleteTitle, params),
        body: formatMessage(m.matchingCompleteBody, params),
        nextStep: formatMessage(m.matchingCompleteNext, params)
      }
    case 'offer_ready':
      if (request.paymentStatus === 'paid') {
        return {
          tone: 'success',
          icon: 'i-lucide-badge-check',
          title: formatMessage(m.offerReadyPaidTitle, params),
          body: formatMessage(m.offerReadyPaidBody, params),
          nextStep: formatMessage(m.offerReadyPaidNext, params)
        }
      }
      if (request.paymentStatus === 'not_invoiced' || !request.invoice) {
        return {
          tone: 'info',
          icon: 'i-lucide-file-text',
          title: formatMessage(m.offerReadyNotInvoicedTitle, params),
          body: formatMessage(m.offerReadyNotInvoicedBody, params),
          nextStep: formatMessage(m.offerReadyNotInvoicedNext, params)
        }
      }
      return {
        tone: 'warning',
        icon: 'i-lucide-file-check-2',
        title: formatMessage(m.offerReadyUnpaidTitle, params),
        body: formatMessage(m.offerReadyUnpaidBody, params),
        nextStep: formatMessage(m.offerReadyUnpaidNext, params)
      }
    case 'confirmed':
      if (request.paymentStatus === 'paid') {
        return {
          tone: 'info',
          icon: 'i-lucide-circle-check',
          title: formatMessage(m.confirmedPaidTitle, params),
          body: formatMessage(m.confirmedPaidBody, params),
          nextStep: formatMessage(m.confirmedPaidNext, params)
        }
      }
      return {
        tone: 'warning',
        icon: 'i-lucide-credit-card',
        title: formatMessage(m.confirmedUnpaidTitle, params),
        body: formatMessage(m.confirmedUnpaidBody, params),
        nextStep: formatMessage(m.confirmedUnpaidNext, params)
      }
    case 'shipping':
      if (request.paymentStatus === 'paid') {
        const hasTwoWaves =
          totals.fastWaveCount > 0 && totals.standardWaveCount > 0
        return {
          tone: 'info',
          icon: 'i-lucide-truck',
          title: formatMessage(m.shippingPaidTitle, params),
          body: hasTwoWaves
            ? formatMessage(m.shippingPaidBodyWaves, params)
            : formatMessage(m.shippingPaidBodySingle, params),
          nextStep: formatMessage(m.shippingPaidNext, params)
        }
      }
      return {
        tone: 'warning',
        icon: 'i-lucide-truck',
        title: formatMessage(m.shippingUnpaidTitle, params),
        body: formatMessage(m.shippingUnpaidBody, params),
        nextStep: formatMessage(m.shippingUnpaidNext, params)
      }
    case 'completed':
      if (request.paymentStatus === 'paid') {
        return {
          tone: 'success',
          icon: 'i-lucide-package-check',
          title: formatMessage(m.completedPaidTitle, params),
          body: formatMessage(m.completedPaidBody, params),
          nextStep: formatMessage(m.completedPaidNext, params)
        }
      }
      return {
        tone: 'info',
        icon: 'i-lucide-package-check',
        title: formatMessage(m.completedUnpaidTitle, params),
        body: formatMessage(m.completedUnpaidBody, params),
        nextStep: formatMessage(m.completedUnpaidNext, params)
      }
  }
}

export function resolveRequestStatusPresentation(
  request: OrderRequest,
  locale: Locale
): RequestStatusPresentation {
  const messages = getMessages(locale)
  const procCopy = messages.statuses.processing[request.processingStatus]
  const procVisual = PROCESSING_VISUALS[request.processingStatus]
  const payCopy = messages.statuses.payment[request.paymentStatus]
  const payVisual = PAYMENT_VISUALS[request.paymentStatus]

  const isCancelled = request.processingStatus === 'cancelled'
  const activeStepIndex = isCancelled
    ? -1
    : PROCESSING_STEPPER_ORDER.indexOf(
        request.processingStatus as Exclude<OrderProcessingStatus, 'cancelled'>
      )

  const stepper: StepperStepPresentation[] = PROCESSING_STEPPER_ORDER.map(
    (stepStatus, index) => {
      const stepCopy = messages.statuses.processing[stepStatus]
      let state: StepperStepPresentation['state'] = 'upcoming'
      if (!isCancelled) {
        if (index < activeStepIndex) {
          state = 'completed'
        } else if (index === activeStepIndex) {
          state = 'current'
        }
      }
      return {
        status: stepStatus,
        index,
        label: stepCopy.shortLabel,
        hint: stepCopy.stepHint,
        state
      }
    }
  )

  const totals = calculateOrderTotals(request.items)

  return {
    processing: {
      status: request.processingStatus,
      label: procCopy.label,
      shortLabel: procCopy.shortLabel,
      description: procCopy.description,
      color: procVisual.color,
      icon: procVisual.icon
    },
    payment: {
      status: request.paymentStatus,
      label: payCopy.label,
      description: payCopy.description,
      color: payVisual.color,
      icon: payVisual.icon
    },
    stepper,
    activeStepIndex,
    isCancelled,
    actionCallout: resolveActionCallout(request, locale, payCopy.label),
    invoiceState: resolveInvoiceState(request, totals.isPreliminary)
  }
}
