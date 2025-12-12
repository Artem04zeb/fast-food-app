'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { initTelegramWebApp } from '@/lib/telegram'
import { useCart } from '@/context/CartContext'
import { formatPrice, calculateCartTotal, calculateItemPrice } from '@/lib/cart'
import { Order, CartItem as CartItemType, OptionGroup } from '@/types'
import CartItem from '@/components/CartItem'

export default function CartPage() {
  const router = useRouter()
  const { items, getTotalPrice, clearCart, addToCart } = useCart()
  const [unpaidOrders, setUnpaidOrders] = useState<Order[]>([])
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null)
  const [selectedCartItem, setSelectedCartItem] = useState<CartItemType | null>(null)
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)
  const [selectedOrderComment, setSelectedOrderComment] = useState<string | undefined>(undefined)
  const [isModalOpen, setIsModalOpen] = useState(false)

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
    const savedOrders = localStorage.getItem('orders')
    if (savedOrders) {
      try {
        const orders = JSON.parse(savedOrders)
        const updatedOrders = orders.map((order: Order) => {
          if (order.id === orderId) {
            const totalPrice = calculateCartTotal(updatedItems)
            return {
              ...order,
              items: updatedItems,
              totalPrice,
            }
          }
          return order
        })
        localStorage.setItem('orders', JSON.stringify(updatedOrders))
        setUnpaidOrders(updatedOrders.filter((o: Order) => o.status === 'NEW'))
      } catch (e) {
        console.error('Failed to update order', e)
      }
    }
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
    const savedOrders = localStorage.getItem('orders')
    if (savedOrders) {
      try {
        const orders = JSON.parse(savedOrders)
        const updatedOrders = orders.map((order: Order) => {
          if (order.id === orderId) {
            return {
              ...order,
              comment,
            }
          }
          return order
        })
        localStorage.setItem('orders', JSON.stringify(updatedOrders))
        setUnpaidOrders(updatedOrders.filter((o: Order) => o.status === 'NEW'))
      } catch (e) {
        console.error('Failed to update order comment', e)
      }
    }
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
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 text-lg mb-4">Корзина пуста. Пора кушать!</p>
          <button
            onClick={() => router.push('/client/menu')}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg"
          >
            Перейти к меню
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white pb-40">
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between z-10">
        <button
          onClick={() => router.back()}
          className="text-blue-500 text-lg"
          aria-label="Назад"
        >
          ← Назад
        </button>
        <h1 className="text-lg font-semibold">Корзина</h1>
        <div className="w-10"></div>
      </div>

      <div className="px-4 py-4">
        {/* Неоплаченные заказы */}
        {unpaidOrders.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-3">Неоплаченные заказы</h2>
            <div className="space-y-3">
              {unpaidOrders.map((order) => {
                const isExpanded = expandedOrderId === order.id
                return (
                  <div
                    key={order.id}
                    className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden"
                  >
                    <button
                      onClick={() => handleToggleOrder(order.id)}
                      className="w-full text-left p-4 flex items-center justify-between hover:bg-gray-100 transition-colors"
                      aria-label={isExpanded ? 'Свернуть заказ' : 'Развернуть заказ'}
                    >
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold">Заказ #{order.id.slice(0, 8)}</span>
                          <span className="text-sm text-gray-600">
                            {formatPrice(order.totalPrice)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">
                          {order.items.length} {order.items.length === 1 ? 'позиция' : 'позиций'}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(order.createdAt).toLocaleString('ru-RU')}
                        </p>
                      </div>
                      <div className="ml-4 text-gray-400">
                        {isExpanded ? '' : '...'}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="border-t border-gray-200 p-4 space-y-4">
                        {/* Комментарий к заказу */}
                        {order.comment && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                            <p className="text-sm font-medium text-blue-900 mb-1">Комментарий к заказу:</p>
                            <p className="text-sm text-blue-800">{order.comment}</p>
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
                        <div className="flex gap-2 pt-2 border-t border-gray-200">
                          <button
                            onClick={() => handleLoadOrderToCart(order)}
                            className="flex-1 bg-blue-500 text-white py-2 rounded-lg font-medium text-sm"
                          >
                            Загрузить в корзину
                          </button>
                          <button
                            onClick={() => handleDeleteOrder(order.id)}
                            className="px-4 bg-red-500 text-white py-2 rounded-lg font-medium text-sm"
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
              <h2 className="text-lg font-semibold mb-3">Текущая корзина</h2>
            )}
            <div className="space-y-4">
              {items.map((item, index) => (
                <CartItem key={`${item.menuItem.id}-${index}`} cartItem={item} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Итого и оплата - показываем только если есть товары в текущей корзине */}
      {items.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-600 text-lg">Итого:</span>
            <span className="text-2xl font-bold">{formatPrice(totalPrice)}</span>
          </div>
          <button
            onClick={handleCheckout}
            className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold text-lg"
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

      {/* Навигация */}
      <div className={`fixed ${items.length > 0 ? 'bottom-20' : 'bottom-0'} left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 flex gap-3`}>
        <button
          onClick={() => router.push('/client/menu')}
          className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-medium"
        >
          Меню
        </button>
        <button
          onClick={() => router.push('/client/cart')}
          className="flex-1 bg-blue-500 text-white py-2 rounded-lg font-medium"
        >
          Корзина
        </button>
        <button
          onClick={() => router.push('/client/profile')}
          className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-medium"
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
      className="w-full text-left bg-white rounded-lg p-4 border border-gray-200 hover:bg-gray-50 transition-colors"
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <h3 className="font-semibold text-lg">{cartItem.menuItem.name}</h3>
          {hasSelectedOptions && (
            <div className="mt-1 text-sm text-gray-600">
              {Object.entries(cartItem.selectedOptions).map(([groupId, optionIds]) => {
                if (optionIds.length === 0) return null
                return (
                  <div key={groupId} className="text-xs">
                    {optionIds.length} {optionIds.length === 1 ? 'опция' : 'опций'}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between mt-2">
        <span className="text-sm text-gray-600">
          Количество: {cartItem.quantity}
        </span>
        <span className="font-bold text-lg">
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
        className="fixed inset-0 bg-black bg-opacity-50 z-[100]"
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
      <div className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl z-[100] max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{cartItem.menuItem.name}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 text-2xl font-bold w-8 h-8 flex items-center justify-center"
            aria-label="Закрыть"
          >
            ×
          </button>
        </div>

        <div className="px-4 py-4">
          <div className="mb-4">
            <p className="text-2xl font-bold">{formatPrice(currentPrice, cartItem.menuItem.currency)}</p>
            {cartItem.menuItem.base && (
              <p className="text-sm text-gray-600 mt-1">{cartItem.menuItem.base}</p>
            )}
            {cartItem.menuItem.size && (
              <p className="text-sm text-gray-600 mt-1">Размер: {cartItem.menuItem.size}</p>
            )}
          </div>

          {cartItem.menuItem.optionGroups && cartItem.menuItem.optionGroups.map((group: OptionGroup) => (
            <div key={group.id} className="mb-6">
              <h3 className="text-lg font-semibold mb-2">
                {group.name}
                {group.maxSelections > 0 && (
                  <span className="text-sm text-gray-500 font-normal ml-2">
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
                      className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-colors ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={isSelected ? 'font-medium' : ''}>{option.name}</span>
                        {option.priceDelta > 0 && (
                          <span className="text-blue-500 font-medium">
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
            <h3 className="text-lg font-semibold mb-2">Комментарий</h3>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Добавьте комментарий к заказу..."
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg resize-none focus:outline-none focus:border-blue-500"
              rows={3}
            />
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-2">Количество</h3>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 rounded-full border-2 border-gray-300 flex items-center justify-center text-xl hover:bg-gray-50 transition-colors"
                aria-label="Уменьшить количество"
              >
                −
              </button>
              <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 rounded-full border-2 border-gray-300 flex items-center justify-center text-xl hover:bg-gray-50 transition-colors"
                aria-label="Увеличить количество"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-white border-t border-gray-200 px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-600">Итого:</span>
            <span className="text-2xl font-bold">{formatPrice(totalPrice, cartItem.menuItem.currency)}</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleRemove}
              className="flex-1 bg-red-500 text-white py-3 rounded-lg font-semibold text-lg hover:bg-red-600 transition-colors"
            >
              Удалить
            </button>
            <button
              onClick={handleSave}
              className="flex-1 bg-blue-500 text-white py-3 rounded-lg font-semibold text-lg hover:bg-blue-600 transition-colors"
            >
              Сохранить
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

