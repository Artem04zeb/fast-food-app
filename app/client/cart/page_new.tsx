'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { initTelegramWebApp } from '@/lib/telegram'
import { useCart } from '@/context/CartContext'
import { formatPrice, calculateCartTotal } from '@/lib/cart'
import { Order, CartItem as CartItemType } from '@/types'
import CartItem from '@/components/CartItem'

export default function CartPage() {
  const router = useRouter()
  const { items, getTotalPrice, clearCart, addToCart } = useCart()
  const [unpaidOrders, setUnpaidOrders] = useState<Order[]>([])
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null)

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
                        <div className="space-y-3">
                          {order.items.map((item, index) => (
                            <OrderItemEditor
                              key={`${item.menuItem.id}-${index}`}
                              cartItem={item}
                              orderId={order.id}
                              onUpdate={(updatedItems) => handleUpdateOrder(order.id, updatedItems)}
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

// Компонент для редактирования элементов заказа
interface OrderItemEditorProps {
  cartItem: CartItemType
  orderId: string
  onUpdate: (updatedItems: CartItemType[]) => void
}

const OrderItemEditor = ({ cartItem, orderId, onUpdate }: OrderItemEditorProps) => {
  const [quantity, setQuantity] = useState(cartItem.quantity)

  useEffect(() => {
    setQuantity(cartItem.quantity)
  }, [cartItem.quantity])

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity < 1) return
    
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
          
          const updatedItems = order.items.map((item: CartItemType) => {
            const itemKey = getOptionsKey(item.selectedOptions)
            const cartItemKey = getOptionsKey(cartItem.selectedOptions)
            
            if (item.menuItem.id === cartItem.menuItem.id && itemKey === cartItemKey) {
              return { ...item, quantity: newQuantity }
            }
            return item
          }).filter((item: CartItemType) => item.quantity > 0)
          
          const updatedOrder = {
            ...order,
            items: updatedItems,
            totalPrice: calculateCartTotal(updatedItems),
          }
          
          const updatedOrders = orders.map((o: Order) => (o.id === orderId ? updatedOrder : o))
          localStorage.setItem('orders', JSON.stringify(updatedOrders))
          
          setQuantity(newQuantity)
          onUpdate(updatedItems)
        }
      } catch (e) {
        console.error('Failed to update order item', e)
      }
    }
  }

  const handleDecrease = () => {
    handleQuantityChange(quantity - 1)
  }

  const handleIncrease = () => {
    handleQuantityChange(quantity + 1)
  }

  const handleRemove = () => {
    handleQuantityChange(0)
  }

  const hasSelectedOptions = Object.values(cartItem.selectedOptions).some(
    options => options.length > 0
  )

  return (
    <div className="bg-white rounded-lg p-4 border border-gray-200">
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
        <button
          onClick={handleRemove}
          className="text-red-500 text-xl ml-2"
          aria-label="Удалить из заказа"
        >
          ×
        </button>
      </div>

      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-3">
          <button
            onClick={handleDecrease}
            className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center text-lg"
            aria-label="Уменьшить количество"
          >
            −
          </button>
          <span className="font-semibold w-8 text-center">{quantity}</span>
          <button
            onClick={handleIncrease}
            className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center text-lg"
            aria-label="Увеличить количество"
          >
            +
          </button>
        </div>
        <span className="font-bold text-lg">
          {formatPrice(cartItem.totalPrice * quantity, cartItem.menuItem.currency)}
        </span>
      </div>
    </div>
  )
}

