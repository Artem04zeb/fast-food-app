import { CartItem, MenuItem } from '@/types'

export const calculateItemPrice = (item: MenuItem, selectedOptions: { [groupId: string]: string[] }): number => {
  let price = item.price
  
  if (item.optionGroups) {
    item.optionGroups.forEach(group => {
      const selected = selectedOptions[group.id] || []
      selected.forEach(optionId => {
        const option = group.options.find(opt => opt.id === optionId)
        if (option) {
          price += option.priceDelta
        }
      })
    })
  }
  
  return price
}

export const calculateCartTotal = (items: CartItem[]): number => {
  return items.reduce((total, item) => total + item.totalPrice * item.quantity, 0)
}

export const formatPrice = (price: number, currency: string = 'RUB'): string => {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
  }).format(price)
}

