'use client'

import { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { initTelegramWebApp } from '@/lib/telegram'
import { MenuData, Category, MenuItem, MenuOption } from '@/types'
import { formatPrice } from '@/lib/cart'
import { Switch } from '@/components/Switch'

interface ProductInfo {
  id: string
  name: string
  dishIds: number[]
}

export default function SellerMenuPage() {
  const router = useRouter()
  const [menuData, setMenuData] = useState<MenuData | null>(null)
  const [activeTab, setActiveTab] = useState<'dishes' | 'products'>('dishes')
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null)
  
  // Состояние для включенных/выключенных блюд (по умолчанию все включены)
  const [enabledDishes, setEnabledDishes] = useState<Set<number>>(new Set())
  
  // Состояние для включенных/выключенных продуктов (по умолчанию все включены)
  const [enabledProducts, setEnabledProducts] = useState<Set<string>>(new Set())

  useEffect(() => {
    initTelegramWebApp()
    
    fetch('/mainmenu.json')
      .then(res => res.json())
      .then(data => {
        setMenuData(data)
        // Инициализируем все блюда как включенные
        const allDishIds = data.categories.flatMap((cat: Category) => 
          cat.items.map((item: MenuItem) => item.id)
        )
        setEnabledDishes(new Set(allDishIds))
        
        // Устанавливаем первую категорию как выбранную по умолчанию
        if (data.categories.length > 0) {
          setSelectedCategoryId(data.categories[0].id)
        }
        
        // Инициализируем все продукты как включенные
        const allProductIds = new Set<string>()
        data.categories.forEach((cat: Category) => {
          cat.items.forEach((item: MenuItem) => {
            item.optionGroups?.forEach(group => {
              group.options.forEach((option: MenuOption) => {
                allProductIds.add(option.id)
              })
            })
          })
        })
        setEnabledProducts(allProductIds)
      })
      .catch(err => console.error('Failed to load menu:', err))
  }, [])

  // Извлекаем все уникальные продукты из всех блюд
  const products = useMemo<ProductInfo[]>(() => {
    if (!menuData) return []
    
    const productMap = new Map<string, { name: string; dishIds: Set<number> }>()
    
    menuData.categories.forEach((category: Category) => {
      category.items.forEach((item: MenuItem) => {
        item.optionGroups?.forEach(group => {
          group.options.forEach((option: MenuOption) => {
            if (!productMap.has(option.id)) {
              productMap.set(option.id, { name: option.name, dishIds: new Set() })
            }
            productMap.get(option.id)!.dishIds.add(item.id)
          })
        })
      })
    })
    
    return Array.from(productMap.entries()).map(([id, info]) => ({
      id,
      name: info.name,
      dishIds: Array.from(info.dishIds)
    }))
  }, [menuData])

  const handleDishToggle = (dishId: number) => {
    setEnabledDishes(prev => {
      const newSet = new Set(prev)
      if (newSet.has(dishId)) {
        newSet.delete(dishId)
      } else {
        newSet.add(dishId)
      }
      return newSet
    })
  }

  const handleProductToggle = (productId: string) => {
    setEnabledProducts(prev => {
      const newSet = new Set(prev)
      if (newSet.has(productId)) {
        newSet.delete(productId)
      } else {
        newSet.add(productId)
      }
      return newSet
    })
  }

  // Получаем количество блюд, использующих продукт
  const getProductUsageCount = (productId: string): number => {
    const product = products.find(p => p.id === productId)
    return product ? product.dishIds.length : 0
  }

  const handleTabChange = (tab: 'dishes' | 'products') => {
    setActiveTab(tab)
  }

  const handleCategoryChange = (categoryId: number) => {
    setSelectedCategoryId(categoryId)
  }

  // Получаем выбранную категорию
  const selectedCategory = menuData?.categories.find(cat => cat.id === selectedCategoryId)

  return (
    <div className="min-h-screen bg-white pb-20">
      <div className="sticky top-0 bg-white border-b border-gray-200 z-10">
        <div className="px-4 py-3">
          <h1 className="text-lg font-semibold mb-3">Меню</h1>
          <div className="flex gap-2">
            <button
              onClick={() => handleTabChange('dishes')}
              className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'dishes'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700'
              }`}
              aria-label="Блюда"
            >
              Блюда
            </button>
            <button
              onClick={() => handleTabChange('products')}
              className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'products'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700'
              }`}
              aria-label="Продукты"
            >
              Продукты
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 py-4">
        {activeTab === 'dishes' ? (
          <div>
            {/* Горизонтальная навигация по категориям */}
            <div className="mb-4 overflow-x-auto scrollbar-hide">
              <div className="flex gap-2 pb-2">
                {menuData?.categories.map((category: Category) => (
                  <button
                    key={category.id}
                    onClick={() => handleCategoryChange(category.id)}
                    className={`
                      flex-shrink-0 px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap
                      ${selectedCategoryId === category.id
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }
                    `}
                    aria-label={`Категория ${category.name}`}
                    aria-pressed={selectedCategoryId === category.id}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Блюда выбранной категории */}
            {selectedCategory && (
              <div className="space-y-2">
                {selectedCategory.items.map((item: MenuItem) => {
                  const isEnabled = enabledDishes.has(item.id)
                  
                  return (
                    <div
                      key={item.id}
                      className={`bg-gray-50 rounded-lg p-4 border ${
                        isEnabled ? 'border-gray-200' : 'border-gray-300 opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-shrink-0">
                          <div className="relative w-20 h-20 rounded-lg overflow-hidden">
                            <Image
                              src="/images/photo_food.jpg"
                              alt={item.name}
                              fill
                              className="object-cover"
                              sizes="80px"
                            />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`font-semibold ${!isEnabled ? 'line-through text-gray-500' : ''}`}>
                            {item.name}
                          </p>
                          {item.base && (
                            <p className="text-sm text-gray-600 mt-1">{item.base}</p>
                          )}
                          {item.size && (
                            <p className="text-sm text-gray-600 mt-1">Размер: {item.size}</p>
                          )}
                          <p className="text-sm text-gray-500 mt-1">
                            {formatPrice(item.price, item.currency)}
                          </p>
                        </div>
                        <div className="flex-shrink-0">
                          <Switch
                            checked={isEnabled}
                            onChange={() => handleDishToggle(item.id)}
                            ariaLabel={`${isEnabled ? 'Скрыть' : 'Показать'} блюдо ${item.name}`}
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {products.map((product) => {
              const isEnabled = enabledProducts.has(product.id)
              const usageCount = getProductUsageCount(product.id)
              
              return (
                <div
                  key={product.id}
                  className={`bg-gray-50 rounded-lg p-4 border ${
                    isEnabled ? 'border-gray-200' : 'border-gray-300 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className={`font-semibold ${!isEnabled ? 'line-through text-gray-500' : ''}`}>
                        {product.name}
                      </p>
                      {!isEnabled && usageCount > 0 && (
                        <p className="text-sm text-orange-600 mt-1">
                          Используется в {usageCount} {usageCount === 1 ? 'блюде' : usageCount < 5 ? 'блюдах' : 'блюдах'}
                        </p>
                      )}
                    </div>
                    <div className="flex-shrink-0">
                      <Switch
                        checked={isEnabled}
                        onChange={() => handleProductToggle(product.id)}
                        ariaLabel={`${isEnabled ? 'Исключить' : 'Включить'} продукт ${product.name}`}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Навигация */}
      <div className="fixed bottom-4 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 flex gap-3">
        <button
          onClick={() => router.push('/seller/orders')}
          className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-medium transition-colors hover:bg-gray-200"
          aria-label="Заказы"
        >
          Заказы
        </button>
        <button
          onClick={() => router.push('/seller/menu')}
          className="flex-1 bg-blue-500 text-white py-2 rounded-lg font-medium transition-colors hover:bg-blue-600"
          aria-label="Меню"
        >
          Меню
        </button>
      </div>
    </div>
  )
}
