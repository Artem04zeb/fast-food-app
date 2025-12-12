'use client'

import { useRouter } from 'next/navigation'
import { useCart } from '@/context/CartContext'
import { formatPrice } from '@/lib/cart'
import { colors, gradients, effects } from '@/lib/theme'

const CartButton = () => {
  const router = useRouter()
  const { getTotalItems, getTotalPrice } = useCart()

  const totalItems = getTotalItems()
  const totalPrice = getTotalPrice()

  if (totalItems === 0) {
    return null
  }

  return (
    <button
      onClick={() => router.push('/client/cart')}
      className="fixed bottom-4 left-0 right-0 py-4 px-4 flex items-center justify-between z-50"
      style={{ 
        background: gradients.primary, 
        color: colors.bg,
        boxShadow: `${effects.primaryGlowSubtle}, 0 -4px 24px rgba(39,224,138,0.4)`
      }}
      aria-label="Перейти в корзину"
    >
      <div className="flex items-center gap-3">
        <div className="rounded-full w-8 h-8 flex items-center justify-center font-bold" style={{ background: colors.primaryDark, color: colors.textStrong }}>
          {totalItems}
        </div>
        <span className="font-semibold text-lg">Корзина</span>
      </div>
      <span className="font-bold text-lg">{formatPrice(totalPrice)}</span>
    </button>
  )
}

export default CartButton

