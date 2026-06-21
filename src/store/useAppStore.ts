import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  StreetArchive,
  MovingRecord,
  CityStory,
  IdentityCard,
  UserProfile,
  PackedItem,
} from '@/types'
import { cityStories as initialCityStories } from '@/data/cityStories'
import { sizeToCapacity } from '@/data/packingItems'

const migratePackedItem = (item: any): PackedItem => {
  if (item.capacity !== undefined) return item
  return {
    ...item,
    capacity: sizeToCapacity[item.size] ?? 1,
  }
}

const migrateMovingRecord = (record: any): MovingRecord => {
  const migratedItems = record.items.map(migratePackedItem)
  if (record.totalCapacity !== undefined) {
    return { ...record, items: migratedItems }
  }
  const totalCapacity = migratedItems.reduce(
    (sum: number, item: PackedItem) => sum + (item.capacity ?? 1),
    0,
  )
  return {
    ...record,
    items: migratedItems,
    totalCapacity,
  }
}

const migrateCurrentPackingItems = (items: any[]): PackedItem[] => {
  if (!items || items.length === 0) return []
  return items.map(migratePackedItem)
}

interface AppState {
  profile: UserProfile
  archives: StreetArchive[]
  movingRecords: MovingRecord[]
  currentPackingItems: PackedItem[]
  cityStories: CityStory[]
  identityCards: IdentityCard[]
  setProfile: (profile: UserProfile) => void
  addArchive: (archive: StreetArchive) => void
  removeArchive: (id: string) => void
  addMovingRecord: (record: MovingRecord) => void
  setCurrentPackingItems: (items: PackedItem[]) => void
  unlockStory: (storyId: string) => void
  addIdentityCard: (card: IdentityCard) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      profile: {
        nickname: '流动少年',
        avatar: '🧑',
      },
      archives: [],
      movingRecords: [],
      currentPackingItems: [],
      cityStories: initialCityStories,
      identityCards: [],
      setProfile: (profile) => set({ profile }),
      addArchive: (archive) =>
        set((state) => ({ archives: [archive, ...state.archives] })),
      removeArchive: (id) =>
        set((state) => ({ archives: state.archives.filter((a) => a.id !== id) })),
      addMovingRecord: (record) =>
        set((state) => ({ movingRecords: [record, ...state.movingRecords] })),
      setCurrentPackingItems: (items) => set({ currentPackingItems: items }),
      unlockStory: (storyId) =>
        set((state) => ({
          cityStories: state.cityStories.map((s) =>
            s.id === storyId ? { ...s, unlocked: true } : s,
          ),
        })),
      addIdentityCard: (card) =>
        set((state) => ({ identityCards: [card, ...state.identityCards] })),
    }),
    {
      name: 'street-museum-storage',
      migrate: (persistedState: any, version: number) => {
        if (!persistedState) return persistedState
        const state = persistedState as any
        if (state.movingRecords && Array.isArray(state.movingRecords)) {
          state.movingRecords = state.movingRecords.map(migrateMovingRecord)
        }
        if (state.currentPackingItems && Array.isArray(state.currentPackingItems)) {
          state.currentPackingItems = migrateCurrentPackingItems(state.currentPackingItems)
        }
        return state
      },
    },
  ),
)
