'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { initTelegramWebApp } from '@/lib/telegram'
import { MenuData, MenuItem, OptionGroup } from '@/types'
import { useCart } from '@/context/CartContext'
import { formatPrice, calculateItemPrice } from '@/lib/cart'
import { colors, gradients, commonStyles, effects } from '@/lib/theme'

export default function MenuItemPage() {
  const router = useRouter()
  const params = useParams()
  const itemId = parseInt(params.id as string)
  const { addToCart } = useCart()
  
  const [menuData, setMenuData] = useState<MenuData | null>(null)
  const [menuItem, setMenuItem] = useState<MenuItem | null>(null)
  const [selectedOptions, setSelectedOptions] = useState<{ [groupId: string]: string[] }>({})
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    initTelegramWebApp()
    
    fetch('/mainmenu.json')
      .then(res => res.json())
      .then(data => {
        setMenuData(data)
        const item = data.categories
          .flatMap((cat: any) => cat.items)
          .find((item: MenuItem) => item.id === itemId)
        if (item) {
          setMenuItem(item)
          // Инициализируем пустые массивы для каждой группы опций
          const initialOptions: { [groupId: string]: string[] } = {}
          if (item.optionGroups) {
            item.optionGroups.forEach((group: OptionGroup) => {
              initialOptions[group.id] = []
            })
          }
          setSelectedOptions(initialOptions)
        }
      })
      .catch(err => console.error('Failed to load menu:', err))
  }, [itemId])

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
    if (menuItem) {
      for (let i = 0; i < quantity; i++) {
        addToCart(menuItem, selectedOptions)
      }
      router.push('/client/menu')
    }
  }

  if (!menuItem) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: gradients.bg }}>
        <p style={{ color: colors.text }}>Загрузка...</p>
      </div>
    )
  }

  const currentPrice = calculateItemPrice(menuItem, selectedOptions)
  const totalPrice = currentPrice * quantity

  return (
    <div className="min-h-screen pb-24" style={{ background: gradients.bg }}>
      <div className="sticky top-0 px-4 py-3 flex items-center justify-between z-10" style={{ background: colors.surface, borderBottom: `1px solid ${colors.border}` }}>
        <button
          onClick={() => router.back()}
          className="text-lg"
          style={{ color: colors.primary }}
          aria-label="Назад"
        >
          ← Назад
        </button>
        <h1 className="text-lg font-semibold" style={{ color: colors.textStrong }}>{menuItem.name}</h1>
        <div className="w-10"></div>
      </div>

      <div className="px-4 py-4">
        <div className="mb-4">
          <p className="text-2xl font-bold" style={{ color: colors.primary }}>{formatPrice(currentPrice, menuItem.currency)}</p>
          {menuItem.base && (
            <p className="text-sm mt-1" style={{ color: colors.text }}>{menuItem.base}</p>
          )}
          {menuItem.size && (
            <p className="text-sm mt-1" style={{ color: colors.text }}>Размер: {menuItem.size}</p>
          )}
        </div>

        {menuItem.optionGroups && menuItem.optionGroups.map((group: OptionGroup) => (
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
                          +{formatPrice(option.priceDelta, menuItem.currency)}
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
          <h3 className="text-lg font-semibold mb-2" style={{ color: colors.textStrong }}>Количество</h3>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
              style={{ border: `2px solid ${colors.border}`, color: colors.text }}
              aria-label="Уменьшить количество"
            >
              −
            </button>
            <span className="text-xl font-semibold w-12 text-center" style={{ color: colors.textStrong }}>{quantity}</span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
              style={{ border: `2px solid ${colors.border}`, color: colors.text }}
              aria-label="Увеличить количество"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 px-4 py-4" style={{ background: colors.surface, borderTop: `1px solid ${colors.border}` }}>
        <div className="flex items-center justify-between mb-3">
          <span style={{ color: colors.text }}>Итого:</span>
          <span className="text-2xl font-bold" style={{ color: colors.primary }}>{formatPrice(totalPrice, menuItem.currency)}</span>
        </div>
        <button
          onClick={handleAddToCart}
          className="w-full py-3 rounded-lg font-semibold text-lg"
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
  )
}

