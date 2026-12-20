import type {
  Locale,
  OrderProcessingStatus,
  PaymentStatus,
  ScenarioId
} from '../domain/orderTypes'

export interface ProcessingStatusCopy {
  label: string
  shortLabel: string
  description: string
  stepHint: string
}

export interface PaymentStatusCopy {
  label: string
  description: string
}

export interface ScenarioPresetCopy {
  label: string
  shortLabel: string
  description: string
}

export interface MessageSchema {
  app: {
    title: string
    documentTitle: string
    brandSubtitle: string
    skipToContent: string
    footerNote: string
  }
  nav: {
    request: string
    documents: string
    billing: string
  }
  theme: {
    label: string
    light: string
    dark: string
    auto: string
  }
  language: {
    label: string
    ru: string
    en: string
  }
  scenarios: {
    barLabel: string
    barHint: string
    resetButton: string
    resetModalTitle: string
    resetModalDescription: string
    resetConfirm: string
    resetCancel: string
    items: Record<ScenarioId, ScenarioPresetCopy>
  }
  hero: {
    requestBadge: string
    requestTitlePrefix: string
    copyNumberAction: string
    copiedNumberToast: string
    createdAt: string
    updatedAt: string
    currencyLabel: string
    payerLabel: string
    innPrefix: string
    matchedProgressLabel: string
    matchedProgressTemplate: string
    preliminaryTagTemplate: string
    finalTagTemplate: string
    pendingPricingTag: string
    pendingItemsSubtext: string
    allMatchedSubtext: string
    initialSourcingSubtext: string
    shippingTwoWavesValue: string
    shippingTwoWavesSubtext: string
    shippingFastOnlyValue: string
    shippingStandardOnlyValue: string
    shippingPendingValue: string
    shippingPendingSubtext: string
    openDocuments: string
    openRequisites: string
  }
  statuses: {
    processingAxisLabel: string
    paymentAxisLabel: string
    processing: Record<OrderProcessingStatus, ProcessingStatusCopy>
    payment: Record<PaymentStatus, PaymentStatusCopy>
    stepperTitle: string
    cancelledNotice: string
    timelineTitle: string
    timelineEmpty: string
    nextStepLabel: string
    callout: {
      cancelledTitle: string
      cancelledBody: string
      cancelledNext: string
      receivedTitle: string
      receivedBody: string
      receivedNext: string
      matchingPendingTitle: string
      matchingPendingBodyWithInvoice: string
      matchingPendingBodyNoInvoice: string
      matchingPendingNext: string
      matchingCompleteTitle: string
      matchingCompleteBody: string
      matchingCompleteNext: string
      offerReadyUnpaidTitle: string
      offerReadyUnpaidBody: string
      offerReadyUnpaidNext: string
      offerReadyPaidTitle: string
      offerReadyPaidBody: string
      offerReadyPaidNext: string
      offerReadyNotInvoicedTitle: string
      offerReadyNotInvoicedBody: string
      offerReadyNotInvoicedNext: string
      confirmedPaidTitle: string
      confirmedPaidBody: string
      confirmedPaidNext: string
      confirmedUnpaidTitle: string
      confirmedUnpaidBody: string
      confirmedUnpaidNext: string
      shippingPaidTitle: string
      shippingPaidBodyWaves: string
      shippingPaidBodySingle: string
      shippingPaidNext: string
      shippingUnpaidTitle: string
      shippingUnpaidBody: string
      shippingUnpaidNext: string
      completedPaidTitle: string
      completedPaidBody: string
      completedPaidNext: string
      completedUnpaidTitle: string
      completedUnpaidBody: string
      completedUnpaidNext: string
    }
  }
  paymentCard: {
    title: string
    invoiceNumberLabel: string
    fileLabel: string
    noInvoiceYet: string
    preliminaryTotalLabel: string
    finalTotalLabel: string
    pendingTotalLabel: string
    preliminaryCaveat: string
    preliminaryItemNote: string
    downloadPdf: string
    openPdf: string
    printSummary: string
    states: {
      unavailable: string
      preliminary: string
      ready: string
      paid: string
    }
  }
  positions: {
    sectionTitle: string
    sectionSubtitle: string
    matchedRatioBadge: string
    searchLabel: string
    searchPlaceholder: string
    clearSearch: string
    statusFilterLabel: string
    filterAll: string
    filterMatched: string
    filterPending: string
    waveFilterLabel: string
    waveAll: string
    waveFast: string
    waveStandard: string
    waveFastShort: string
    waveStandardShort: string
    wavePending: string
    resultsCount: string
    columns: {
      index: string
      itemMapping: string
      sku: string
      quantity: string
      unitPrice: string
      lineTotal: string
      priceAndTotal: string
      shippingEta: string
      status: string
    }
    clientRequestLabel: string
    supplierOfferLabel: string
    skuLabel: string
    matchedBadge: string
    pendingBadge: string
    pendingPrice: string
    pendingEta: string
    pendingPriceAndEta: string
    pendingSupplierPlaceholder: string
    matchedSummary: string
    pendingSummaryOne: string
    pendingSummaryFew: string
    pendingSummaryMany: string
    waveBreakdownFast: string
    waveBreakdownStandard: string
    preliminarySummaryTitle: string
    finalSummaryTitle: string
    preliminarySummaryCaveat: string
    shippingWavesSummary: string
    emptyTitle: string
    emptyDescription: string
    resetFilters: string
  }
  documents: {
    title: string
    subtitle: string
    invoiceCardTitle: string
    invoicePreliminaryNote: string
    invoiceUnavailableTitle: string
    invoiceUnavailableDescription: string
    downloadAction: string
    openAction: string
    printSectionTitle: string
    printSectionDescription: string
    printAction: string
    printHeaderTitle: string
    printPayerLabel: string
    printInvoiceLabel: string
    printTotalLabel: string
  }
  requisites: {
    title: string
    subtitle: string
    copyAllAction: string
    copiedAllToast: string
    fields: {
      name: string
      inn: string
      kpp: string
      address: string
      email: string
    }
    copyAction: string
    copiedLabel: string
    copiedToast: string
    copyFailedToast: string
  }
  comments: {
    title: string
    subtitle: string
    textareaLabel: string
    placeholder: string
    submitAction: string
    emptyState: string
    liveAdded: string
    liveEmptyError: string
    roles: {
      buyer: string
      manager: string
    }
  }
  notFound: {
    code: string
    title: string
    description: string
    requestedPathLabel: string
    backToRequest: string
  }
}

