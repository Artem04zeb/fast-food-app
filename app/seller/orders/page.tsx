'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { initTelegramWebApp } from '@/lib/telegram'
import { Order, CartItem, MenuItem } from '@/types'
import { formatPrice } from '@/lib/cart'

type OrderTab = 'NEW' | 'IN_PROGRESS' | 'ARCHIVED'

interface OrderAccordionProps {
  order: Order
  onStatusChange: (orderId: string, newStatus: Order['status']) => void
}

const OrderAccordion = ({ order, onStatusChange }: OrderAccordionProps) => {
  const [isExpanded, setIsExpanded] = useState(false)

  const handleToggle = () => {
    setIsExpanded(!isExpanded)
  }

  const handleAccept = (e: React.MouseEvent) => {
    e.stopPropagation()
    onStatusChange(order.id, 'IN_PROGRESS')
  }

  const handleComplete = (e: React.MouseEvent) => {
    e.stopPropagation()
    onStatusChange(order.id, 'ARCHIVED')
  }

  const getShortComposition = (items: CartItem[]): string => {
    return items
      .map(item => `${item.quantity}x ${item.menuItem.name}`)
      .join(', ')
  }

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString)
    return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  }

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden transition-all duration-200">
      <div
        onClick={handleToggle}
        className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <span className="font-semibold text-lg">#{order.orderNumber}</span>
              <span className="text-sm text-gray-500">
                {formatDate(order.createdAt)} {formatTime(order.createdAt)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-sm font-medium text-gray-700">
                {order.customerName}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm text-gray-600 truncate">
                {getShortComposition(order.items)}
              </span>
              <span className="font-bold text-lg whitespace-nowrap ml-2">
                {formatPrice(order.totalPrice)}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 ml-3">
            {order.status === 'NEW' && (
              <button
                onClick={handleAccept}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg font-medium text-sm whitespace-nowrap hover:bg-blue-600 transition-colors"
                aria-label="Принять заказ"
              >
                Принять
              </button>
            )}
            {order.status === 'IN_PROGRESS' && (
              <button
                onClick={handleComplete}
                className="px-4 py-2 bg-green-500 text-white rounded-lg font-medium text-sm whitespace-nowrap hover:bg-green-600 transition-colors"
                aria-label="Завершить заказ"
              >
                Готово
              </button>
            )}
            <div
              className={`transform transition-transform duration-200 ${
                isExpanded ? 'rotate-180' : ''
              }`}
            >
              <svg
                className="w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-4 pb-4 border-t border-gray-100">
          <div className="pt-4 space-y-3">
            <div>
              <h4 className="font-semibold text-sm text-gray-700 mb-2">Позиции:</h4>
              <div className="space-y-2">
                {order.items.map((item, index) => {
                  // Получаем названия опций из меню
                  const getOptionName = (groupId: string, optionId: string): string => {
                    const group = item.menuItem.optionGroups?.find(g => g.id === groupId)
                    const option = group?.options.find(o => o.id === optionId)
                    return option?.name || optionId
                  }

                  const hasExtras = Object.entries(item.selectedOptions).some(
                    ([groupId, optionIds]) => optionIds.length > 0 && groupId.includes('extras')
                  )
                  const hasRemovedItems = item.removedItems && item.removedItems.length > 0

                  return (
                    <div
                      key={index}
                      className="flex items-start justify-between bg-gray-50 rounded-lg p-3"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold">{item.quantity}x</span>
                          <span className="font-medium">{item.menuItem.name}</span>
                        </div>
                        {item.menuItem.size && (
                          <div className="text-xs text-gray-600 mt-1">
                            <span className="font-medium">Размер:</span> {item.menuItem.size}
                          </div>
                        )}
                        {hasExtras && (
                          <div className="text-xs text-gray-600 mt-1">
                            <span className="font-medium">Допы:</span>{' '}
                            {Object.entries(item.selectedOptions)
                              .filter(([groupId, optionIds]) => 
                                optionIds.length > 0 && groupId.includes('extras')
                              )
                              .flatMap(([groupId, optionIds]) =>
                                optionIds.map(optId => getOptionName(groupId, optId))
                              )
                              .join(', ')}
                          </div>
                        )}
                        {hasRemovedItems && (
                          <div className="text-xs text-red-600 mt-1">
                            <span className="font-medium">Убрать:</span>{' '}
                            {item.removedItems?.join(', ')}
                          </div>
                        )}
                      </div>
                      <div className="ml-3 text-right">
                        <span className="font-semibold">
                          {formatPrice(item.totalPrice * item.quantity, item.menuItem.currency)}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {order.comment && (
              <div>
                <h4 className="font-semibold text-sm text-gray-700 mb-1">Комментарий:</h4>
                <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">{order.comment}</p>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-gray-200">
              <span className="font-semibold text-lg">Итого:</span>
              <span className="font-bold text-xl">{formatPrice(order.totalPrice)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const generateMockOrders = (): Order[] => {
  const now = new Date()
  
  const mockMenuItems: MenuItem[] = [
    {
      id: 101,
      name: 'Яичница с томатами',
      price: 420,
      currency: 'RUB',
      optionGroups: [
        {
          id: 'free_extras',
          name: 'Бесплатные допы',
          type: 'multi_select',
          minSelections: 0,
          maxSelections: 5,
          options: [
            { id: 'free_jalapeno', name: 'Маринованный халапеньо', priceDelta: 0 },
            { id: 'free_chili', name: 'Чили перец свежий красный', priceDelta: 0 },
            { id: 'free_fried_onion', name: 'Фри лук', priceDelta: 0 },
          ],
        },
        {
          id: 'paid_extras',
          name: 'Платные допы',
          type: 'multi_select',
          minSelections: 0,
          maxSelections: 5,
          options: [
            { id: 'extra_cheese_mozzarella', name: 'Сыр моцарелла', priceDelta: 60 },
            { id: 'extra_bacon', name: 'Жареное мясо/бекон', priceDelta: 60 },
          ],
        },
      ],
    },
    {
      id: 201,
      name: 'Блюдо из риса/лапши (L)',
      price: 500,
      currency: 'RUB',
      size: 'L',
      base: 'белый рис',
      optionGroups: [
        {
          id: 'hot_extras',
          name: 'Горячие добавки',
          type: 'multi_select',
          minSelections: 0,
          maxSelections: 3,
          options: [
            { id: 'extra_mushrooms_cream', name: 'Грибы в сливочном соусе', priceDelta: 0 },
            { id: 'extra_soy_meat', name: 'Жареное соевое мясо', priceDelta: 0 },
          ],
        },
        {
          id: 'free_extras',
          name: 'Бесплатные допы',
          type: 'multi_select',
          minSelections: 0,
          maxSelections: 5,
          options: [
            { id: 'free_jalapeno', name: 'Маринованный халапеньо', priceDelta: 0 },
            { id: 'free_chili', name: 'Чили перец свежий красный', priceDelta: 0 },
          ],
        },
      ],
    },
    {
      id: 102,
      name: 'Яичница с вялеными томатами',
      price: 440,
      currency: 'RUB',
      optionGroups: [
        {
          id: 'paid_extras',
          name: 'Платные допы',
          type: 'multi_select',
          minSelections: 0,
          maxSelections: 5,
          options: [
            { id: 'extra_cheese_adige', name: 'Сыр адыгейский', priceDelta: 60 },
          ],
        },
      ],
    },
    {
      id: 202,
      name: 'Блюдо из риса/лапши (S)',
      price: 390,
      currency: 'RUB',
      size: 'S',
      base: 'удон',
      optionGroups: [
        {
          id: 'hot_extras',
          name: 'Горячие добавки',
          type: 'multi_select',
          minSelections: 0,
          maxSelections: 3,
          options: [
            { id: 'extra_eggplant_sote', name: 'Соте из баклажанов и томатов', priceDelta: 0 },
          ],
        },
      ],
    },
  ]

  const customerNames = ['Артем', 'Гена', 'Вася', 'Мария', 'Алексей', 'Дмитрий', 'Елена', 'Иван', 'Ольга', 'Сергей']
  
  const mockOrders: Order[] = [
    {
      id: 'mock-order-1',
      orderNumber: 15,
      customerName: 'Артем',
      items: [
        {
          menuItem: mockMenuItems[0],
          quantity: 1,
          selectedOptions: {
            free_extras: ['free_jalapeno', 'free_chili'],
            paid_extras: ['extra_cheese_mozzarella'],
          },
          totalPrice: 480,
          removedItems: ['помидоры'],
        },
      ],
      totalPrice: 480,
      status: 'NEW',
      createdAt: new Date(now.getTime() - 5 * 60000).toISOString(),
      restaurantName: 'Ещё',
      comment: 'Пожалуйста, сделать пожирнее',
    },
    {
      id: 'mock-order-2',
      orderNumber: 23,
      customerName: 'Гена',
      items: [
        {
          menuItem: mockMenuItems[1],
          quantity: 2,
          selectedOptions: {
            hot_extras: ['extra_mushrooms_cream', 'extra_soy_meat'],
            free_extras: ['free_jalapeno'],
          },
          totalPrice: 500,
          removedItems: ['авокадо'],
        },
      ],
      totalPrice: 1000,
      status: 'NEW',
      createdAt: new Date(now.getTime() - 15 * 60000).toISOString(),
      restaurantName: 'Ещё',
      comment: 'Очень острое, пожалуйста!',
    },
    {
      id: 'mock-order-3',
      orderNumber: 42,
      customerName: 'Вася',
      items: [
        {
          menuItem: mockMenuItems[2],
          quantity: 1,
          selectedOptions: {
            paid_extras: ['extra_cheese_adige'],
          },
          totalPrice: 500,
          removedItems: [],
        },
        {
          menuItem: mockMenuItems[3],
          quantity: 1,
          selectedOptions: {
            hot_extras: ['extra_eggplant_sote'],
          },
          totalPrice: 390,
          removedItems: ['лук'],
        },
      ],
      totalPrice: 890,
      status: 'IN_PROGRESS',
      createdAt: new Date(now.getTime() - 30 * 60000).toISOString(),
      restaurantName: 'Ещё',
      comment: 'Без комментариев',
    },
    {
      id: 'mock-order-4',
      orderNumber: 67,
      customerName: 'Мария',
      items: [
        {
          menuItem: mockMenuItems[0],
          quantity: 1,
          selectedOptions: {
            free_extras: ['free_fried_onion'],
            paid_extras: ['extra_bacon'],
          },
          totalPrice: 480,
          removedItems: ['салат айсберг'],
        },
      ],
      totalPrice: 480,
      status: 'ARCHIVED',
      createdAt: new Date(now.getTime() - 2 * 60 * 60000).toISOString(),
      restaurantName: 'Ещё',
      comment: 'Спасибо!',
    },
    {
      id: 'mock-order-5',
      orderNumber: 89,
      customerName: 'Алексей',
      items: [
        {
          menuItem: mockMenuItems[1],
          quantity: 1,
          selectedOptions: {
            hot_extras: ['extra_mushrooms_cream'],
            free_extras: ['free_chili', 'free_jalapeno'],
          },
          totalPrice: 500,
          removedItems: ['помидоры', 'авокадо'],
        },
      ],
      totalPrice: 500,
      status: 'ARCHIVED',
      createdAt: new Date(now.getTime() - 3 * 60 * 60000).toISOString(),
      restaurantName: 'Ещё',
    },
  ]

  return mockOrders
}

export default function SellerOrdersPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<OrderTab>('NEW')
  const [orders, setOrders] = useState<Order[]>([])

  const loadOrders = useCallback(() => {
    try {
      const savedOrders = localStorage.getItem('orders')
      
      // Если заказов нет или это пустая строка/пустой массив, создаем mock-заказы
      if (!savedOrders || savedOrders.trim() === '' || savedOrders === '[]') {
        const mockOrders = generateMockOrders()
        localStorage.setItem('orders', JSON.stringify(mockOrders))
        setOrders(mockOrders)
        return
      }
      
      const parsedOrders = JSON.parse(savedOrders) as Order[]
      
      // Проверяем, что это валидный массив и он не пустой
      if (!Array.isArray(parsedOrders) || parsedOrders.length === 0) {
        const mockOrders = generateMockOrders()
        localStorage.setItem('orders', JSON.stringify(mockOrders))
        setOrders(mockOrders)
        return
      }
      
      // Проверяем, есть ли активные заказы (NEW или IN_PROGRESS)
      const hasActiveOrders = parsedOrders.some(
        order => order.status === 'NEW' || order.status === 'IN_PROGRESS'
      )
      
      // Если все заказы в архиве, пересоздаем mock-заказы
      if (!hasActiveOrders) {
        const mockOrders = generateMockOrders()
        // Фильтруем mock-заказы, исключая те, которые уже существуют
        const existingIds = new Set(parsedOrders.map((o) => o.id))
        const newMockOrders = mockOrders.filter((order) => !existingIds.has(order.id))
        // Сохраняем архивные заказы вместе с новыми mock-заказами
        const allOrders = [...parsedOrders, ...newMockOrders]
        localStorage.setItem('orders', JSON.stringify(allOrders))
        setOrders(allOrders)
        return
      }
      
      // Миграция: добавляем недостающие поля для старых заказов
      const customerNames = ['Артем', 'Гена', 'Вася', 'Мария', 'Алексей', 'Дмитрий', 'Елена', 'Иван', 'Ольга', 'Сергей']
      const migratedOrders = parsedOrders.map((order) => {
        if (!order.orderNumber || !order.customerName) {
          return {
            ...order,
            orderNumber: order.orderNumber || (Math.floor(Math.random() * 100) + 1),
            customerName: order.customerName || customerNames[Math.floor(Math.random() * customerNames.length)]
          }
        }
        return order
      })
      
      // Сохраняем мигрированные заказы обратно в localStorage
      localStorage.setItem('orders', JSON.stringify(migratedOrders))
      
      // Сортируем: новые сверху
      const sortedOrders = migratedOrders.sort((a: Order, b: Order) => {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })
      setOrders(sortedOrders)
    } catch (e) {
      console.error('Failed to load orders', e)
      // Если ошибка при парсинге, создаем новые mock-заказы
      const mockOrders = generateMockOrders()
      localStorage.setItem('orders', JSON.stringify(mockOrders))
      setOrders(mockOrders)
    }
  }, [])

  useEffect(() => {
    initTelegramWebApp()
    
    // Загружаем заказы при монтировании компонента
    loadOrders()
    
    // Подписываемся на изменения localStorage (для обновления при создании новых заказов)
    const handleStorageChange = () => {
      loadOrders()
    }
    
    window.addEventListener('storage', handleStorageChange)
    
    // Проверяем изменения каждые 2 секунды (так как storage event не срабатывает в той же вкладке)
    const interval = setInterval(loadOrders, 2000)
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      clearInterval(interval)
    }
  }, [loadOrders])

  const filteredOrders = orders.filter(order => {
    const matches = order.status === activeTab
    return matches
  })

  // Отладочная информация (можно удалить после исправления)
  useEffect(() => {
    console.log('Orders:', orders)
    console.log('Active tab:', activeTab)
    console.log('Filtered orders:', filteredOrders)
  }, [orders, activeTab, filteredOrders])

  const handleOrderStatusChange = (orderId: string, newStatus: Order['status']) => {
    setOrders(prevOrders => {
      const updatedOrders = prevOrders.map(order =>
        order.id === orderId ? { ...order, status: newStatus } : order
      )
      localStorage.setItem('orders', JSON.stringify(updatedOrders))
      return updatedOrders
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="sticky top-0 bg-white border-b border-gray-200 z-10">
        <div className="px-4 py-3">
          <h1 className="text-lg font-semibold mb-3">Заказы</h1>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('NEW')}
              className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'NEW'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700'
              }`}
              aria-label="Новые заказы"
            >
              Новые
            </button>
            <button
              onClick={() => setActiveTab('IN_PROGRESS')}
              className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'IN_PROGRESS'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700'
              }`}
              aria-label="Заказы в работе"
            >
              В работе
            </button>
            <button
              onClick={() => setActiveTab('ARCHIVED')}
              className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'ARCHIVED'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700'
              }`}
              aria-label="Архив заказов"
            >
              Архив
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 py-4">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Нет заказов в этой категории</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredOrders.map((order) => (
              <OrderAccordion
                key={order.id}
                order={order}
                onStatusChange={handleOrderStatusChange}
              />
            ))}
          </div>
        )}
      </div>

      {/* Навигация */}
      <div className="fixed bottom-4 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 flex gap-3">
        <button
          onClick={() => router.push('/seller/orders')}
          className="flex-1 bg-blue-500 text-white py-2 rounded-lg font-medium"
          aria-label="Заказы"
        >
          Заказы
        </button>
        <button
          onClick={() => router.push('/seller/menu')}
          className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-medium"
          aria-label="Меню"
        >
          Меню
        </button>
      </div>
    </div>
  )
}
