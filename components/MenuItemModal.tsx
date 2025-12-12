'use client'

import { useState, useEffect } from 'react'
import { MenuItem, OptionGroup } from '@/types'
import { useCart } from '@/context/CartContext'
import { formatPrice, calculateItemPrice } from '@/lib/cart'
import { colors, commonStyles, effects, gradients } from '@/lib/theme'

interface MenuItemModalProps {
  item: MenuItem | null
  isOpen: boolean
  onClose: () => void
}

const MenuItemModal = ({ item, isOpen, onClose }: MenuItemModalProps) => {
  const { addToCart } = useCart()
  const [selectedOptions, setSelectedOptions] = useState<{ [groupId: string]: string[] }>({})
  const [quantity, setQuantity] = useState(1)
  const [comment, setComment] = useState('')

  useEffect(() => {
    if (item && item.optionGroups) {
      const initialOptions: { [groupId: string]: string[] } = {}
      item.optionGroups.forEach((group: OptionGroup) => {
        initialOptions[group.id] = []
      })
      setSelectedOptions(initialOptions)
    }
    setQuantity(1)
    setComment('')
  }, [item])

  const handleOptionToggle = (groupId: string, optionId: string, maxSelections: number) => {
    setSelectedOptions(prev => {
      const current = prev[groupId] || []
      const index = current.indexOf(optionId)
      
      if (index >= 0) {
        return { ...prev, [groupId]: current.filter(id => id !== optionId) }
      } else {
        if (current.length < maxSelections) {
          return { ...prev, [groupId]: [...current, optionId] }
        }
        return prev
      }
    })
  }

  const handleAddToCart = () => {
    if (item) {
      for (let i = 0; i < quantity; i++) {
        addToCart(item, selectedOptions)
      }
      onClose()
    }
  }

  if (!isOpen || !item) {
    return null
  }

  const currentPrice = calculateItemPrice(item, selectedOptions)
  const totalPrice = currentPrice * quantity

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-50"
        style={{ background: effects.overlayDark }}
        onClick={onClose}
        aria-label="Закрыть модальное окно"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            onClose()
          }
        }}
      />
      
      {/* Modal */}
      <div className="fixed bottom-0 left-0 right-0 rounded-t-2xl z-50 max-h-[90vh] overflow-y-auto" style={{ background: colors.surface }}>
        <div className="sticky top-0 px-4 py-3 flex items-center justify-between" style={{ background: colors.surface, borderBottom: `1px solid ${colors.border}` }}>
          <h2 className="text-lg font-semibold" style={{ color: colors.textStrong }}>{item.name}</h2>
          <button
            onClick={onClose}
            className="text-2xl font-bold w-8 h-8 flex items-center justify-center"
            style={{ color: colors.text }}
            aria-label="Закрыть"
          >
            ×
          </button>
        </div>

        <div className="px-4 py-4">
          <div className="mb-4">
            <p className="text-2xl font-bold" style={{ color: colors.primary }}>{formatPrice(currentPrice, item.currency)}</p>
            {item.base && (
              <p className="text-sm mt-1" style={{ color: colors.text }}>{item.base}</p>
            )}
            {item.size && (
              <p className="text-sm mt-1" style={{ color: colors.text }}>Размер: {item.size}</p>
            )}
          </div>

          {item.optionGroups && item.optionGroups.map((group: OptionGroup) => (
            <div key={group.id} className="mb-6">
              <h3 className="text-lg font-semibold mb-2" style={{ color: colors.textStrong }}>
                {group.name}
                {group.maxSelections > 0 && (
                  <span className="text-sm font-normal ml-2" style={{ color: colors.text }}>
                    (до {group.maxSelections})
                  </span>
                )}
              </h3>
              <div className="space-y-2">
                {group.options.map((option) => {
                  const isSelected = selectedOptions[group.id]?.includes(option.id)
                  return (
                    <button
                      key={option.id}
                      onClick={() => handleOptionToggle(group.id, option.id, group.maxSelections)}
                      className="w-full text-left px-4 py-3 rounded-lg transition-colors"
                      style={isSelected ? commonStyles.selectedOption : commonStyles.unselectedOption}
                    >
                      <div className="flex items-center justify-between">
                        <span style={{ color: isSelected ? colors.textStrong : colors.text, fontWeight: isSelected ? 500 : 400 }}>{option.name}</span>
                        {option.priceDelta > 0 && (
                          <span className="font-medium" style={{ color: colors.primary }}>
                            +{formatPrice(option.priceDelta, item.currency)}
                          </span>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}

          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-2" style={{ color: colors.textStrong }}>Комментарий</h3>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Добавьте комментарий к заказу..."
              className="w-full px-4 py-3 rounded-lg resize-none focus:outline-none"
              style={commonStyles.input}
              rows={3}
            />
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-2" style={{ color: colors.textStrong }}>Количество</h3>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 rounded-full flex items-center justify-center text-xl hover:opacity-80 transition-opacity"
                style={{ border: `2px solid ${colors.border}`, color: colors.text }}
                aria-label="Уменьшить количество"
              >
                −
              </button>
              <span className="text-xl font-semibold w-12 text-center" style={{ color: colors.textStrong }}>{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 rounded-full flex items-center justify-center text-xl hover:opacity-80 transition-opacity"
                style={{ border: `2px solid ${colors.border}`, color: colors.text }}
                aria-label="Увеличить количество"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 px-4 py-4" style={{ background: colors.surface, borderTop: `1px solid ${colors.border}` }}>
          <div className="flex items-center justify-between mb-3">
            <span style={{ color: colors.text }}>Итого:</span>
            <span className="text-2xl font-bold" style={{ color: colors.primary }}>{formatPrice(totalPrice, item.currency)}</span>
          </div>
          <button
            onClick={handleAddToCart}
            className="w-full py-3 rounded-lg font-semibold text-lg hover:opacity-90 transition-opacity"
            style={{ 
              background: gradients.primary, 
              color: colors.bg,
              boxShadow: effects.primaryGlow
            }}
          >
            Добавить в корзину
          </button>
        </div>
      </div>
    </>
  )
}

export default MenuItemModal

