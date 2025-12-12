'use client'

import { useEffect, useState } from 'react'
import { Order, CartItem } from '@/types'
import { formatPrice } from '@/lib/cart'
import { colors, commonStyles } from '@/lib/theme'

const ActiveOrders = () => {
  const [activeOrders, setActiveOrders] = useState<Order[]>([])
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null)

  useEffect(() => {
    const savedOrders = localStorage.getItem('orders')
    if (savedOrders) {
      try {
        const orders = JSON.parse(savedOrders) as Order[]
        // Удаляем дубликаты по ID, оставляя только первый экземпляр
        const uniqueOrders = orders.filter(
          (order, index, self) => index === self.findIndex((o) => o.id === order.id)
        )
        const active = uniqueOrders.filter(
          (order: Order) => order.status === 'NEW' || order.status === 'IN_PROGRESS'
        )
        setActiveOrders(active)
      } catch (e) {
        console.error('Failed to load orders', e)
      }
    }
  }, [])

  const handleToggleOrder = (orderId: string) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId)
  }

  if (activeOrders.length === 0) {
    return null
  }

  return (
    <div className="px-4 py-3" style={{ background: colors.surface, borderBottom: `1px solid ${colors.border}` }}>
      <h2 className="text-sm font-semibold mb-2" style={{ color: colors.primary }}>Активные заказы</h2>
      <div className="space-y-2">
        {activeOrders.map((order, index) => {
          const isExpanded = expandedOrderId === order.id
          return (
            <div key={`${order.id}-${index}`}>
              <button
                onClick={() => handleToggleOrder(order.id)}
                className="w-full text-left rounded-lg p-3 transition-colors hover:opacity-90"
                style={commonStyles.cardDark}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm" style={{ color: colors.textStrong }}>Заказ #{order.id.slice(0, 8)}</p>
                      <span className="text-lg" style={{ color: colors.text }}>
                        {isExpanded ? '' : '...'}
                      </span>
                    </div>
                    <p className="text-xs mt-1" style={{ color: colors.text }}>
                      {order.items.length} {order.items.length === 1 ? 'позиция' : 'позиций'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-sm" style={{ color: colors.primary }}>{formatPrice(order.totalPrice)}</p>
                    <p className="text-xs mt-1" style={{ color: colors.primary, opacity: 0.8 }}>
                      {order.status === 'NEW' ? 'Новый' : 'В работе'}
                    </p>
                  </div>
                </div>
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
                        style={commonStyles.cardDark}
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
    </div>
  )
}

export default ActiveOrders

