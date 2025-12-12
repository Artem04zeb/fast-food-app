'use client'

import { CartItem as CartItemType } from '@/types'
import { useCart } from '@/context/CartContext'
import { formatPrice } from '@/lib/cart'
import { colors, commonStyles } from '@/lib/theme'

interface CartItemProps {
  cartItem: CartItemType
  onClick?: () => void
}

const CartItem = ({ cartItem, onClick }: CartItemProps) => {
  const { updateQuantity, removeFromCart } = useCart()

  const getOptionsKey = (selectedOptions: { [groupId: string]: string[] }): string => {
    return Object.keys(selectedOptions)
      .sort()
      .map(key => `${key}:${selectedOptions[key].sort().join(',')}`)
      .join('|')
  }

  const handleDecrease = () => {
    const optionsKey = getOptionsKey(cartItem.selectedOptions)
    updateQuantity(cartItem.menuItem.id, optionsKey, cartItem.quantity - 1)
  }

  const handleIncrease = () => {
    const optionsKey = getOptionsKey(cartItem.selectedOptions)
    updateQuantity(cartItem.menuItem.id, optionsKey, cartItem.quantity + 1)
  }

  const handleRemove = () => {
    const optionsKey = getOptionsKey(cartItem.selectedOptions)
    removeFromCart(cartItem.menuItem.id, optionsKey)
  }

  const hasSelectedOptions = Object.values(cartItem.selectedOptions).some(
    options => options.length > 0
  )

  const CardWrapper = onClick ? 'button' : 'div'
  
  return (
    <CardWrapper
      {...(onClick ? { onClick, type: 'button' as const } : {})}
      className={`rounded-lg p-4 w-full text-left ${onClick ? 'hover:opacity-90 transition-opacity cursor-pointer' : ''}`}
      style={commonStyles.card}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <h3 className="font-semibold text-lg" style={{ color: colors.textStrong }}>{cartItem.menuItem.name}</h3>
          {hasSelectedOptions && (
            <div className="mt-1 text-sm" style={{ color: colors.text }}>
              {Object.entries(cartItem.selectedOptions).map(([groupId, optionIds]) => {
                if (optionIds.length === 0) return null
                
                // Находим группу опций
                const optionGroup = cartItem.menuItem.optionGroups?.find(g => g.id === groupId)
                if (!optionGroup) return null
                
                // Получаем названия выбранных опций
                const selectedOptionNames = optionIds
                  .map(optionId => {
                    const option = optionGroup.options.find(opt => opt.id === optionId)
                    return option?.name
                  })
                  .filter(Boolean)
                
                if (selectedOptionNames.length === 0) return null
                
                return (
                  <div key={groupId} className="text-xs">
                    {selectedOptionNames.join(', ')}
                  </div>
                )
              })}
            </div>
          )}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation()
            handleRemove()
          }}
          className="text-xl ml-2"
          style={{ color: colors.danger }}
          aria-label="Удалить из корзины"
        >
          ×
        </button>
      </div>

      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation()
              handleDecrease()
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center text-lg"
            style={{ border: `2px solid ${colors.border}`, color: colors.text }}
            aria-label="Уменьшить количество"
          >
            −
          </button>
          <span className="font-semibold w-8 text-center" style={{ color: colors.textStrong }}>{cartItem.quantity}</span>
          <button
            onClick={(e) => {
              e.stopPropagation()
              handleIncrease()
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center text-lg"
            style={{ border: `2px solid ${colors.border}`, color: colors.text }}
            aria-label="Увеличить количество"
          >
            +
          </button>
        </div>
        <span className="font-bold text-lg" style={{ color: colors.primary }}>
          {formatPrice(cartItem.totalPrice * cartItem.quantity, cartItem.menuItem.currency)}
        </span>
      </div>
    </CardWrapper>
  )
}

export default CartItem