export const MESSAGES: Record<Locale, MessageSchema> = {
  ru: {
    app: {
      title: 'Кабинет покупателя',
      documentTitle: 'Кабинет покупателя — Заявка №{number}',
      brandSubtitle: 'Портал заявок B2B',
      skipToContent: 'Перейти к содержимому',
      footerNote: 'Кабинет покупателя · Портал заявок B2B'
    },
    nav: {
      request: 'Заявка',
      documents: 'Документы',
      billing: 'Реквизиты'
    },
    theme: {
      label: 'Тема',
      light: 'Светлая',
      dark: 'Тёмная',
      auto: 'Авто'
    },
    language: {
      label: 'Язык',
      ru: 'RU',
      en: 'EN'
    },
    scenarios: {
      barLabel: 'Этап заявки',
      barHint: 'Переключайте этапы для просмотра статусов, счёта и состава заявки',
      resetButton: 'Сбросить',
      resetModalTitle: 'Сбросить состояние заявки?',
      resetModalDescription:
        'Восстановит исходное состояние заявки №853933 и очистит добавленные комментарии и фильтры.',
      resetConfirm: 'Сбросить',
      resetCancel: 'Отмена',
      items: {
        received_no_invoice: {
          label: 'Получена (0/10)',
          shortLabel: '0/10 • Без счёта',
          description: 'Заявка принята в работу, менеджер приступает к подбору позиций.'
        },
        matching_unpaid: {
          label: 'Подбор (9/10) · база',
          shortLabel: '9/10 • Подбор',
          description: 'Девять позиций подобраны, позиция №10 ожидает уточнения.'
        },
        offer_ready_unpaid: {
          label: 'Счёт готов (10/10)',
          shortLabel: '10/10 • К оплате',
          description: 'Все 10 позиций подобраны, итоговый счёт готов к оплате.'
        },
        paid_shipping_prep: {
          label: 'Оплачено (10/10)',
          shortLabel: '10/10 • Отгрузка',
          description: 'Оплата получена, позиции переданы в сборку и доставку.'
        },
        completed_paid: {
          label: 'Выполнена (10/10)',
          shortLabel: '10/10 • Выполнена',
          description: 'Заказ полностью доставлен и закрыт документами.'
        }
      }
    },
    hero: {
      requestBadge: 'Заявка на поставку',
      requestTitlePrefix: 'Заявка №',
      copyNumberAction: 'Скопировать номер заявки',
      copiedNumberToast: 'Номер заявки №{number} скопирован',
      createdAt: 'Создана',
      updatedAt: 'Обновлена',
      currencyLabel: 'Валюта',
      payerLabel: 'Плательщик',
      innPrefix: 'ИНН',
      matchedProgressLabel: 'Подбор позиций',
      matchedProgressTemplate: '{matched} из {total} подобрано',
      preliminaryTagTemplate: 'Предварительно · {matched} из {total}',
      finalTagTemplate: 'Итого · {matched} из {total}',
      pendingPricingTag: 'Уточняется по позициям',
      pendingItemsSubtext: '{pending} позиция ожидает подбора',
      allMatchedSubtext: 'Все позиции подобраны',
      initialSourcingSubtext: 'Идёт первичный подбор',
      shippingTwoWavesValue: '2 волны: 2–3 и 5–7 раб. дн.',
      shippingTwoWavesSubtext: '{fast} поз. (2–3 дн.) · {standard} поз. (5–7 дн.)',
      shippingFastOnlyValue: '2–3 раб. дня',
      shippingStandardOnlyValue: '5–7 раб. дней',
      shippingPendingValue: 'Уточняется',
      shippingPendingSubtext: 'Сроки определятся после подбора',
      openDocuments: 'Все документы',
      openRequisites: 'Реквизиты плательщика'
    },
    statuses: {
      processingAxisLabel: 'Статус заявки',
      paymentAxisLabel: 'Статус оплаты',
      processing: {
        received: {
          label: 'Заявка получена',
          shortLabel: 'Получена',
          description: 'Менеджер проверяет состав запроса и начинает подбор у поставщиков.',
          stepHint: 'Регистрация заявки'
        },
        matching: {
          label: 'Подбор позиций',
          shortLabel: 'Подбор',
          description: 'Часть позиций уже подобрана, по оставшимся уточняются наличие и сроки.',
          stepHint: 'Сверка номенклатуры'
        },
        offer_ready: {
          label: 'Предложение и счёт готовы',
          shortLabel: 'Счёт готов',
          description: 'Все позиции подобраны, сформированы итоговые условия и счёт на оплату.',
          stepHint: 'Фиксация цены'
        },
        confirmed: {
          label: 'Согласовано, ждёт отгрузки',
          shortLabel: 'Согласовано',
          description: 'Состав и условия подтверждены, заказ готовится к передаче на склад.',
          stepHint: 'Подготовка склада'
        },
        shipping: {
          label: 'Отгружается / в пути',
          shortLabel: 'Отгружается',
          description: 'Позиции отгружаются согласно согласованным волнам поставки.',
          stepHint: 'Доставка партий'
        },
        completed: {
          label: 'Выполнена',
          shortLabel: 'Выполнена',
          description: 'Все позиции доставлены покупателю, заявка закрыта.',
          stepHint: 'Заказ доставлен'
        },
        cancelled: {
          label: 'Отменена',
          shortLabel: 'Отменена',
          description: 'Работа по заявке прекращена.',
          stepHint: 'Отмена'
        }
      },
      payment: {
        not_invoiced: {
          label: 'Счёт не выставлен',
          description: 'Счёт будет сформирован после первичного подбора позиций.'
        },
        unpaid: {
          label: 'Не оплачен',
          description: 'Ожидается поступление оплаты по выставленному счёту.'
        },
        partially_paid: {
          label: 'Оплачен частично',
          description: 'Получена часть суммы, ожидается доплата остатка по счёту.'
        },
        paid: {
          label: 'Оплачен',
          description: 'Оплата поступила в полном объёме.'
        }
      },
      stepperTitle: 'Этапы исполнения заявки',
      cancelledNotice: 'Заявка отменена. История изменений сохранена ниже.',
      timelineTitle: 'История событий',
      timelineEmpty: 'События по заявке пока не зафиксированы.',
      nextStepLabel: 'Следующий шаг',
      callout: {
        cancelledTitle: 'Заявка отменена',
        cancelledBody: 'Обработка заявки №{number} остановлена. При необходимости оформите новый запрос менеджеру.',
        cancelledNext: 'Свяжитесь с менеджером в комментариях, если нужно возобновить поставку.',
        receivedTitle: 'Заявка принята, начинается подбор',
        receivedBody:
          'Подобрано {matched} из {total} позиций. Менеджер сопоставляет запрошенную номенклатуру со складами поставщиков.',
        receivedNext: 'Дождитесь первых подобранных позиций и формирования предварительного счёта.',
        matchingPendingTitle: 'Подобрано {matched} из {total} позиций на {totalSum}',
        matchingPendingBodyWithInvoice:
          'По {pending} позиции ещё уточняются наличие, цена и срок отгрузки. Счёт {invoice} носит предварительный характер и обновится после завершения подбора.',
        matchingPendingBodyNoInvoice:
          'По {pending} позиции ещё уточняются наличие, цена и срок отгрузки. Счёт будет выставлен после уточнения.',
        matchingPendingNext:
          'Ожидайте завершения подбора оставшейся позиции или согласуйте отгрузку уже подобранных {matched} позиций.',
        matchingCompleteTitle: 'Все {total} позиций подобраны',
        matchingCompleteBody:
          'Сумма по подобранным позициям составила {totalSum}. Менеджер финализирует коммерческое предложение и условия счёта.',
        matchingCompleteNext: 'Проверьте состав подобранных позиций и дождитесь перевода заявки в статус «Предложение и счёт готовы».',
        offerReadyUnpaidTitle: 'Предложение готово, ожидается оплата',
        offerReadyUnpaidBody:
          'Все {total} позиций подобраны на итоговую сумму {totalSum}. Счёт {invoice} сформирован и доступен для скачивания в PDF.',
        offerReadyUnpaidNext: 'Скачайте счёт {invoice}, проверьте реквизиты плательщика и проведите оплату для запуска отгрузки.',
        offerReadyPaidTitle: 'Предложение согласовано и оплачено',
        offerReadyPaidBody:
          'Оплата на сумму {totalSum} подтверждена. Заказ переводится в подготовку отгрузки по графику.',
        offerReadyPaidNext: 'Ожидайте подтверждения комплектации и передачи первой волны на доставку.',
        offerReadyNotInvoicedTitle: 'Предложение готово, ожидается выпуск счёта',
        offerReadyNotInvoicedBody:
          'Все {total} позиций согласованы на сумму {totalSum}. Менеджер формирует документ для оплаты.',
        offerReadyNotInvoicedNext: 'После выпуска счёта он появится в карточке оплаты и разделе «Документы».',
        confirmedPaidTitle: 'Заказ согласован и оплачен',
        confirmedPaidBody:
          'Оплата на сумму {totalSum} поступила. Склад резервирует позиции и готовит отправку по согласованным срокам.',
        confirmedPaidNext: 'Ожидайте смены статуса на «Отгружается / в пути» и уведомлений по партиям.',
        confirmedUnpaidTitle: 'Состав согласован, ожидается оплата',
        confirmedUnpaidBody:
          'Итоговая сумма составляет {totalSum}. Для запуска отгрузки необходимо оплатить счёт {invoice}.',
        confirmedUnpaidNext: 'Проведите оплату по счёту {invoice}, чтобы зафиксировать сроки 2–3 и 5–7 рабочих дней.',
        shippingPaidTitle: 'Заказ оплачен и отгружается',
        shippingPaidBodyWaves:
          'Первая волна ({fastCount} поз., 2–3 раб. дня) передана в доставку, вторая волна ({standardCount} поз., 5–7 раб. дней) комплектуется на складе.',
        shippingPaidBodySingle:
          'Оплаченные позиции ({total} шт. позиций) находятся в процессе отгрузки и доставки.',
        shippingPaidNext: 'Отслеживайте поступление партий и финальные закрывающие документы.',
        shippingUnpaidTitle: 'Идёт отгрузка при незавершённой оплате',
        shippingUnpaidBody:
          'Отгрузка выполняется по согласованию. Текущий статус оплаты: {paymentLabel}.',
        shippingUnpaidNext: 'Уточните график расчётов с менеджером или закройте остаток по счёту.',
        completedPaidTitle: 'Заявка полностью выполнена и оплачена',
        completedPaidBody:
          'Все {total} позиций на сумму {totalSum} доставлены покупателю, расчёты полностью закрыты.',
        completedPaidNext: 'При необходимости скачайте копию счёта или распечатайте сводку заявки.',
        completedUnpaidTitle: 'Поставка завершена, ожидается закрытие оплаты',
        completedUnpaidBody:
          'Все {total} позиций доставлены. Текущий статус оплаты: {paymentLabel}.',
        completedUnpaidNext: 'Завершите оплату по счёту и сохраните закрывающие документы.'
      }
    },
    paymentCard: {
      title: 'Оплата и счёт',
      invoiceNumberLabel: 'Номер счёта',
      fileLabel: 'Файл',
      noInvoiceYet: 'Счёт ещё не выставлен',
      preliminaryTotalLabel: 'Предварительная сумма',
      finalTotalLabel: 'Итоговая сумма',
      pendingTotalLabel: 'Уточняется',
      preliminaryCaveat:
        'Сумма рассчитана по {matched} из {total} позиций и обновится после оценки позиции №10.',
      preliminaryItemNote: 'Ожидает подбора: Тройник DN160/110 45°, 4 шт.',
      downloadPdf: 'Скачать счёт (PDF)',
      openPdf: 'Открыть PDF',
      printSummary: 'Распечатать сводку',
      states: {
        unavailable: 'Не выставлен',
        preliminary: 'Предварительный',
        ready: 'Готов к оплате',
        paid: 'Оплачен'
      }
    },
    positions: {
      sectionTitle: 'Состав заявки',
      sectionSubtitle: 'Сопоставление вашего запроса с номенклатурой поставщика и сроками отгрузки',
      matchedRatioBadge: '{matched} / {total}',
      searchLabel: 'Поиск по позициям',
      searchPlaceholder: 'Поиск по наименованию или артикулу...',
      clearSearch: 'Очистить поиск',
      statusFilterLabel: 'Статус позиции',
      filterAll: 'Все ({count})',
      filterMatched: 'Подобрано ({count})',
      filterPending: 'Ожидает подбора ({count})',
      waveFilterLabel: 'Срок отгрузки',
      waveAll: 'Все сроки',
      waveFast: '2–3 раб. дня ({count})',
      waveStandard: '5–7 раб. дней ({count})',
      waveFastShort: '2–3 раб. дня',
      waveStandardShort: '5–7 раб. дней',
      wavePending: 'Уточняется',
      resultsCount: 'Показано {shown} из {total}',
      columns: {
        index: '№',
        itemMapping: 'Позиция в заявке / Предложение поставщика',
        sku: 'Артикул',
        quantity: 'Кол-во',
        unitPrice: 'Цена за ед.',
        lineTotal: 'Сумма',
        priceAndTotal: 'Цена / Сумма',
        shippingEta: 'Срок отгрузки',
        status: 'Статус'
      },
      clientRequestLabel: 'Запрос:',
      supplierOfferLabel: 'Позиция поставщика',
      skuLabel: 'Артикул',
      matchedBadge: 'Подобрано',
      pendingBadge: 'Ожидает подбора',
      pendingPrice: 'Цена уточняется',
      pendingEta: 'Уточняется',
      pendingPriceAndEta: 'Цена и срок уточняются',
      pendingSupplierPlaceholder: 'Поставщик и аналог подбираются',
      matchedSummary: '{matched} из {total} позиций подобраны',
      pendingSummaryOne: '{count} позиция ожидает подбора',
      pendingSummaryFew: '{count} позиции ожидают подбора',
      pendingSummaryMany: '{count} позиций ожидают подбора',
      waveBreakdownFast: 'Волна 1: {count} поз. · 2–3 раб. дня',
      waveBreakdownStandard: 'Волна 2: {count} поз. · 5–7 раб. дней',
      preliminarySummaryTitle: 'Предварительная сумма',
      finalSummaryTitle: 'Итоговая сумма',
      preliminarySummaryCaveat:
        'Сумма {totalSum} является предварительной и обновится после расчёта позиции №10 («Тройник DN160/110 45°», 4 шт.).',
      shippingWavesSummary: 'Волны отгрузки: {fast} поз. за 2–3 раб. дня · {standard} поз. за 5–7 раб. дней',
      emptyTitle: 'Ничего не найдено по текущим фильтрам',
      emptyDescription: 'Попробуйте изменить поисковый запрос или сбросить фильтры статуса и срока отгрузки.',
      resetFilters: 'Сбросить фильтры'
    },
    documents: {
      title: 'Документы по заявке',
      subtitle: 'Счёт на оплату и печатная форма заявки №{number}',
      invoiceCardTitle: 'Счёт на оплату',
      invoicePreliminaryNote:
        'Предварительный счёт по {matched} из {total} подобранных позиций. Сумма обновится после оценки позиции №10 («Тройник DN160/110 45°», 4 шт.).',
      invoiceUnavailableTitle: 'Счёт пока не сформирован',
      invoiceUnavailableDescription:
        'Счёт на оплату появится после завершения подбора позиций по заявке.',
      downloadAction: 'Скачать счёт (PDF)',
      openAction: 'Открыть PDF',
      printSectionTitle: 'Печатная сводка заявки',
      printSectionDescription:
        'Формирует полную спецификацию заявки №{number} со статусами, позициями и реквизитами плательщика для печати или сохранения в PDF.',
      printAction: 'Распечатать сводку',
      printHeaderTitle: 'Сводка по заявке №{number}',
      printPayerLabel: 'Плательщик',
      printInvoiceLabel: 'Счёт на оплату',
      printTotalLabel: 'Сумма'
    },
    requisites: {
      title: 'Реквизиты плательщика',
      subtitle: 'Данные контрагента для выставления счёта и оформления поставки',
      copyAllAction: 'Скопировать все реквизиты',
      copiedAllToast: 'Все реквизиты скопированы',
      fields: {
        name: 'Наименование',
        inn: 'ИНН',
        kpp: 'КПП',
        address: 'Юридический адрес',
        email: 'Email для документов'
      },
      copyAction: 'Копировать',
      copiedLabel: 'Скопировано',
      copiedToast: 'Скопировано: {label}',
      copyFailedToast: 'Не удалось скопировать в буфер обмена'
    },
    comments: {
      title: 'Комментарии и вопросы по заявке',
      subtitle: 'Переписка с менеджером по заменам, срокам отгрузки и документам',
      textareaLabel: 'Комментарий или вопрос менеджеру',
      placeholder: 'Напишите вопрос менеджеру по позициям или срокам отгрузки…',
      submitAction: 'Отправить комментарий',
      emptyState: 'Комментариев пока нет. Задайте вопрос менеджеру ниже.',
      liveAdded: 'Комментарий добавлен',
      liveEmptyError: 'Введите текст комментария перед отправкой.',
      roles: {
        buyer: 'Покупатель',
        manager: 'Менеджер'
      }
    },
    notFound: {
      code: '404',
      title: 'Страница не найдена',
      description: 'Запрошенный раздел отсутствует в кабинете покупателя. Вернитесь к активной заявке.',
      requestedPathLabel: 'Запрошенный адрес',
      backToRequest: 'К заявке №{number}'
    }
  },
  en: {
    app: {
      title: 'Buyer Cabinet',
      documentTitle: 'Buyer Cabinet — Request #{number}',
      brandSubtitle: 'B2B Order Portal',
      skipToContent: 'Skip to content',
      footerNote: 'Buyer Cabinet · B2B Order Portal'
    },
    nav: {
      request: 'Request',
      documents: 'Documents',
      billing: 'Billing'
    },
    theme: {
      label: 'Theme',
      light: 'Light',
      dark: 'Dark',
      auto: 'Auto'
    },
    language: {
      label: 'Language',
      ru: 'RU',
      en: 'EN'
    },
    scenarios: {
      barLabel: 'Request stage',
      barHint: 'Switch stages to inspect statuses, invoice, and line items',
      resetButton: 'Reset',
      resetModalTitle: 'Reset request view?',
      resetModalDescription:
        'Restores the initial state of request #853933 and clears added comments and active filters.',
      resetConfirm: 'Reset',
      resetCancel: 'Cancel',
      items: {
        received_no_invoice: {
          label: 'Received (0/10), no invoice',
          shortLabel: '0/10 • No invoice',
          description: 'Request received; manager is starting supplier matching.'
        },
        matching_unpaid: {
          label: 'Matching (9/10), unpaid',
          shortLabel: '9/10 • Matching',
          description: 'Nine items matched; item #10 is pending sourcing.'
        },
        offer_ready_unpaid: {
          label: 'Offer ready (10/10), unpaid',
          shortLabel: '10/10 • Ready to pay',
          description: 'All 10 items matched; final invoice is ready for payment.'
        },
        paid_shipping_prep: {
          label: 'Paid (10/10), shipping waves',
          shortLabel: '10/10 • Shipping',
          description: 'Payment received; items are in dispatch and assembly.'
        },
        completed_paid: {
          label: 'Completed & paid (10/10)',
          shortLabel: '10/10 • Completed',
          description: 'Order fully delivered and settled.'
        }
      }
    },
    hero: {
      requestBadge: 'Supply Request',
      requestTitlePrefix: 'Request #',
      copyNumberAction: 'Copy request number',
      copiedNumberToast: 'Copied request #{number}',
      createdAt: 'Created',
      updatedAt: 'Updated',
      currencyLabel: 'Currency',
      payerLabel: 'Payer',
      innPrefix: 'INN',
      matchedProgressLabel: 'Item matching',
      matchedProgressTemplate: '{matched} of {total} matched',
      preliminaryTagTemplate: 'Preliminary · {matched} of {total}',
      finalTagTemplate: 'Final · {matched} of {total}',
      pendingPricingTag: 'Pricing pending',
      pendingItemsSubtext: '{pending} item pending sourcing',
      allMatchedSubtext: 'All items matched',
      initialSourcingSubtext: 'Initial sourcing underway',
      shippingTwoWavesValue: '2 waves: 2–3 & 5–7 bus. days',
      shippingTwoWavesSubtext: '{fast} items (2–3 d.) · {standard} items (5–7 d.)',
      shippingFastOnlyValue: '2–3 bus. days',
      shippingStandardOnlyValue: '5–7 bus. days',
      shippingPendingValue: 'Pending',
      shippingPendingSubtext: 'Lead times confirmed after matching',
      openDocuments: 'All documents',
      openRequisites: 'Billing details'
    },
    statuses: {
      processingAxisLabel: 'Request status',
      paymentAxisLabel: 'Payment status',
      processing: {
        received: {
          label: 'Request received',
          shortLabel: 'Received',
          description: 'Manager is reviewing the line items and starting supplier matching.',
          stepHint: 'Request logged'
        },
        matching: {
          label: 'Matching items',
          shortLabel: 'Matching',
          description: 'Most items are matched; stock and lead times for remaining items are being verified.',
          stepHint: 'Sourcing lines'
        },
        offer_ready: {
          label: 'Offer & invoice ready',
          shortLabel: 'Offer ready',
          description: 'All items are matched and the final commercial offer and invoice are ready.',
          stepHint: 'Price locked'
        },
        confirmed: {
          label: 'Confirmed, awaiting dispatch',
          shortLabel: 'Confirmed',
          description: 'Items and terms are confirmed; warehouse preparation is queued.',
          stepHint: 'Warehouse prep'
        },
        shipping: {
          label: 'Shipping / in transit',
          shortLabel: 'Shipping',
          description: 'Items are being dispatched in the scheduled delivery waves.',
          stepHint: 'Wave delivery'
        },
        completed: {
          label: 'Completed',
          shortLabel: 'Completed',
          description: 'All items have been delivered and the request is closed.',
          stepHint: 'Delivered'
        },
        cancelled: {
          label: 'Cancelled',
          shortLabel: 'Cancelled',
          description: 'Processing for this request has been stopped.',
          stepHint: 'Cancelled'
        }
      },
      payment: {
        not_invoiced: {
          label: 'Not invoiced',
          description: 'An invoice will be issued once initial item matching completes.'
        },
        unpaid: {
          label: 'Unpaid',
          description: 'Awaiting payment against the issued invoice.'
        },
        partially_paid: {
          label: 'Partially paid',
          description: 'Partial payment received; remaining balance is pending.'
        },
        paid: {
          label: 'Paid',
          description: 'Paid in full.'
        }
      },
      stepperTitle: 'Fulfillment stages',
      cancelledNotice: 'Request cancelled. Event history is preserved below.',
      timelineTitle: 'Activity timeline',
      timelineEmpty: 'No events recorded for this request yet.',
      nextStepLabel: 'Next step',
      callout: {
        cancelledTitle: 'Request cancelled',
        cancelledBody: 'Processing for request #{number} has stopped. Open a new inquiry if needed.',
        cancelledNext: 'Leave a note below to contact your manager about reopening supply.',
        receivedTitle: 'Request received, sourcing started',
        receivedBody:
          '{matched} of {total} items matched so far. Your manager is mapping requested items to supplier stock.',
        receivedNext: 'Wait for initial matched items and a preliminary invoice.',
        matchingPendingTitle: '{matched} of {total} items matched for {totalSum}',
        matchingPendingBodyWithInvoice:
          'Stock, price, and lead time are still being confirmed for {pending} pending item. Invoice {invoice} is preliminary and will update once sourcing finishes.',
        matchingPendingBodyNoInvoice:
          'Stock, price, and lead time are still being confirmed for {pending} pending item. An invoice will be issued once confirmed.',
        matchingPendingNext:
          'Wait for sourcing on the pending item, or confirm dispatch terms for the {matched} matched items.',
        matchingCompleteTitle: 'All {total} items matched',
        matchingCompleteBody:
          'Matched line items total {totalSum}. Your manager is finalizing the offer and invoice terms.',
        matchingCompleteNext: 'Review the matched items below while the request transitions to Offer ready.',
        offerReadyUnpaidTitle: 'Offer ready, awaiting payment',
        offerReadyUnpaidBody:
          'All {total} items are matched for a final total of {totalSum}. Invoice {invoice} is ready for PDF download.',
        offerReadyUnpaidNext: 'Download invoice {invoice}, verify billing details, and submit payment to start dispatch.',
        offerReadyPaidTitle: 'Offer confirmed and paid',
        offerReadyPaidBody:
          'Payment of {totalSum} is confirmed. The order is moving into scheduled dispatch preparation.',
        offerReadyPaidNext: 'Watch for warehouse dispatch confirmation on the first shipping wave.',
        offerReadyNotInvoicedTitle: 'Offer ready, invoice pending',
        offerReadyNotInvoicedBody:
          'All {total} items are confirmed for {totalSum}. Your manager is generating the invoice document.',
        offerReadyNotInvoicedNext: 'Once issued, the PDF invoice will appear in the Payment card and Documents view.',
        confirmedPaidTitle: 'Order confirmed and paid',
        confirmedPaidBody:
          'Payment of {totalSum} has been received. Warehouse teams are allocating stock for scheduled dispatch.',
        confirmedPaidNext: 'Status will advance to Shipping as soon as the first wave leaves the warehouse.',
        confirmedUnpaidTitle: 'Order confirmed, awaiting payment',
        confirmedUnpaidBody:
          'Confirmed total is {totalSum}. Payment of invoice {invoice} is required to initiate shipment.',
        confirmedUnpaidNext: 'Pay invoice {invoice} to lock in the 2–3 and 5–7 business day shipping windows.',
        shippingPaidTitle: 'Order paid and shipping',
        shippingPaidBodyWaves:
          'Wave 1 ({fastCount} items, 2–3 bus. days) is dispatched; Wave 2 ({standardCount} items, 5–7 bus. days) is in warehouse assembly.',
        shippingPaidBodySingle:
          'All {total} paid line items are currently in dispatch and transit.',
        shippingPaidNext: 'Track incoming shipments and download closing documents once delivered.',
        shippingUnpaidTitle: 'Shipping in progress with pending payment',
        shippingUnpaidBody:
          'Shipment is proceeding by agreement. Current payment status: {paymentLabel}.',
        shippingUnpaidNext: 'Confirm payment schedule with your manager or settle the invoice balance.',
        completedPaidTitle: 'Request completed and paid',
        completedPaidBody:
          'All {total} items totaling {totalSum} have been delivered and settled in full.',
        completedPaidNext: 'Download your invoice copy or print the order summary for your records.',
        completedUnpaidTitle: 'Delivery completed, payment settlement pending',
        completedUnpaidBody:
          'All {total} items have been delivered. Current payment status: {paymentLabel}.',
        completedUnpaidNext: 'Complete invoice payment and archive your closing documents.'
      }
    },
    paymentCard: {
      title: 'Payment & Invoice',
      invoiceNumberLabel: 'Invoice number',
      fileLabel: 'File',
      noInvoiceYet: 'Not invoiced yet',
      preliminaryTotalLabel: 'Preliminary total',
      finalTotalLabel: 'Final total',
      pendingTotalLabel: 'Pending',
      preliminaryCaveat:
        'Calculated for {matched} of {total} items; total will update once item #10 is priced.',
      preliminaryItemNote: 'Pending sourcing: Reducer Tee DN160/110 45°, 4 pcs.',
      downloadPdf: 'Download invoice (PDF)',
      openPdf: 'Open PDF',
      printSummary: 'Print summary',
      states: {
        unavailable: 'Not invoiced',
        preliminary: 'Preliminary',
        ready: 'Ready to pay',
        paid: 'Paid'
      }
    },
    positions: {
      sectionTitle: 'Request line items',
      sectionSubtitle: 'Requested items paired with supplier proposals and shipping windows',
      matchedRatioBadge: '{matched} / {total}',
      searchLabel: 'Search line items',
      searchPlaceholder: 'Search by item name or SKU...',
      clearSearch: 'Clear search',
      statusFilterLabel: 'Item status',
      filterAll: 'All ({count})',
      filterMatched: 'Matched ({count})',
      filterPending: 'Pending ({count})',
      waveFilterLabel: 'Shipping wave',
      waveAll: 'All lead times',
      waveFast: '2–3 bus. days ({count})',
      waveStandard: '5–7 bus. days ({count})',
      waveFastShort: '2–3 bus. days',
      waveStandardShort: '5–7 bus. days',
      wavePending: 'Pending',
      resultsCount: 'Showing {shown} of {total}',
      columns: {
        index: '#',
        itemMapping: 'Requested item / Supplier match',
        sku: 'SKU',
        quantity: 'Qty',
        unitPrice: 'Unit price',
        lineTotal: 'Subtotal',
        priceAndTotal: 'Price / Total',
        shippingEta: 'Shipping ETA',
        status: 'Status'
      },
      clientRequestLabel: 'Requested:',
      supplierOfferLabel: 'Supplier match',
      skuLabel: 'SKU',
      matchedBadge: 'Matched',
      pendingBadge: 'Pending sourcing',
      pendingPrice: 'Price pending',
      pendingEta: 'Pending',
      pendingPriceAndEta: 'Price & ETA pending',
      pendingSupplierPlaceholder: 'Matching supplier equivalent',
      matchedSummary: '{matched} of {total} items matched',
      pendingSummaryOne: '{count} item pending sourcing',
      pendingSummaryFew: '{count} items pending sourcing',
      pendingSummaryMany: '{count} items pending sourcing',
      waveBreakdownFast: 'Wave 1: {count} items · 2–3 bus. days',
      waveBreakdownStandard: 'Wave 2: {count} items · 5–7 bus. days',
      preliminarySummaryTitle: 'Preliminary total',
      finalSummaryTitle: 'Final total',
      preliminarySummaryCaveat:
        'This {totalSum} total is preliminary and will update once item #10 (Reducer Tee DN160/110 45°, 4 pcs) is priced.',
      shippingWavesSummary: 'Shipping waves: {fast} items in 2–3 bus. days · {standard} items in 5–7 bus. days',
      emptyTitle: 'No items match your current filters',
      emptyDescription: 'Try adjusting your search query or resetting the status and lead time filters.',
      resetFilters: 'Reset filters'
    },
    documents: {
      title: 'Request Documents',
      subtitle: 'Invoice and printable summary for request #{number}',
      invoiceCardTitle: 'Invoice',
      invoicePreliminaryNote:
        'Preliminary invoice covering {matched} of {total} matched items. Total updates once item #10 (Reducer Tee DN160/110 45°, 4 pcs) is priced.',
      invoiceUnavailableTitle: 'No invoice issued yet',
      invoiceUnavailableDescription:
        'The invoice will appear once line-item matching completes.',
      downloadAction: 'Download invoice (PDF)',
      openAction: 'Open PDF',
      printSectionTitle: 'Printable request summary',
      printSectionDescription:
        'Formats the full specification for request #{number} with statuses, line items, and payer details for paper or PDF printing.',
      printAction: 'Print summary',
      printHeaderTitle: 'Request #{number} Summary',
      printPayerLabel: 'Payer',
      printInvoiceLabel: 'Invoice',
      printTotalLabel: 'Total'
    },
    requisites: {
      title: 'Payer Billing Details',
      subtitle: 'Counterparty details used for invoicing and delivery paperwork',
      copyAllAction: 'Copy all details',
      copiedAllToast: 'All billing details copied',
      fields: {
        name: 'Legal entity',
        inn: 'Tax ID (INN)',
        kpp: 'KPP',
        address: 'Legal address',
        email: 'Billing email'
      },
      copyAction: 'Copy',
      copiedLabel: 'Copied',
      copiedToast: 'Copied: {label}',
      copyFailedToast: 'Could not copy to clipboard'
    },
    comments: {
      title: 'Comments & Questions',
      subtitle: 'Messages with your account manager on substitutions, lead times, and documents',
      textareaLabel: 'Comment or question for your account manager',
      placeholder: 'Ask your manager about item specs or shipping lead times…',
      submitAction: 'Post comment',
      emptyState: 'No comments yet. Post a question to your manager below.',
      liveAdded: 'Comment added',
      liveEmptyError: 'Please enter a comment before submitting.',
      roles: {
        buyer: 'Buyer',
        manager: 'Manager'
      }
    },
    notFound: {
      code: '404',
      title: 'Page not found',
      description: 'The requested section does not exist in this cabinet. Return to your active request.',
      requestedPathLabel: 'Requested path',
      backToRequest: 'Back to request #{number}'
    }
  }
}
