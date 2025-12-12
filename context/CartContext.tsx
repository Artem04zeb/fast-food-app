'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { CartItem, MenuItem } from '@/types'
import { calculateItemPrice } from '@/lib/cart'

interface CartContextType {
  items: CartItem[]
  addToCart: (menuItem: MenuItem, selectedOptions: { [groupId: string]: string[] }) => void
  removeFromCart: (itemId: number, selectedOptionsKey: string) => void
  updateQuantity: (itemId: number, selectedOptionsKey: string, quantity: number) => void
  clearCart: () => void
  getTotalItems: () => number
  getTotalPrice: () => number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([])

  useEffect(() => {
    const savedCart = localStorage.getItem('cart')
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart))
      } catch (e) {
        console.error('Failed to load cart from localStorage', e)
      }
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items))
  }, [items])

  const getOptionsKey = (selectedOptions: { [groupId: string]: string[] }): string => {
    return Object.keys(selectedOptions)
      .sort()
      .map(key => `${key}:${selectedOptions[key].sort().join(',')}`)
      .join('|')
  }

  const addToCart = (menuItem: MenuItem, selectedOptions: { [groupId: string]: string[] }) => {
    const optionsKey = getOptionsKey(selectedOptions)
    const totalPrice = calculateItemPrice(menuItem, selectedOptions)

    setItems(prevItems => {
      const existingItemIndex = prevItems.findIndex(
        item => item.menuItem.id === menuItem.id && getOptionsKey(item.selectedOptions) === optionsKey
      )

      if (existingItemIndex >= 0) {
        const updatedItems = [...prevItems]
        updatedItems[existingItemIndex].quantity += 1
        return updatedItems
      }

      return [
        ...prevItems,
        {
          menuItem,
          quantity: 1,
          selectedOptions,
          totalPrice,
        },
      ]
    })
  }

  const removeFromCart = (itemId: number, selectedOptionsKey: string) => {
    setItems(prevItems =>
      prevItems.filter(
        item => !(item.menuItem.id === itemId && getOptionsKey(item.selectedOptions) === selectedOptionsKey)
      )
    )
  }

  const updateQuantity = (itemId: number, selectedOptionsKey: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId, selectedOptionsKey)
      return
    }

    setItems(prevItems =>
      prevItems.map(item => {
        if (item.menuItem.id === itemId && getOptionsKey(item.selectedOptions) === selectedOptionsKey) {
          return { ...item, quantity }
        }
        return item
      })
    )
  }

  const clearCart = () => {
    setItems([])
  }

  const getTotalItems = () => {
    return items.reduce((total, item) => total + item.quantity, 0)
  }

  const getTotalPrice = () => {
    return items.reduce((total, item) => total + item.totalPrice * item.quantity, 0)
  }

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalItems,
        getTotalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

