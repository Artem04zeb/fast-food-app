'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { initTelegramWebApp, getTelegramUser } from '@/lib/telegram'
import { Order, CartItem } from '@/types'
import { formatPrice } from '@/lib/cart'
import { colors, gradients, commonStyles, effects } from '@/lib/theme'

export default function ProfilePage() {
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null)
  const telegramUser = getTelegramUser()

  useEffect(() => {
    initTelegramWebApp()
    
    // Загружаем историю заказов (в реальном приложении из API)
    const savedOrders = localStorage.getItem('orders')
    if (savedOrders) {
      try {
        const parsedOrders = JSON.parse(savedOrders) as Order[]
        // Удаляем дубликаты по ID, оставляя только первый экземпляр
        const uniqueOrders = parsedOrders.filter(
          (order, index, self) => index === self.findIndex((o) => o.id === order.id)
        )
        setOrders(uniqueOrders)
      } catch (e) {
        console.error('Failed to load orders', e)
      }
    }
  }, [])

  const getStatusText = (status: Order['status']) => {
    const statusMap = {
      pending: 'Ожидает',
      active: 'Активный',
      in_progress: 'В работе',
      completed: 'Завершен',
      cancelled: 'Отменен',
    }
    // return statusMap[status] || status
  }

  const getStatusColor = (status: Order['status']) => {
    const colorMap = {
      pending: 'bg-yellow-100 text-yellow-800',
      active: 'bg-blue-100 text-blue-800',
      in_progress: 'bg-purple-100 text-purple-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    }
    // return colorMap[status] || 'bg-gray-100 text-gray-800'
  }

  const handleToggleOrder = (orderId: string) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId)
  }

  return (
    <div className="min-h-screen" style={{ background: gradients.bg }}>
      <div className="sticky top-0 px-4 py-3 z-10" style={{ background: colors.surface, borderBottom: `1px solid ${colors.border}` }}>
        <h1 className="text-lg font-semibold" style={{ color: colors.textStrong }}>Профиль</h1>
      </div>

      <div className="px-4 py-6">
        {/* Информация о пользователе Telegram */}
        <div className="rounded-lg p-4 mb-6" style={commonStyles.card}>
          <h2 className="text-lg font-semibold mb-3" style={{ color: colors.primary }}>@VadimVess</h2>
          {telegramUser ? (
            <div className="space-y-2">
              <p style={{ color: colors.text }}>
                <span className="font-medium" style={{ color: colors.textStrong }}>Имя:</span>{' '}
                {telegramUser.first_name} {telegramUser.last_name || ''}
              </p>
              {telegramUser.username && (
                <p style={{ color: colors.text }}>
                  <span className="font-medium" style={{ color: colors.textStrong }}>Username:</span> @{telegramUser.username}
                </p>
              )}
              {telegramUser.is_premium && (
                <p className="font-medium" style={{ color: colors.primary }}>⭐ Premium пользователь</p>
              )}
            </div>
          ) : (
            <p style={{ color: colors.text }}>⭐ Наш любимый студент</p>
          )}
        </div>

        {/* Статус клиента */}
        {/* <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h2 className="text-lg font-semibold mb-3">Статус</h2>
          <p className="text-gray-700">
            <span className="font-medium">Тип:</span> Клиент
          </p>
          <p className="text-gray-700 mt-2">
            <span className="font-medium">Статус:</span>{' '}
            <span className="text-green-600 font-medium">Активен</span>
          </p>
        </div> */}

        {/* История заказов */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-3" style={{ color: colors.textStrong }}>История заказов</h2>
          {orders.length === 0 ? (
            <div className="rounded-lg p-6 text-center" style={commonStyles.card}>
              <p style={{ color: colors.text }}>У вас пока нет заказов</p>
              <button
                onClick={() => router.push('/client/menu')}
                className="mt-4 px-6 py-2 rounded-lg"
                style={{ 
                  background: gradients.primary, 
                  color: colors.bg,
                  fontWeight: 600
                }}
              >
                Перейти к меню
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order, index) => {
                const isExpanded = expandedOrderId === order.id
                return (
                  <div key={`${order.id}-${index}`}>
                    <button
                      onClick={() => handleToggleOrder(order.id)}
                      className="w-full text-left rounded-lg p-4 transition-colors hover:opacity-90"
                      style={commonStyles.card}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold" style={{ color: colors.textStrong }}>Заказ #{order.id.slice(0, 8)}</span>
                          <span className="text-lg" style={{ color: colors.text }}>
                            {isExpanded ? '' : '...'}
                          </span>
                        </div>
                        <span
                          className="px-2 py-1 rounded text-xs font-medium"
                          style={{ background: 'rgba(39,224,138,0.2)', color: colors.primary }}
                        >
                          {/* {getStatusText(order.status)} */}
                        </span>
                      </div>
                      <p className="text-sm mb-2" style={{ color: colors.text }}>
                        {new Date(order.createdAt).toLocaleString('ru-RU')}
                      </p>
                      <p className="text-sm mb-2" style={{ color: colors.text }}>
                        {order.items.length} {order.items.length === 1 ? 'позиция' : 'позиций'}
                      </p>
                      <p className="font-semibold text-lg" style={{ color: colors.primary }}>
                        {formatPrice(order.totalPrice)}
                      </p>
                    </button>
                    
                    {isExpanded && (
                      <div className="mt-2 space-y-2 pl-2" style={{ borderLeft: `2px solid ${colors.border}` }}>
                        {order.items.map((item: CartItem, itemIndex: number) => {
                          const hasSelectedOptions = Object.values(item.selectedOptions).some(
                            options => options.length > 0
                          )
                          return (
                            <div
                              key={`${item.menuItem.id}-${itemIndex}`}
                              className="rounded-lg p-3"
                              style={commonStyles.card}
                            >
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex-1">
                                  <h3 className="font-semibold text-sm" style={{ color: colors.textStrong }}>
                                    {item.menuItem.name}
                                  </h3>
                                  {hasSelectedOptions && (
                                    <div className="mt-1 text-xs" style={{ color: colors.text }}>
                                      {Object.entries(item.selectedOptions).map(([groupId, optionIds]) => {
                                        if (optionIds.length === 0) return null
                                        
                                        // Находим группу опций
                                        const optionGroup = item.menuItem.optionGroups?.find(g => g.id === groupId)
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
                              </div>
                              <div className="flex items-center justify-between mt-2">
                                <span className="text-xs" style={{ color: colors.text }}>
                                  Количество: {item.quantity}
                                </span>
                                <span className="font-bold text-sm" style={{ color: colors.primary }}>
                                  {formatPrice(item.totalPrice * item.quantity, item.menuItem.currency)}
                                </span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Навигация */}
      <div className="fixed bottom-0 left-0 right-0 px-4 py-3 flex gap-3" style={{ background: colors.surface, borderTop: `1px solid ${colors.border}` }}>
        <button
          onClick={() => router.push('/client/menu')}
          className="flex-1 py-2 rounded-lg font-medium"
          style={commonStyles.secondaryButton}
        >
          Меню
        </button>
        <button
          onClick={() => router.push('/client/cart')}
          className="flex-1 py-2 rounded-lg font-medium"
          style={commonStyles.secondaryButton}
        >
          Корзина
        </button>
        <button
          onClick={() => router.push('/client/profile')}
          className="flex-1 py-2 rounded-lg font-medium"
          style={{ 
            background: gradients.primary, 
            color: colors.bg,
            fontWeight: 600,
            boxShadow: effects.primaryGlow
          }}
        >
          Профиль
        </button>
      </div>
    </div>
  )
}

