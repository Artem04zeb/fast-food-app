'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { initTelegramWebApp } from '@/lib/telegram'
import { MenuData, Category, MenuItem } from '@/types'
import { useCart } from '@/context/CartContext'
import MenuCategory from '@/components/MenuCategory'
import ActiveOrders from '@/components/ActiveOrders'
import RestaurantHeader from '@/components/RestaurantHeader'
import CartButton from '@/components/CartButton'
import MenuItemModal from '@/components/MenuItemModal'
import { colors, gradients, commonStyles, effects } from '@/lib/theme'

export default function MenuPage() {
  const router = useRouter()
  const [menuData, setMenuData] = useState<MenuData | null>(null)
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { getTotalItems } = useCart()

  useEffect(() => {
    initTelegramWebApp()
    
    // Загружаем данные меню
    fetch('/mainmenu.json')
      .then(res => res.json())
      .then(data => {
        setMenuData(data)
        if (data.categories && data.categories.length > 0) {
          setActiveCategory(data.categories[0].slug)
        }
      })
      .catch(err => console.error('Failed to load menu:', err))
  }, [])

  const handleItemClick = (item: MenuItem) => {
    setSelectedItem(item)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedItem(null)
  }

  if (!menuData) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: gradients.bg }}>
        <p style={{ color: colors.text }}>Загрузка меню...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-20" style={{ background: gradients.bg }}>
      <RestaurantHeader restaurant={menuData.restaurant} />
      
      <ActiveOrders />
      
      <div className="px-4 py-4">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {menuData.categories.map((category: Category) => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.slug)}
              className="px-4 py-2 rounded-full whitespace-nowrap transition-colors"
              style={
                activeCategory === category.slug
                  ? { background: gradients.primary, color: colors.bg, fontWeight: 600, boxShadow: effects.primaryGlow }
                  : commonStyles.secondaryButton
              }
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className="mt-4">
          {menuData.categories
            .filter((category: Category) => category.slug === activeCategory)
            .map((category: Category) => (
              <MenuCategory
                key={category.id}
                category={category}
                onItemClick={handleItemClick}
              />
            ))}
        </div>
      </div>

      {getTotalItems() > 0 && <CartButton />}

      <MenuItemModal
        item={selectedItem}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />

      {/* Навигация */}
      <div className="fixed bottom-0 left-0 right-0 px-4 py-3 flex gap-3 z-40" style={{ background: colors.surface, borderTop: `1px solid ${colors.border}` }}>
        <button
          onClick={() => router.push('/client/menu')}
          className="flex-1 py-2 rounded-lg font-medium"
          style={{ background: gradients.primary, color: colors.bg, fontWeight: 600, boxShadow: effects.primaryGlow }}
        >
          Меню
        </button>
        <button
          onClick={() => router.push('/client/cart')}
          className="flex-1 py-2 rounded-lg font-medium relative"
          style={commonStyles.secondaryButton}
        >
          Корзина
          {getTotalItems() > 0 && (
            <span className="absolute -top-1 -right-1 text-xs rounded-full w-5 h-5 flex items-center justify-center" style={{ background: colors.danger, color: colors.textStrong }}>
              {getTotalItems()}
            </span>
          )}
        </button>
        <button
          onClick={() => router.push('/client/profile')}
          className="flex-1 py-2 rounded-lg font-medium"
          style={commonStyles.secondaryButton}
        >
          Профиль
        </button>
      </div>
    </div>
  )
}

