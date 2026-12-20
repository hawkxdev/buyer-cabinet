import { describe, expect, it } from 'vitest'
import { LocalStorageOrderRepository, STORAGE_KEY } from '../../src/services/orderRepository'

function createThrowingStorage(): Storage {
  const err = new Error('Storage disabled')
  return {
    length: 0,
    clear: () => {
      throw err
    },
    getItem: () => {
      throw err
    },
    key: () => null,
    removeItem: () => {
      throw err
    },
    setItem: () => {
      throw err
    }
  }
}

describe('LocalStorageOrderRepository', () => {
  it('loads default matching_unpaid state and persists scenario switches', async () => {
    const repo = new LocalStorageOrderRepository(localStorage)
    const initial = await repo.loadState()

    expect(initial.scenarioId).toBe('matching_unpaid')
    expect(initial.request.number).toBe('853933')
    expect(initial.request.totalKopecks).toBe(13178600)
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull()

    const switched = await repo.selectScenario('offer_ready_unpaid')
    expect(switched.scenarioId).toBe('offer_ready_unpaid')
    expect(switched.request.processedCount).toBe(10)
    expect(switched.request.totalKopecks).toBe(13758600)

    const reloadedRepo = new LocalStorageOrderRepository(localStorage)
    const reloaded = await reloadedRepo.loadState()
    expect(reloaded.scenarioId).toBe('offer_ready_unpaid')
    expect(reloaded.request.totalKopecks).toBe(13758600)
  })

  it('trims, validates, persists, and resets buyer comments', async () => {
    const repo = new LocalStorageOrderRepository(localStorage)
    await repo.loadState()

    await expect(repo.addComment('   \n\t  ')).rejects.toThrow()

    const afterComment = await repo.addComment(
      '  Уточните наличие тройника DN160/110  '
    )
    expect(afterComment.userComments).toHaveLength(1)
    expect(afterComment.userComments[0]?.body).toBe(
      'Уточните наличие тройника DN160/110'
    )
    expect(afterComment.request.comments.at(-1)?.body).toBe(
      'Уточните наличие тройника DN160/110'
    )

    const afterScenario = await repo.selectScenario('paid_shipping_prep')
    expect(afterScenario.userComments).toHaveLength(1)
    expect(afterScenario.request.comments.at(-1)?.body).toBe(
      'Уточните наличие тройника DN160/110'
    )

    const afterReset = await repo.reset()
    expect(afterReset.scenarioId).toBe('matching_unpaid')
    expect(afterReset.userComments).toHaveLength(0)
    expect(afterReset.request.totalKopecks).toBe(13178600)
  })

  it('recovers cleanly from corrupted JSON in localStorage', async () => {
    localStorage.setItem(STORAGE_KEY, '{corrupted-json')
    const repo = new LocalStorageOrderRepository(localStorage)
    const recovered = await repo.loadState()

    expect(recovered.scenarioId).toBe('matching_unpaid')
    expect(recovered.request.number).toBe('853933')
  })

  it('falls back to in-memory persistence when Storage throws or is null', async () => {
    const throwingRepo = new LocalStorageOrderRepository(createThrowingStorage())
    const initial = await throwingRepo.loadState()
    expect(initial.scenarioId).toBe('matching_unpaid')

    const switched = await throwingRepo.selectScenario('completed_paid')
    expect(switched.scenarioId).toBe('completed_paid')

    const withComment = await throwingRepo.addComment('Проверка памяти')
    expect(withComment.userComments).toHaveLength(1)

    const reloaded = await throwingRepo.loadState()
    expect(reloaded.scenarioId).toBe('completed_paid')
    expect(reloaded.userComments).toHaveLength(1)

    const nullStorageRepo = new LocalStorageOrderRepository(null)
    const nullInitial = await nullStorageRepo.loadState()
    expect(nullInitial.request.number).toBe('853933')
  })
})
