import { getDefaultSeedOrder, parseOrderRequest } from './datasetAdapter'
import { calculateOrderTotals } from '../domain/money'
import type { OrderItem, OrderRequest, ScenarioId } from '../domain/orderTypes'

export const SCENARIO_PRESETS: readonly ScenarioId[] = [
  'received_no_invoice',
  'matching_unpaid',
  'offer_ready_unpaid',
  'paid_shipping_prep',
  'completed_paid'
]

function buildMatchedItem10(item: OrderItem): OrderItem {
  return {
    ...item,
    supplierName: 'Тройник ПВХ редукционный для наружной канализации DN160/110, 45°',
    supplierSku: 'DEMO-010',
    unitPriceKopecks: 145000,
    lineTotalKopecks: 580000,
    shippingEta: '5-7 рабочих дней после оплаты',
    status: 'matched'
  }
}

function buildPendingItem(item: OrderItem): OrderItem {
  return {
    ...item,
    supplierName: null,
    supplierSku: null,
    unitPriceKopecks: null,
    lineTotalKopecks: null,
    shippingEta: null,
    status: 'pending'
  }
}

function finalizeOrder(draft: OrderRequest): OrderRequest {
  const totals = calculateOrderTotals(draft.items)
  return parseOrderRequest({
    ...draft,
    processedCount: totals.matchedCount,
    totalCount: totals.totalCount,
    totalKopecks: totals.matchedTotalKopecks
  })
}

