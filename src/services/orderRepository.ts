import { parseOrderRequest } from '../data/datasetAdapter'
import { buildScenarioOrder } from '../data/scenarioPresets'
import type {
  CabinetPersistedState,
  OrderComment,
  ScenarioId
} from '../domain/orderTypes'
import { cabinetPersistedStateSchema } from '../domain/schemas'

export const STORAGE_KEY = 'buyer-cabinet:request:v1'

export interface OrderRepository {
  loadState(): Promise<CabinetPersistedState>
  selectScenario(scenarioId: ScenarioId): Promise<CabinetPersistedState>
  addComment(body: string): Promise<CabinetPersistedState>
  reset(): Promise<CabinetPersistedState>
}

function getDefaultBrowserStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage
    }
  } catch {
    return null
  }
  return null
}

function cloneState(state: CabinetPersistedState): CabinetPersistedState {
  return structuredClone(state)
}

function createInitialState(
  scenarioId: ScenarioId = 'matching_unpaid',
  userComments: OrderComment[] = []
): CabinetPersistedState {
  const baseRequest = buildScenarioOrder(scenarioId)
  const mergedComments = [...baseRequest.comments, ...userComments]
  return {
    version: 1,
    scenarioId,
    request: parseOrderRequest({
      ...baseRequest,
      comments: mergedComments
    }),
    userComments: structuredClone(userComments)
  }
}

export class LocalStorageOrderRepository implements OrderRepository {
  private readonly storage: Storage | null
  private memoryState: CabinetPersistedState | null = null

  constructor(storage?: Storage | null) {
    this.storage = storage === undefined ? getDefaultBrowserStorage() : storage
  }

  private readPersisted(): CabinetPersistedState | null {
    if (!this.storage) {
      return this.memoryState ? cloneState(this.memoryState) : null
    }

    let raw: string | null
    try {
      raw = this.storage.getItem(STORAGE_KEY)
    } catch {
      return this.memoryState ? cloneState(this.memoryState) : null
    }

    if (!raw) {
      return this.memoryState ? cloneState(this.memoryState) : null
    }

    try {
      const decoded: unknown = JSON.parse(raw)
      const parsed = cabinetPersistedStateSchema.safeParse(decoded)
      if (!parsed.success) {
        return null
      }

      return cloneState(parsed.data)
    } catch {
      return null
    }
  }

  private writePersisted(state: CabinetPersistedState): void {
    this.memoryState = cloneState(state)

    if (!this.storage) {
      return
    }

    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Storage may throw in private browsing or quota exceeded; memoryState remains active.
    }
  }

  async loadState(): Promise<CabinetPersistedState> {
    const existing = this.readPersisted()
    if (existing) {
      this.memoryState = cloneState(existing)
      return existing
    }

    const fresh = createInitialState('matching_unpaid', [])
    this.writePersisted(fresh)
    return cloneState(fresh)
  }

  async selectScenario(scenarioId: ScenarioId): Promise<CabinetPersistedState> {
    const current = this.readPersisted()
    const userComments = current ? current.userComments : []
    const nextState = createInitialState(scenarioId, userComments)
    this.writePersisted(nextState)
    return cloneState(nextState)
  }

  async addComment(body: string): Promise<CabinetPersistedState> {
    const trimmed = body.trim()
    if (trimmed.length === 0) {
      throw new Error('Comment body cannot be empty')
    }

    const current = await this.loadState()
    const commentId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `cmt-buyer-${crypto.randomUUID()}`
        : `cmt-buyer-${Date.now()}-${current.userComments.length + 1}`

    const newComment: OrderComment = {
      id: commentId,
      authorRole: 'buyer',
      authorNameRu: 'Вы (покупатель)',
      authorNameEn: 'You (Buyer)',
      createdAt: new Date().toISOString(),
      body: trimmed
    }

    const nextUserComments = [...current.userComments, newComment]
    const nextState = createInitialState(current.scenarioId, nextUserComments)
    this.writePersisted(nextState)
    return cloneState(nextState)
  }

  async reset(): Promise<CabinetPersistedState> {
    this.memoryState = null
    if (this.storage) {
      try {
        this.storage.removeItem(STORAGE_KEY)
      } catch {
        // Ignore storage errors on reset; in-memory state is already cleared.
      }
    }

    const fresh = createInitialState('matching_unpaid', [])
    this.writePersisted(fresh)
    return cloneState(fresh)
  }
}
