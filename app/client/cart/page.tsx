'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { initTelegramWebApp } from '@/lib/telegram'
import { useCart } from '@/context/CartContext'
import { formatPrice, calculateCartTotal, calculateItemPrice } from '@/lib/cart'
import { Order, CartItem as CartItemType, OptionGroup } from '@/types'
import CartItem from '@/components/CartItem'
import { colors, gradients, commonStyles, effects } from '@/lib/theme'

export default function CartPage() {
  const router = useRouter()
  const { items, getTotalPrice, clearCart, addToCart, removeFromCart: removeFromCartContext } = useCart()
  const [unpaidOrders, setUnpaidOrders] = useState<Order[]>([])
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null)
  const [selectedCartItem, setSelectedCartItem] = useState<CartItemType | null>(null)
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)
  const [selectedOrderComment, setSelectedOrderComment] = useState<string | undefined>(undefined)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isCurrentCartModalOpen, setIsCurrentCartModalOpen] = useState(false)
  const [editingCurrentCartItem, setEditingCurrentCartItem] = useState<CartItemType | null>(null)

  useEffect(() => {
    initTelegramWebApp()
    loadUnpaidOrders()
  }, [])

  const loadUnpaidOrders = () => {
    const savedOrders = localStorage.getItem('orders')
    if (savedOrders) {
      try {
        const orders = JSON.parse(savedOrders)
        const unpaid = orders.filter((order: Order) => order.status === 'NEW')
        setUnpaidOrders(unpaid)
      } catch (e) {
        console.error('Failed to load orders', e)
      }
    }
  }

  const handleToggleOrder = (orderId: string) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId)
  }

  const handleLoadOrderToCart = (order: Order) => {
    clearCart()
    order.items.forEach((item) => {
      for (let i = 0; i < item.quantity; i++) {
        addToCart(item.menuItem, item.selectedOptions)
      }
    })
    const savedOrders = localStorage.getItem('orders')
    if (savedOrders) {
      try {
        const orders = JSON.parse(savedOrders)
        const updatedOrders = orders.filter((o: Order) => o.id !== order.id)
        localStorage.setItem('orders', JSON.stringify(updatedOrders))
        setUnpaidOrders(updatedOrders.filter((o: Order) => o.status === 'NEW'))
      } catch (e) {
        console.error('Failed to update orders', e)
      }
    }
    setExpandedOrderId(null)
  }

  const handleUpdateOrder = (orderId: string, updatedItems: CartItemType[]) => {
    loadUnpaidOrders()
  }

  const handleDeleteOrder = (orderId: string) => {
    const savedOrders = localStorage.getItem('orders')
    if (savedOrders) {
      try {
        const orders = JSON.parse(savedOrders)
        const updatedOrders = orders.filter((o: Order) => o.id !== orderId)
        localStorage.setItem('orders', JSON.stringify(updatedOrders))
        setUnpaidOrders(updatedOrders.filter((o: Order) => o.status === 'NEW'))
        setExpandedOrderId(null)
      } catch (e) {
        console.error('Failed to delete order', e)
      }
    }
  }

  const handleCommentUpdate = (orderId: string, comment: string) => {
    loadUnpaidOrders()
  }

  const handleCheckout = () => {
    const totalPrice = getTotalPrice()
    // Создаем заказ
    const newOrder: Order = {
      id: `order-${Date.now()}`,
      orderNumber: Math.floor(Math.random() * 100) + 1,
      customerName: 'Клиент',
      items: items,
      totalPrice: totalPrice,
      status: 'NEW',
      createdAt: new Date().toISOString(),
      restaurantName: 'Ещё', // В реальном приложении из контекста или API
    }

    // Сохраняем заказ в localStorage (в реальном приложении отправляем на сервер)
    const existingOrders = localStorage.getItem('orders')
    const orders = existingOrders ? JSON.parse(existingOrders) : []
    orders.push(newOrder)
    localStorage.setItem('orders', JSON.stringify(orders))

    // Очищаем корзину
    clearCart()
    
    // Переходим на страницу профиля
    router.push('/client/profile')
  }

  const totalPrice = getTotalPrice()
  const hasItems = items.length > 0 || unpaidOrders.length > 0

  if (!hasItems) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: gradients.bg }}>
        <div className="text-center px-4">
          <div className="mb-6 flex justify-center">
            <Image
              src="/images/maskot.png"
              alt="Талисман ресторана"
              width={300}
              height={300}
              priority
            />
          </div>
          <p className="text-lg mb-4" style={{ color: colors.text }}>Корзина пуста. Пора кушать!</p>
          <button
            onClick={() => router.push('/client/menu')}
            className="px-6 py-2 rounded-lg"
            style={{ 
              background: gradients.primary, 
              color: colors.bg,
              fontWeight: 600
            }}
          >
            Перейти к меню
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-40" style={{ background: gradients.bg }}>
      <div className="sticky top-0 px-4 py-3 flex items-center justify-between z-10" style={{ background: colors.surface, borderBottom: `1px solid ${colors.border}` }}>
        <button
          onClick={() => router.back()}
          className="text-lg"
          style={{ color: colors.primary }}
          aria-label="Назад"
        >
          ← Назад
        </button>
        <h1 className="text-lg font-semibold" style={{ color: colors.textStrong }}>Корзина</h1>
        <div className="w-10"></div>
      </div>

      <div className="px-4 py-4">
        {/* Неоплаченные заказы */}
        {unpaidOrders.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-3" style={{ color: colors.textStrong }}>Неоплаченные заказы</h2>
            <div className="space-y-3">
              {unpaidOrders.map((order) => {
                const isExpanded = expandedOrderId === order.id
                return (
                  <div
                    key={order.id}
                    className="rounded-lg overflow-hidden"
                    style={commonStyles.card}
                  >
                    <button
                      onClick={() => handleToggleOrder(order.id)}
                      className="w-full text-left p-4 flex items-center justify-between hover:opacity-90 transition-opacity"
                      aria-label={isExpanded ? 'Свернуть заказ' : 'Развернуть заказ'}
                    >
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold" style={{ color: colors.textStrong }}>Заказ #{order.id.slice(0, 8)}</span>
                          <span className="text-sm" style={{ color: colors.primary }}>
                            {formatPrice(order.totalPrice)}
                          </span>
                        </div>
                        <p className="text-sm" style={{ color: colors.text }}>
                          {order.items.length} {order.items.length === 1 ? 'позиция' : 'позиций'}
                        </p>
                        <p className="text-xs mt-1" style={{ color: colors.text, opacity: 0.7 }}>
                          {new Date(order.createdAt).toLocaleString('ru-RU')}
                        </p>
                      </div>
                      <div className="ml-4" style={{ color: colors.text }}>
                        {isExpanded ? '' : '...'}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="p-4 space-y-4" style={{ borderTop: `1px solid ${colors.border}` }}>
                        {/* Комментарий к заказу */}
                        {order.comment && (
                          <div className="rounded-lg p-3" style={{ background: 'rgba(39,224,138,0.1)', border: `1px solid ${colors.primary}` }}>
                            <p className="text-sm font-medium mb-1" style={{ color: colors.primary }}>Комментарий к заказу:</p>
                            <p className="text-sm" style={{ color: colors.textStrong }}>{order.comment}</p>
                          </div>
                        )}
                        
                        <div className="space-y-3">
                          {order.items.map((item, index) => (
                            <OrderItemCard
                              key={`${item.menuItem.id}-${index}`}
                              cartItem={item}
                              onClick={(e) => {
                                e.stopPropagation()
                                setSelectedCartItem(item)
                                setSelectedOrderId(order.id)
                                setSelectedOrderComment(order.comment)
                                setIsModalOpen(true)
                              }}
                            />
                          ))}
                        </div>
                        <div className="flex gap-2 pt-2" style={{ borderTop: `1px solid ${colors.border}` }}>
                          <button
                            onClick={() => handleLoadOrderToCart(order)}
                            className="flex-1 py-2 rounded-lg font-medium text-sm"
                            style={{ 
                              background: gradients.primary, 
                              color: colors.bg,
                              fontWeight: 600
                            }}
                          >
                            Загрузить в корзину
                          </button>
                          <button
                            onClick={() => handleDeleteOrder(order.id)}
                            className="px-4 py-2 rounded-lg font-medium text-sm"
                            style={commonStyles.dangerButton}
                            aria-label="Удалить заказ"
                          >
                            Удалить
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Текущая корзина */}
        {items.length > 0 && (
          <div>
            {unpaidOrders.length > 0 && (
              <h2 className="text-lg font-semibold mb-3" style={{ color: '#F2F6F4' }}>Текущая корзина</h2>
            )}
            <div className="space-y-4">
              {items.map((item, index) => (
                <CartItem 
                  key={`${item.menuItem.id}-${index}`} 
                  cartItem={item}
                  onClick={() => {
                    setEditingCurrentCartItem(item)
                    setIsCurrentCartModalOpen(true)
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Итого и оплата - показываем только если есть товары в текущей корзине */}
      {items.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 px-4 py-4" style={{ background: '#121816', borderTop: '1px solid #1B2A24' }}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-lg" style={{ color: '#C9D2CD' }}>Итого:</span>
            <span className="text-2xl font-bold" style={{ color: '#27E08A' }}>{formatPrice(totalPrice)}</span>
          </div>
          <button
            onClick={handleCheckout}
            className="w-full py-3 rounded-lg font-semibold text-lg"
            style={{ 
              background: 'linear-gradient(135deg, #27E08A 0%, #1FBF75 100%)', 
              color: '#0B0F0D',
              boxShadow: '0 0 0 1px rgba(39,224,138,0.25), 0 0 12px rgba(39,224,138,0.35)'
            }}
          >
            Оплатить
          </button>
        </div>
      )}

      {/* Модальное окно редактирования позиции */}
      {isModalOpen && selectedCartItem && selectedOrderId && (
        <OrderItemEditModal
          cartItem={selectedCartItem}
          orderId={selectedOrderId}
          orderComment={selectedOrderComment}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false)
            setSelectedCartItem(null)
            setSelectedOrderId(null)
            setSelectedOrderComment(undefined)
          }}
          onUpdate={(updatedItems) => handleUpdateOrder(selectedOrderId, updatedItems)}
          onCommentUpdate={(comment) => handleCommentUpdate(selectedOrderId, comment)}
        />
      )}

      {/* Модальное окно редактирования текущей позиции корзины */}
      {isCurrentCartModalOpen && editingCurrentCartItem && (
        <CurrentCartItemEditModal
          cartItem={editingCurrentCartItem}
          isOpen={isCurrentCartModalOpen}
          onClose={() => {
            setIsCurrentCartModalOpen(false)
            setEditingCurrentCartItem(null)
          }}
          onSave={(selectedOptions, quantity) => {
            const getOptionsKey = (opts: { [groupId: string]: string[] }): string => {
              return Object.keys(opts)
                .sort()
                .map(key => `${key}:${opts[key].sort().join(',')}`)
                .join('|')
            }
            
            // Удаляем старую позицию
            const oldOptionsKey = getOptionsKey(editingCurrentCartItem.selectedOptions)
            removeFromCartContext(editingCurrentCartItem.menuItem.id, oldOptionsKey)
            
            // Добавляем обновленную позицию
            for (let i = 0; i < quantity; i++) {
              addToCart(editingCurrentCartItem.menuItem, selectedOptions)
            }
            
            setIsCurrentCartModalOpen(false)
            setEditingCurrentCartItem(null)
          }}
        />
      )}

      {/* Навигация */}
      <div className={`fixed ${items.length > 0 ? 'bottom-20' : 'bottom-0'} left-0 right-0 px-4 py-2 flex gap-3`} style={{ background: '#121816', borderTop: '1px solid #1B2A24' }}>
        <button
          onClick={() => router.push('/client/menu')}
          className="flex-1 py-2 rounded-lg font-medium"
          style={{ background: '#121816', color: '#C9D2CD', border: '1px solid #1B2A24' }}
        >
          Меню
        </button>
        <button
          onClick={() => router.push('/client/cart')}
          className="flex-1 py-2 rounded-lg font-medium"
          style={{ 
            background: 'linear-gradient(135deg, #27E08A 0%, #1FBF75 100%)', 
            color: '#0B0F0D',
            fontWeight: 600,
            boxShadow: '0 0 0 1px rgba(39,224,138,0.25), 0 0 12px rgba(39,224,138,0.35)'
          }}
        >
          Корзина
        </button>
        <button
          onClick={() => router.push('/client/profile')}
          className="flex-1 py-2 rounded-lg font-medium"
          style={{ background: '#121816', color: '#C9D2CD', border: '1px solid #1B2A24' }}
        >
          Профиль
        </button>
      </div>
    </div>
  )
}

// Компонент карточки позиции заказа
interface OrderItemCardProps {
  cartItem: CartItemType
  onClick: (e: React.MouseEvent) => void
}

const OrderItemCard = ({ cartItem, onClick }: OrderItemCardProps) => {
  const hasSelectedOptions = Object.values(cartItem.selectedOptions).some(
    options => options.length > 0
  )

  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-lg p-4 hover:opacity-90 transition-opacity"
      style={{ background: '#0B0F0D', border: '1px solid #1B2A24' }}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <h3 className="font-semibold text-lg" style={{ color: '#F2F6F4' }}>{cartItem.menuItem.name}</h3>
          {hasSelectedOptions && (
            <div className="mt-1 text-sm" style={{ color: '#C9D2CD' }}>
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
      </div>
      <div className="flex items-center justify-between mt-2">
        <span className="text-sm" style={{ color: '#C9D2CD' }}>
          Количество: {cartItem.quantity}
        </span>
        <span className="font-bold text-lg" style={{ color: '#27E08A' }}>
          {formatPrice(cartItem.totalPrice * cartItem.quantity, cartItem.menuItem.currency)}
        </span>
      </div>
    </button>
  )
}

// Модальное окно для редактирования позиции заказа
interface OrderItemEditModalProps {
  cartItem: CartItemType
  orderId: string
  orderComment?: string
  isOpen: boolean
  onClose: () => void
  onUpdate: (updatedItems: CartItemType[]) => void
  onCommentUpdate: (comment: string) => void
}

const OrderItemEditModal = ({
  cartItem,
  orderId,
  orderComment,
  isOpen,
  onClose,
  onUpdate,
  onCommentUpdate,
}: OrderItemEditModalProps) => {
  const [selectedOptions, setSelectedOptions] = useState<{ [groupId: string]: string[] }>(cartItem.selectedOptions)
  const [quantity, setQuantity] = useState(cartItem.quantity)
  const [comment, setComment] = useState(orderComment || '')

  useEffect(() => {
    if (cartItem.menuItem.optionGroups) {
      const initialOptions: { [groupId: string]: string[] } = {}
      cartItem.menuItem.optionGroups.forEach((group: OptionGroup) => {
        initialOptions[group.id] = cartItem.selectedOptions[group.id] || []
      })
      setSelectedOptions(initialOptions)
    }
    setQuantity(cartItem.quantity)
    setComment(orderComment || '')
  }, [cartItem, orderComment])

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

  const handleSave = () => {
    const savedOrders = localStorage.getItem('orders')
    if (savedOrders) {
      try {
        const orders = JSON.parse(savedOrders)
        const order = orders.find((o: Order) => o.id === orderId)
        if (order) {
          const getOptionsKey = (selectedOptions: { [groupId: string]: string[] }): string => {
            return Object.keys(selectedOptions)
              .sort()
              .map(key => `${key}:${selectedOptions[key].sort().join(',')}`)
              .join('|')
          }
          
          const oldOptionsKey = getOptionsKey(cartItem.selectedOptions)
          const newOptionsKey = getOptionsKey(selectedOptions)
          const newTotalPrice = calculateItemPrice(cartItem.menuItem, selectedOptions)
          
          let updatedItems: CartItemType[]
          
          if (oldOptionsKey === newOptionsKey && quantity === cartItem.quantity) {
            // Только обновляем опции и цену, если они изменились
            updatedItems = order.items.map((item: CartItemType) => {
              const itemKey = getOptionsKey(item.selectedOptions)
              if (item.menuItem.id === cartItem.menuItem.id && itemKey === oldOptionsKey) {
                return {
                  ...item,
                  selectedOptions,
                  totalPrice: newTotalPrice,
                  quantity,
                }
              }
              return item
            })
          } else {
            // Удаляем старую позицию и добавляем новую
            updatedItems = order.items
              .filter((item: CartItemType) => {
                const itemKey = getOptionsKey(item.selectedOptions)
                return !(item.menuItem.id === cartItem.menuItem.id && itemKey === oldOptionsKey)
              })
              .concat({
                menuItem: cartItem.menuItem,
                quantity,
                selectedOptions,
                totalPrice: newTotalPrice,
              })
          }
          
          const updatedOrder = {
            ...order,
            items: updatedItems,
            totalPrice: calculateCartTotal(updatedItems),
            comment: comment.trim() || undefined,
          }
          
          const updatedOrders = orders.map((o: Order) => (o.id === orderId ? updatedOrder : o))
          localStorage.setItem('orders', JSON.stringify(updatedOrders))
          
          onUpdate(updatedItems)
          onCommentUpdate(comment.trim())
          onClose()
        }
      } catch (e) {
        console.error('Failed to update order item', e)
      }
    }
  }

  const handleRemove = () => {
    const savedOrders = localStorage.getItem('orders')
    if (savedOrders) {
      try {
        const orders = JSON.parse(savedOrders)
        const order = orders.find((o: Order) => o.id === orderId)
        if (order) {
          const getOptionsKey = (selectedOptions: { [groupId: string]: string[] }): string => {
            return Object.keys(selectedOptions)
              .sort()
              .map(key => `${key}:${selectedOptions[key].sort().join(',')}`)
              .join('|')
          }
          
          const itemKey = getOptionsKey(cartItem.selectedOptions)
          const updatedItems = order.items.filter((item: CartItemType) => {
            const currentKey = getOptionsKey(item.selectedOptions)
            return !(item.menuItem.id === cartItem.menuItem.id && currentKey === itemKey)
          })
          
          const updatedOrder = {
            ...order,
            items: updatedItems,
            totalPrice: calculateCartTotal(updatedItems),
          }
          
          const updatedOrders = orders.map((o: Order) => (o.id === orderId ? updatedOrder : o))
          localStorage.setItem('orders', JSON.stringify(updatedOrders))
          
          onUpdate(updatedItems)
          onClose()
        }
      } catch (e) {
        console.error('Failed to remove order item', e)
      }
    }
  }

  if (!isOpen) {
    return null
  }

  const currentPrice = calculateItemPrice(cartItem.menuItem, selectedOptions)
  const totalPrice = currentPrice * quantity

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-[100]"
        style={{ background: 'rgba(0,0,0,0.8)' }}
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
      <div className="fixed bottom-0 left-0 right-0 rounded-t-2xl z-[100] max-h-[90vh] overflow-y-auto" style={{ background: '#121816' }}>
        <div className="sticky top-0 px-4 py-3 flex items-center justify-between" style={{ background: '#121816', borderBottom: '1px solid #1B2A24' }}>
          <h2 className="text-lg font-semibold" style={{ color: '#F2F6F4' }}>{cartItem.menuItem.name}</h2>
          <button
            onClick={onClose}
            className="text-2xl font-bold w-8 h-8 flex items-center justify-center"
            style={{ color: '#C9D2CD' }}
            aria-label="Закрыть"
          >
            ×
          </button>
        </div>

        <div className="px-4 py-4">
          <div className="mb-4">
            <p className="text-2xl font-bold" style={{ color: '#27E08A' }}>{formatPrice(currentPrice, cartItem.menuItem.currency)}</p>
            {cartItem.menuItem.base && (
              <p className="text-sm mt-1" style={{ color: '#C9D2CD' }}>{cartItem.menuItem.base}</p>
            )}
            {cartItem.menuItem.size && (
              <p className="text-sm mt-1" style={{ color: '#C9D2CD' }}>Размер: {cartItem.menuItem.size}</p>
            )}
          </div>

          {cartItem.menuItem.optionGroups && cartItem.menuItem.optionGroups.map((group: OptionGroup) => (
            <div key={group.id} className="mb-6">
              <h3 className="text-lg font-semibold mb-2" style={{ color: '#F2F6F4' }}>
                {group.name}
                {group.maxSelections > 0 && (
                  <span className="text-sm font-normal ml-2" style={{ color: '#C9D2CD' }}>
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
                      style={
                        isSelected
                          ? { border: '2px solid #27E08A', background: 'rgba(39,224,138,0.1)', boxShadow: '0 0 0 1px rgba(39,224,138,0.25)' }
                          : { border: '1px solid #1B2A24', background: '#0B0F0D' }
                      }
                    >
                      <div className="flex items-center justify-between">
                        <span style={{ color: isSelected ? '#F2F6F4' : '#C9D2CD', fontWeight: isSelected ? 500 : 400 }}>{option.name}</span>
                        {option.priceDelta > 0 && (
                          <span className="font-medium" style={{ color: '#27E08A' }}>
                            +{formatPrice(option.priceDelta, cartItem.menuItem.currency)}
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
            <h3 className="text-lg font-semibold mb-2" style={{ color: '#F2F6F4' }}>Комментарий</h3>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Добавьте комментарий к заказу..."
              className="w-full px-4 py-3 rounded-lg resize-none focus:outline-none"
              style={{ 
                border: '1px solid #1B2A24', 
                background: '#0B0F0D', 
                color: '#F2F6F4'
              }}
              rows={3}
            />
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-2" style={{ color: '#F2F6F4' }}>Количество</h3>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 rounded-full flex items-center justify-center text-xl hover:opacity-80 transition-opacity"
                style={{ border: '2px solid #1B2A24', color: '#C9D2CD' }}
                aria-label="Уменьшить количество"
              >
                −
              </button>
              <span className="text-xl font-semibold w-12 text-center" style={{ color: '#F2F6F4' }}>{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 rounded-full flex items-center justify-center text-xl hover:opacity-80 transition-opacity"
                style={{ border: '2px solid #1B2A24', color: '#C9D2CD' }}
                aria-label="Увеличить количество"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 px-4 py-4" style={{ background: '#121816', borderTop: '1px solid #1B2A24' }}>
          <div className="flex items-center justify-between mb-3">
            <span style={{ color: '#C9D2CD' }}>Итого:</span>
            <span className="text-2xl font-bold" style={{ color: '#27E08A' }}>{formatPrice(totalPrice, cartItem.menuItem.currency)}</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleRemove}
              className="flex-1 py-3 rounded-lg font-semibold text-lg hover:opacity-90 transition-opacity"
              style={{ background: '#FF5A4E', color: '#F2F6F4' }}
            >
              Удалить
            </button>
            <button
              onClick={handleSave}
              className="flex-1 py-3 rounded-lg font-semibold text-lg hover:opacity-90 transition-opacity"
              style={{ 
                background: 'linear-gradient(135deg, #27E08A 0%, #1FBF75 100%)', 
                color: '#0B0F0D',
                boxShadow: '0 0 0 1px rgba(39,224,138,0.25), 0 0 12px rgba(39,224,138,0.35)'
              }}
            >
              Сохранить
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

// Модальное окно для редактирования элемента текущей корзины
interface CurrentCartItemEditModalProps {
  cartItem: CartItemType
  isOpen: boolean
  onClose: () => void
  onSave: (selectedOptions: { [groupId: string]: string[] }, quantity: number) => void
}

const CurrentCartItemEditModal = ({
  cartItem,
  isOpen,
  onClose,
  onSave,
}: CurrentCartItemEditModalProps) => {
  const [selectedOptions, setSelectedOptions] = useState<{ [groupId: string]: string[] }>(cartItem.selectedOptions)
  const [quantity, setQuantity] = useState(cartItem.quantity)

  useEffect(() => {
    if (cartItem.menuItem.optionGroups) {
      const initialOptions: { [groupId: string]: string[] } = {}
      cartItem.menuItem.optionGroups.forEach((group: OptionGroup) => {
        initialOptions[group.id] = cartItem.selectedOptions[group.id] || []
      })
      setSelectedOptions(initialOptions)
    }
    setQuantity(cartItem.quantity)
  }, [cartItem])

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

  const handleSave = () => {
    onSave(selectedOptions, quantity)
  }

  const handleRemove = () => {
    onSave(selectedOptions, 0)
  }

  const totalPrice = calculateItemPrice(cartItem.menuItem, selectedOptions)

  if (!isOpen) return null

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={onClose}>
        <div 
          className="w-full max-w-lg rounded-t-2xl overflow-hidden"
          style={{ 
            background: '#0B0F0D',
            maxHeight: '85vh',
            display: 'flex',
            flexDirection: 'column'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Заголовок */}
          <div className="sticky top-0 px-4 py-4 flex items-center justify-between" style={{ background: '#121816', borderBottom: '1px solid #1B2A24', zIndex: 10 }}>
            <h2 className="text-xl font-bold" style={{ color: '#F2F6F4' }}>Редактировать</h2>
            <button
              onClick={onClose}
              className="text-2xl"
              style={{ color: '#C9D2CD' }}
              aria-label="Закрыть"
            >
              ×
            </button>
          </div>

          {/* Контент с прокруткой */}
          <div className="overflow-y-auto flex-1 px-4 py-4" style={{ background: '#0B0F0D' }}>
            <h3 className="text-2xl font-bold mb-2" style={{ color: '#F2F6F4' }}>{cartItem.menuItem.name}</h3>
            {cartItem.menuItem.description && (
              <p className="mb-4" style={{ color: '#C9D2CD' }}>{cartItem.menuItem.description}</p>
            )}

            {/* Группы опций */}
            {cartItem.menuItem.optionGroups && cartItem.menuItem.optionGroups.length > 0 && (
              <div className="space-y-6 mb-6">
                {cartItem.menuItem.optionGroups.map((group: OptionGroup) => (
                  <div key={group.id}>
                    <div className="mb-3">
                      <h4 className="font-semibold text-lg" style={{ color: '#F2F6F4' }}>{group.name}</h4>
                      {group.required && (
                        <span className="text-xs" style={{ color: '#27E08A' }}>Обязательно</span>
                      )}
                      {group.maxSelections > 1 && (
                        <span className="text-xs ml-2" style={{ color: '#C9D2CD' }}>
                          Выберите до {group.maxSelections}
                        </span>
                      )}
                    </div>
                    <div className="space-y-2">
                      {group.options.map((option) => {
                        const isSelected = (selectedOptions[group.id] || []).includes(option.id)
                        const canSelect = (selectedOptions[group.id] || []).length < group.maxSelections
                        
                        return (
                          <button
                            key={option.id}
                            onClick={() => handleOptionToggle(group.id, option.id, group.maxSelections)}
                            disabled={!isSelected && !canSelect}
                            className={`w-full text-left p-3 rounded-lg transition-all ${
                              !isSelected && !canSelect ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-80'
                            }`}
                            style={{
                              background: isSelected ? 'rgba(39,224,138,0.1)' : '#121816',
                              border: isSelected ? '2px solid #27E08A' : '1px solid #1B2A24',
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div
                                  className="w-5 h-5 rounded-full border-2 flex items-center justify-center"
                                  style={{
                                    borderColor: isSelected ? '#27E08A' : '#1B2A24',
                                    background: isSelected ? '#27E08A' : 'transparent',
                                  }}
                                >
                                  {isSelected && (
                                    <svg width="12" height="10" viewBox="0 0 12 10" fill="none">
                                      <path d="M1 5L4.5 8.5L11 1.5" stroke="#0B0F0D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                  )}
                                </div>
                                <span style={{ color: '#F2F6F4' }}>{option.name}</span>
                              </div>
                              {option.price && option.price > 0 && (
                                <span style={{ color: '#27E08A' }}>+{formatPrice(option.price, cartItem.menuItem.currency)}</span>
                              )}
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Количество */}
            <div className="mb-4">
              <h4 className="font-semibold mb-3" style={{ color: '#F2F6F4' }}>Количество</h4>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                  style={{ border: '2px solid #1B2A24', color: '#C9D2CD' }}
                  aria-label="Уменьшить количество"
                >
                  −
                </button>
                <span className="font-semibold text-xl w-12 text-center" style={{ color: '#F2F6F4' }}>{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                  style={{ border: '2px solid #1B2A24', color: '#C9D2CD' }}
                  aria-label="Увеличить количество"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="sticky bottom-0 px-4 py-4" style={{ background: '#121816', borderTop: '1px solid #1B2A24' }}>
            <div className="flex items-center justify-between mb-3">
              <span style={{ color: '#C9D2CD' }}>Итого:</span>
              <span className="text-xl font-bold" style={{ color: '#27E08A' }}>
                {formatPrice(totalPrice * quantity, cartItem.menuItem.currency)}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleRemove}
                className="px-4 py-3 rounded-lg font-semibold text-lg hover:opacity-90 transition-opacity"
                style={{ 
                  background: '#1B2A24',
                  color: '#FF6B6B',
                  border: '1px solid #FF6B6B'
                }}
              >
                Удалить
              </button>
              <button
                onClick={handleSave}
                className="flex-1 py-3 rounded-lg font-semibold text-lg hover:opacity-90 transition-opacity"
                style={{ 
                  background: 'linear-gradient(135deg, #27E08A 0%, #1FBF75 100%)', 
                  color: '#0B0F0D',
                  boxShadow: '0 0 0 1px rgba(39,224,138,0.25), 0 0 12px rgba(39,224,138,0.35)'
                }}
              >
                Сохранить
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

