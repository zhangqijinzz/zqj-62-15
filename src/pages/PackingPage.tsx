import { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Package,
  RotateCcw,
  Clock,
  CheckCircle2,
  X,
  Eye,
  Move,
  Trash2,
  Edit3,
  Save,
} from 'lucide-react'
import PageWrapper from '@/components/PageWrapper'
import Tape from '@/components/Tape'
import { useAppStore } from '@/store/useAppStore'
import { packingItemTemplates, sizeToCapacity, MAX_CAPACITY } from '@/data/packingItems'
import type { PackedItem, PackingItemTemplate, ItemSize } from '@/types'

const GRID_SIZE = 6
const sizeMap: Record<ItemSize, { w: number; h: number }> = {
  small: { w: 1, h: 1 },
  medium: { w: 2, h: 1 },
  large: { w: 2, h: 2 },
}

const sizeLabel: Record<ItemSize, string> = {
  small: '小',
  medium: '中',
  large: '大',
}

type ActionMode = null | 'view' | 'move' | 'edit'

export default function PackingPage() {
  const [grid, setGrid] = useState<(PackedItem | null)[][]>(
    Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null)),
  )
  const [selectedItem, setSelectedItem] = useState<PackingItemTemplate | null>(null)
  const [currentMemory, setCurrentMemory] = useState<{ itemName: string; story: string; emoji: string } | null>(null)
  const [showSuccess, setShowSuccess] = useState(false)

  const [menuPosition, setMenuPosition] = useState<{ x: number; y: number } | null>(null)
  const [menuItem, setMenuItem] = useState<PackedItem | null>(null)

  const [moveItem, setMoveItem] = useState<PackedItem | null>(null)
  const [dragOverCell, setDragOverCell] = useState<{ x: number; y: number } | null>(null)

  const [editingItem, setEditingItem] = useState<PackedItem | null>(null)
  const [editingStory, setEditingStory] = useState('')

  const movingRecords = useAppStore((state) => state.movingRecords)
  const addMovingRecord = useAppStore((state) => state.addMovingRecord)

  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuPosition(null)
        setMenuItem(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const packedItems = useMemo(
    () => {
      const seen = new Set<string>()
      return grid.flat().filter((i): i is PackedItem => {
        if (i === null) return false
        if (seen.has(i.id)) return false
        seen.add(i.id)
        return true
      })
    },
    [grid],
  )

  const usedCapacity = packedItems.reduce((sum, item) => {
    const cap = item.capacity ?? sizeToCapacity[item.size] ?? 1
    return sum + cap
  }, 0)

  const remainingCapacity = MAX_CAPACITY - usedCapacity
  const capacityPercent = Math.round((usedCapacity / MAX_CAPACITY) * 100)

  const availableItems = useMemo(() => {
    const usedIds = new Set(packedItems.map((i) => i.templateId))
    return packingItemTemplates.filter((t) => !usedIds.has(t.id))
  }, [packedItems])

  const canPlace = useCallback(
    (
      template: PackingItemTemplate | PackedItem,
      startX: number,
      startY: number,
      excludeItemId?: string,
    ): boolean => {
      const size = 'size' in template ? template.size : (template as PackedItem).size
      const { w, h } = sizeMap[size]
      if (startX + w > GRID_SIZE || startY + h > GRID_SIZE) return false
      for (let y = startY; y < startY + h; y++) {
        for (let x = startX; x < startX + w; x++) {
          const cell = grid[y][x]
          if (cell !== null && cell.id !== excludeItemId) return false
        }
      }
      return true
    },
    [grid],
  )

  const canPlaceWithCapacity = useCallback(
    (template: PackingItemTemplate): boolean => {
      return remainingCapacity >= template.capacity
    },
    [remainingCapacity],
  )

  const clearItemFromGrid = useCallback((itemId: string, currentGrid: (PackedItem | null)[][]): (PackedItem | null)[][] => {
    return currentGrid.map((row) =>
      row.map((cell) => (cell && cell.id === itemId ? null : cell)),
    )
  }, [])

  const placeItemInGrid = useCallback(
    (item: PackedItem, startX: number, startY: number, currentGrid: (PackedItem | null)[][]): (PackedItem | null)[][] => {
      const { w, h } = sizeMap[item.size]
      const newGrid = currentGrid.map((row) => [...row])
      const updatedItem = { ...item, gridX: startX, gridY: startY }
      for (let yy = startY; yy < startY + h; yy++) {
        for (let xx = startX; xx < startX + w; xx++) {
          newGrid[yy][xx] = updatedItem
        }
      }
      return newGrid
    },
    [],
  )

  const handleCellClick = useCallback(
    (x: number, y: number, e: React.MouseEvent) => {
      if (moveItem) {
        if (canPlace(moveItem, x, y, moveItem.id)) {
          let newGrid = clearItemFromGrid(moveItem.id, grid)
          newGrid = placeItemInGrid(moveItem, x, y, newGrid)
          setGrid(newGrid)
        }
        setMoveItem(null)
        setDragOverCell(null)
        return
      }

      if (selectedItem) {
        if (!canPlace(selectedItem, x, y)) return
        if (!canPlaceWithCapacity(selectedItem)) return

        const { w, h } = sizeMap[selectedItem.size]
        const memory = selectedItem.memoryPrompts[
          Math.floor(Math.random() * selectedItem.memoryPrompts.length)
        ]

        const newItem: PackedItem = {
          id: `packed-${Date.now()}`,
          templateId: selectedItem.id,
          name: selectedItem.name,
          category: selectedItem.category,
          size: selectedItem.size,
          memoryStory: memory,
          emoji: selectedItem.emoji,
          gridX: x,
          gridY: y,
          capacity: selectedItem.capacity,
        }

        const newGrid = placeItemInGrid(newItem, x, y, grid)
        setGrid(newGrid)
        setSelectedItem(null)
        setCurrentMemory({
          itemName: selectedItem.name,
          story: memory,
          emoji: selectedItem.emoji,
        })
      } else {
        const item = grid[y][x]
        if (item) {
          const isTopLeft = item.gridX === x && item.gridY === y
          if (isTopLeft) {
            setMenuItem(item)
            const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
            setMenuPosition({
              x: rect.left + rect.width / 2,
              y: rect.bottom + 8,
            })
          }
        }
      }
    },
    [selectedItem, moveItem, grid, canPlace, canPlaceWithCapacity, clearItemFromGrid, placeItemInGrid],
  )

  const handleReset = () => {
    setGrid(Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null)))
    setSelectedItem(null)
    setCurrentMemory(null)
    setShowSuccess(false)
    setMenuPosition(null)
    setMenuItem(null)
    setMoveItem(null)
    setEditingItem(null)
  }

  const handleFinish = () => {
    if (packedItems.length < 3) return
    const record = {
      id: `move-${Date.now()}`,
      fromAddress: '上一个城中村',
      toAddress: '下一个城中村',
      moveDate: new Date().toISOString().split('T')[0],
      description: `这次打包了 ${packedItems.length} 件充满回忆的物品`,
      items: packedItems,
      totalCapacity: usedCapacity,
    }
    addMovingRecord(record)
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 3000)
  }

  const handleViewMemory = () => {
    if (menuItem) {
      setCurrentMemory({
        itemName: menuItem.name,
        story: menuItem.memoryStory,
        emoji: menuItem.emoji,
      })
    }
    setMenuPosition(null)
    setMenuItem(null)
  }

  const handleStartMove = () => {
    if (menuItem) {
      setMoveItem(menuItem)
    }
    setMenuPosition(null)
    setMenuItem(null)
  }

  const handleRemoveItem = () => {
    if (menuItem) {
      const newGrid = clearItemFromGrid(menuItem.id, grid)
      setGrid(newGrid)
    }
    setMenuPosition(null)
    setMenuItem(null)
  }

  const handleStartEdit = () => {
    if (menuItem) {
      setEditingItem(menuItem)
      setEditingStory(menuItem.memoryStory)
    }
    setMenuPosition(null)
    setMenuItem(null)
  }

  const handleSaveEdit = () => {
    if (editingItem && editingStory.trim()) {
      const updatedItem = { ...editingItem, memoryStory: editingStory.trim() }
      const newGrid = grid.map((row) =>
        row.map((cell) => (cell && cell.id === editingItem.id ? updatedItem : cell)),
      )
      setGrid(newGrid)
      setCurrentMemory({
        itemName: updatedItem.name,
        story: updatedItem.memoryStory,
        emoji: updatedItem.emoji,
      })
    }
    setEditingItem(null)
    setEditingStory('')
  }

  const handleCancelEdit = () => {
    setEditingItem(null)
    setEditingStory('')
  }

  const handleCellDragOver = (x: number, y: number) => {
    if (moveItem) {
      setDragOverCell({ x, y })
    }
  }

  return (
    <PageWrapper>
      <motion.div
        className="text-center mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="handwritten text-4xl md:text-6xl text-ink-black mb-3">
          📦 搬家打包游戏
        </h1>
        <p className="text-ink-black/60 max-w-lg mx-auto">
          在有限的纸箱空间里，选择你最想带走的记忆
        </p>
        {movingRecords.length > 0 && (
          <Link
            to="/packing/timeline"
            className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-white border-3 border-ink-black font-bold text-ink-black"
            style={{ boxShadow: '3px 3px 0 #1A1A1A' }}
          >
            <Clock size={18} />
            我的搬家时间线 ({movingRecords.length})
          </Link>
        )}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3">
          <div className="relative">
            <div
              className="relative bg-earth-brown/20 sticker-border p-4"
              style={{
                backgroundImage: `
                  repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(139,90,43,0.1) 10px, rgba(139,90,43,0.1) 20px)
                `,
              }}
            >
              <Tape color="yellow" rotate={-5} width={90} className="top-0 left-8" />
              <Tape color="orange" rotate={4} width={80} className="top-0 right-8" />

              <div className="pt-4 mb-4 flex items-center justify-between">
                <h3 className="handwritten text-2xl text-ink-black">搬家纸箱</h3>
                <div className="flex items-center gap-2">
                  <div className="w-32 h-4 bg-white border-2 border-ink-black overflow-hidden">
                    <motion.div
                      className={`h-full transition-colors ${
                        capacityPercent >= 90
                          ? 'bg-neon-pink'
                          : capacityPercent >= 70
                            ? 'bg-neon-orange'
                            : 'bg-alley-green'
                      }`}
                      initial={{ width: 0 }}
                      animate={{ width: `${capacityPercent}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <span className={`text-sm font-bold ${usedCapacity > MAX_CAPACITY ? 'text-neon-pink' : 'text-ink-black'}`}>
                    {usedCapacity}/{MAX_CAPACITY}
                  </span>
                </div>
              </div>

              {moveItem && (
                <motion.div
                  className="mb-3 px-3 py-2 bg-electric-teal/20 border-2 border-electric-teal text-center text-sm font-bold text-ink-black"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  🎯 移动模式：点击「{moveItem.name}」的新位置放置，再次点击物品取消
                </motion.div>
              )}

              <div className="relative aspect-square max-w-md mx-auto bg-wall-cream border-3 border-ink-black p-2">
                <div className="grid grid-cols-6 gap-0.5 w-full h-full">
                  {grid.map((row, y) =>
                    row.map((cell, x) => {
                      const isTopLeft =
                        cell && cell.gridX === x && cell.gridY === y
                      const { w, h } = cell
                        ? sizeMap[cell.size]
                        : { w: 1, h: 1 }
                      const canPlaceHere =
                        selectedItem && canPlace(selectedItem, x, y)
                      const canPlaceMove =
                        moveItem && canPlace(moveItem, x, y, moveItem.id)
                      const isDragOver =
                        dragOverCell && dragOverCell.x === x && dragOverCell.y === y
                      const isMoveItemCell =
                        moveItem && cell && cell.id === moveItem.id

                      return (
                        <motion.div
                          key={`${x}-${y}`}
                          className={`relative border border-earth-brown/30 transition-colors cursor-pointer ${
                            canPlaceHere && canPlaceWithCapacity(selectedItem!)
                              ? 'bg-neon-orange/30 hover:bg-neon-orange/50'
                              : canPlaceHere && !canPlaceWithCapacity(selectedItem!)
                                ? 'bg-neon-pink/20 cursor-not-allowed'
                                : canPlaceMove
                                  ? isDragOver
                                    ? 'bg-electric-teal/50'
                                    : 'bg-electric-teal/20 hover:bg-electric-teal/40'
                                  : selectedItem
                                    ? 'bg-white/50 hover:bg-neon-pink/20'
                                    : moveItem
                                      ? isMoveItemCell
                                        ? 'bg-neon-orange/40'
                                        : 'bg-white/50'
                                      : 'bg-white/30 hover:bg-white/60'
                          }`}
                          onClick={(e) => handleCellClick(x, y, e)}
                          onMouseEnter={() => handleCellDragOver(x, y)}
                          whileTap={{ scale: 0.95 }}
                        >
                          {isTopLeft && (
                            <motion.div
                              className={`absolute inset-0 ${
                                cell.size === 'large'
                                  ? 'bg-electric-teal'
                                  : cell.size === 'medium'
                                    ? 'bg-neon-pink'
                                    : 'bg-neon-orange'
                              } border-2 border-ink-black flex items-center justify-center overflow-hidden z-10 ${
                                moveItem && cell.id === moveItem.id
                                  ? 'ring-4 ring-electric-teal ring-offset-2'
                                  : ''
                              }`}
                              style={{
                                width: `${w * 100}%`,
                                height: `${h * 100}%`,
                                boxShadow: '2px 2px 0 rgba(0,0,0,0.2)',
                              }}
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ type: 'spring', stiffness: 300 }}
                            >
                              <span className="text-2xl md:text-3xl">{cell.emoji}</span>
                            </motion.div>
                          )}
                        </motion.div>
                      )
                    }),
                  )}
                </div>
              </div>

              <AnimatePresence>
                {menuPosition && menuItem && (
                  <motion.div
                    ref={menuRef}
                    className="fixed z-50 bg-white border-3 border-ink-black shadow-lg"
                    style={{
                      left: menuPosition.x,
                      top: menuPosition.y,
                      transform: 'translateX(-50%)',
                      boxShadow: '4px 4px 0 #1A1A1A',
                    }}
                    initial={{ opacity: 0, scale: 0.9, y: -5 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                  >
                    <div className="flex flex-col min-w-[160px]">
                      <button
                        className="flex items-center gap-2 px-4 py-2 text-left hover:bg-wall-cream text-sm border-b border-ink-black/10"
                        onClick={handleViewMemory}
                      >
                        <Eye size={16} /> 查看记忆
                      </button>
                      <button
                        className="flex items-center gap-2 px-4 py-2 text-left hover:bg-wall-cream text-sm border-b border-ink-black/10"
                        onClick={handleStartMove}
                      >
                        <Move size={16} /> 移动位置
                      </button>
                      <button
                        className="flex items-center gap-2 px-4 py-2 text-left hover:bg-wall-cream text-sm border-b border-ink-black/10"
                        onClick={handleStartEdit}
                      >
                        <Edit3 size={16} /> 修改记忆故事
                      </button>
                      <button
                        className="flex items-center gap-2 px-4 py-2 text-left hover:bg-neon-pink/20 text-sm text-neon-pink"
                        onClick={handleRemoveItem}
                      >
                        <Trash2 size={16} /> 移出纸箱
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <motion.button
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white border-3 border-ink-black font-bold text-ink-black"
                  style={{ boxShadow: '3px 3px 0 #1A1A1A' }}
                  onClick={handleReset}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <RotateCcw size={18} />
                  重新打包
                </motion.button>
                <AnimatePresence>
                  {packedItems.length >= 3 && !showSuccess && (
                    <motion.button
                      className="sticker-btn bg-alley-green text-white inline-flex items-center gap-2"
                      onClick={handleFinish}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      whileHover={{ scale: 1.05 }}
                    >
                      <CheckCircle2 size={18} />
                      完成这次搬家
                    </motion.button>
                  )}
                  {showSuccess && (
                    <motion.div
                      className="inline-flex items-center gap-2 px-5 py-3 bg-alley-green text-white font-bold border-3 border-ink-black"
                      style={{ boxShadow: '4px 4px 0 #1A1A1A' }}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                    >
                      ✅ 已记录到搬家时间线！
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="relative bg-white sticker-border p-5">
            <Tape color="pink" rotate={-3} width={60} className="top-0 left-4" />
            <div className="pt-2 flex items-center justify-between mb-2">
              <h3 className="handwritten text-2xl text-ink-black">
                待打包物品 ({availableItems.length})
              </h3>
              <span className={`text-xs font-bold px-2 py-1 ${
                remainingCapacity < 0
                  ? 'bg-neon-pink/20 text-neon-pink'
                  : remainingCapacity === 0
                    ? 'bg-neon-orange/20 text-neon-orange'
                    : 'bg-alley-green/20 text-alley-green'
              }`}>
                剩余容量: {remainingCapacity}
              </span>
            </div>
            <p className="text-xs text-ink-black/50 mb-3">
              {selectedItem
                ? `已选「${selectedItem.name}」，点击纸箱空位放置`
                : moveItem
                  ? '移动模式：请点击纸箱中新位置'
                  : '点击物品选择，再点击纸箱放置；点击已放物品可操作'}
            </p>
            <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
              {availableItems.map((item) => {
                const isDisabled = !canPlaceWithCapacity(item)
                return (
                  <motion.button
                    key={item.id}
                    className={`relative p-3 border-3 border-ink-black text-left transition-all ${
                      selectedItem?.id === item.id
                        ? 'bg-neon-orange text-white'
                        : isDisabled
                          ? 'bg-gray-200 opacity-50 cursor-not-allowed'
                          : 'bg-wall-cream hover:bg-wall-cream/80'
                    }`}
                    style={{ boxShadow: isDisabled ? 'none' : '2px 2px 0 #1A1A1A' }}
                    onClick={() => {
                      if (isDisabled) return
                      setSelectedItem(selectedItem?.id === item.id ? null : item)
                      setMoveItem(null)
                    }}
                    whileHover={isDisabled ? {} : { y: -2 }}
                    whileTap={isDisabled ? {} : { scale: 0.95 }}
                    disabled={isDisabled}
                  >
                    <div className="flex items-start justify-between">
                      <div className="text-2xl mb-1">{item.emoji}</div>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 ${
                        isDisabled
                          ? 'bg-gray-300 text-gray-500'
                          : selectedItem?.id === item.id
                            ? 'bg-white/30 text-white'
                            : 'bg-neon-orange/20 text-neon-orange'
                      }`}>
                        +{item.capacity}
                      </span>
                    </div>
                    <div className={`text-xs font-bold truncate ${isDisabled ? 'line-through' : ''}`}>
                      {item.name}
                    </div>
                    <div className={`text-[10px] ${selectedItem?.id === item.id ? 'opacity-80' : 'opacity-70'}`}>
                      {sizeLabel[item.size]} · {item.category}
                    </div>
                    {isDisabled && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                        <span className="text-[10px] font-bold text-neon-pink bg-white px-2 py-0.5 border border-neon-pink">
                          容量不足
                        </span>
                      </div>
                    )}
                  </motion.button>
                )
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {editingItem && (
              <motion.div
                key="edit"
                className="relative bg-electric-teal/10 sticker-border p-5"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ type: 'spring' }}
              >
                <Tape color="teal" rotate={-3} width={55} className="top-0 left-4" />
                <button
                  className="absolute top-2 right-2 p-1"
                  onClick={handleCancelEdit}
                >
                  <X size={16} className="text-ink-black/50" />
                </button>
                <div className="pt-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="text-4xl">{editingItem.emoji}</div>
                    <h4 className="handwritten text-xl text-ink-black">
                      修改「{editingItem.name}」的记忆
                    </h4>
                  </div>
                  <textarea
                    value={editingStory}
                    onChange={(e) => setEditingStory(e.target.value)}
                    className="w-full h-32 p-3 bg-white border-2 border-ink-black text-sm resize-none focus:outline-none focus:border-electric-teal"
                    placeholder="写下你对这件物品的记忆..."
                  />
                  <div className="flex gap-2 mt-3">
                    <button
                      className="sticker-btn bg-alley-green text-white inline-flex items-center gap-1 text-sm"
                      onClick={handleSaveEdit}
                      disabled={!editingStory.trim()}
                    >
                      <Save size={14} /> 保存
                    </button>
                    <button
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border-2 border-ink-black text-sm font-bold"
                      onClick={handleCancelEdit}
                    >
                      取消
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {currentMemory && !editingItem && (
              <motion.div
                key="memory"
                className="relative bg-wall-cream sticker-border p-5"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ type: 'spring' }}
              >
                <Tape color="teal" rotate={3} width={55} className="top-0 right-4" />
                <button
                  className="absolute top-2 left-2 p-1"
                  onClick={() => setCurrentMemory(null)}
                >
                  <X size={16} className="text-ink-black/50" />
                </button>
                <div className="pt-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="text-4xl">{currentMemory.emoji}</div>
                    <h4 className="handwritten text-xl text-ink-black">
                      {currentMemory.itemName}
                    </h4>
                  </div>
                  <div className="relative bg-white/70 border-2 border-dashed border-ink-black/30 p-4">
                    <div className="absolute -top-2 left-4 bg-wall-cream px-2 text-xs text-ink-black/50">
                      📝 记忆故事
                    </div>
                    <p className="text-sm text-ink-black/80 leading-relaxed italic">
                      "{currentMemory.story}"
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative bg-neon-orange/10 sticker-border p-4">
            <Package size={18} className="inline-block text-neon-orange mr-2" />
            <span className="text-sm text-ink-black/70">
              已装入 <b className="text-ink-black">{packedItems.length}</b> 件物品
              （占用 <b className="text-ink-black">{usedCapacity}</b>/{MAX_CAPACITY} 容量）
              {packedItems.length < 3 && (
                <span className="text-neon-orange ml-2">
                  （至少装3件才能完成搬家）
                </span>
              )}
            </span>
          </div>
        </div>
      </div>
    </PageWrapper>
  )
}