export function buildScenarioOrder(scenarioId: ScenarioId): OrderRequest {
  const base = getDefaultSeedOrder()

  switch (scenarioId) {
    case 'received_no_invoice': {
      return finalizeOrder({
        ...base,
        processingStatus: 'received',
        paymentStatus: 'not_invoiced',
        updatedAt: '2026-12-18T09:20:00+03:00',
        invoice: null,
        items: base.items.map(buildPendingItem),
        processingNote:
          'Заявка принята в обработку. Менеджер сопоставляет все 10 позиций с предложениями поставщиков.',
        processingNoteEn:
          'Request received. The account manager is matching all 10 requested items against supplier offers.',
        timeline: [
          base.timeline[0]
        ],
        comments: [
          {
            id: 'cmt-received-1',
            authorRole: 'manager',
            authorNameRu: 'Анна Соколова, менеджер заказа',
            authorNameEn: 'Anna Sokolova, Account Manager',
            createdAt: '2026-12-18T09:20:00+03:00',
            body: 'Заявка получена. Подбираем аналоги и проверяем остатки на складе по всем 10 позициям; счёт выставим после первичной сверки.',
            bodyEn: 'Request logged. We are sourcing equivalents and verifying stock for all 10 items; the invoice will be issued after initial verification.'
          }
        ]
      })
    }

    case 'matching_unpaid':
      return base

    case 'offer_ready_unpaid': {
      const allMatchedItems = base.items.map((item) =>
        item.id === 10 ? buildMatchedItem10(item) : item
      )
      return finalizeOrder({
        ...base,
        processingStatus: 'offer_ready',
        paymentStatus: 'unpaid',
        updatedAt: '2026-12-19T17:10:00+03:00',
        items: allMatchedItems,
        processingNote:
          'Все 10 позиций подобраны. Итоговое коммерческое предложение и счёт DEMO-853933 на 137 586,00 ₽ готовы к оплате.',
        processingNoteEn:
          'All 10 items are matched. The final quote and invoice DEMO-853933 for 137,586.00 RUB are ready for payment.',
        timeline: [
          ...base.timeline,
          {
            id: 'evt-offer-ready',
            timestamp: '2026-12-19T17:10:00+03:00',
            stage: 'offer_ready',
            titleRu: 'Позиция №10 подобрана, счёт обновлён',
            titleEn: 'Item #10 matched, invoice finalized',
            detailRu:
              'Добавлен тройник DN160/110 45° (4 шт., 5 800,00 ₽). Итоговая сумма заявки составила 137 586,00 ₽.',
            detailEn:
              'Added reducer tee DN160/110 45° (4 pcs, 5,800.00 RUB). Final request total is 137,586.00 RUB.',
            tone: 'primary'
          }
        ],
        comments: [
          {
            id: 'cmt-offer-1',
            authorRole: 'manager',
            authorNameRu: 'Анна Соколова, менеджер заказа',
            authorNameEn: 'Anna Sokolova, Account Manager',
            createdAt: '2026-12-19T17:12:00+03:00',
            body: 'Позиция №10 подтверждена на срок 5–7 рабочих дней после оплаты. Итоговый счёт DEMO-853933 на 137 586,00 ₽ можно оплачивать.',
            bodyEn: 'Item #10 is confirmed for 5–7 business days after payment. Final invoice DEMO-853933 for 137,586.00 RUB is ready to pay.'
          }
        ]
      })
    }

    case 'paid_shipping_prep': {
      const allMatchedItems = base.items.map((item) =>
        item.id === 10 ? buildMatchedItem10(item) : item
      )
      return finalizeOrder({
        ...base,
        processingStatus: 'shipping',
        paymentStatus: 'paid',
        updatedAt: '2026-12-20T11:30:00+03:00',
        items: allMatchedItems,
        processingNote:
          'Счёт оплачен. Волна 1 (7 позиций, 2–3 раб. дня) передана в доставку, волна 2 (3 позиции, 5–7 раб. дней) комплектуется.',
        processingNoteEn:
          'Invoice paid. Wave 1 (7 items, 2–3 business days) is handed to carrier; Wave 2 (3 items, 5–7 business days) is being assembled.',
        timeline: [
          ...base.timeline,
          {
            id: 'evt-offer-ready',
            timestamp: '2026-12-19T17:10:00+03:00',
            stage: 'offer_ready',
            titleRu: 'Все 10 позиций согласованы',
            titleEn: 'All 10 items confirmed',
            detailRu: 'Итоговая сумма зафиксирована на уровне 137 586,00 ₽.',
            detailEn: 'Final total locked at 137,586.00 RUB.',
            tone: 'info'
          },
          {
            id: 'evt-paid',
            timestamp: '2026-12-20T09:45:00+03:00',
            stage: 'payment',
            titleRu: 'Оплата по счёту DEMO-853933 получена',
            titleEn: 'Payment received for invoice DEMO-853933',
            detailRu: 'Поступление 137 586,00 ₽ подтверждено бухгалтерией.',
            detailEn: 'Receipt of 137,586.00 RUB confirmed.',
            tone: 'success'
          },
          {
            id: 'evt-shipping',
            timestamp: '2026-12-20T11:30:00+03:00',
            stage: 'shipping',
            titleRu: 'Запущена отгрузка по двум волнам',
            titleEn: 'Two-wave dispatch started',
            detailRu:
              'Первая волна (позиции №1–7, 2–3 раб. дня) передана перевозчику; вторая волна (позиции №8–10, 5–7 раб. дней) в сборке.',
            detailEn:
              'Wave 1 (items #1–7, 2–3 bus. days) handed to carrier; Wave 2 (items #8–10, 5–7 bus. days) is in warehouse assembly.',
            tone: 'primary'
          }
        ],
        comments: [
          {
            id: 'cmt-shipping-1',
            authorRole: 'manager',
            authorNameRu: 'Анна Соколова, менеджер заказа',
            authorNameEn: 'Anna Sokolova, Account Manager',
            createdAt: '2026-12-20T11:35:00+03:00',
            body: 'Оплату получили, спасибо! Первую партию из 7 позиций отгрузили, остальные 3 позиции DN160/клапан готовим ко второй волне.',
            bodyEn: 'Payment received, thank you! Wave 1 (7 items) has been dispatched; the remaining 3 items (DN160 & check valve) are being prepared for Wave 2.'
          }
        ]
      })
    }

    case 'completed_paid': {
      const allMatchedItems = base.items.map((item) =>
        item.id === 10 ? buildMatchedItem10(item) : item
      )
      return finalizeOrder({
        ...base,
        processingStatus: 'completed',
        paymentStatus: 'paid',
        updatedAt: '2026-12-25T16:00:00+03:00',
        items: allMatchedItems,
        processingNote:
          'Заявка полностью выполнена и оплачена. Все 10 позиций доставлены покупателю.',
        processingNoteEn:
          'Request completed and paid in full. All 10 items have been delivered to the buyer.',
        timeline: [
          ...base.timeline,
          {
            id: 'evt-offer-ready',
            timestamp: '2026-12-19T17:10:00+03:00',
            stage: 'offer_ready',
            titleRu: 'Все 10 позиций согласованы',
            titleEn: 'All 10 items confirmed',
            detailRu: 'Итоговая сумма составила 137 586,00 ₽.',
            detailEn: 'Final total settled at 137,586.00 RUB.',
            tone: 'info'
          },
          {
            id: 'evt-paid',
            timestamp: '2026-12-20T09:45:00+03:00',
            stage: 'payment',
            titleRu: 'Счёт оплачен полностью',
            titleEn: 'Invoice paid in full',
            detailRu: 'Получено 137 586,00 ₽ по счёту DEMO-853933.',
            detailEn: 'Received 137,586.00 RUB against DEMO-853933.',
            tone: 'success'
          },
          {
            id: 'evt-completed',
            timestamp: '2026-12-25T16:00:00+03:00',
            stage: 'completed',
            titleRu: 'Заказ доставлен и закрыт',
            titleEn: 'Order delivered and closed',
            detailRu: 'Обе волны отгрузки приняты покупателем без замечаний.',
            detailEn: 'Both delivery waves accepted by the buyer.',
            tone: 'success'
          }
        ],
        comments: [
          {
            id: 'cmt-completed-1',
            authorRole: 'manager',
            authorNameRu: 'Анна Соколова, менеджер заказа',
            authorNameEn: 'Anna Sokolova, Account Manager',
            createdAt: '2026-12-25T16:05:00+03:00',
            body: 'Обе партии доставлены, закрывающие документы переданы. Благодарим за заказ!',
            bodyEn: 'Both shipment waves have been delivered and closing documents handed over. Thank you for your order!'
          }
        ]
      })
    }
  }
}
