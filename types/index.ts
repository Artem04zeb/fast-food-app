export interface Restaurant {
  id: number
  name: string
  address: string
  studentDiscountPercent: number
}

export interface MenuOption {
  id: string
  name: string
  price?: number
  priceDelta: number
}

export interface OptionGroup {
  id: string
  name: string
  type: 'multi_select' | 'single_select'
  minSelections: number
  maxSelections: number
  required?: boolean
  options: MenuOption[]
}

export interface MenuItem {
  id: number
  name: string
  description?: string
  price: number
  currency: string
  base?: string
  size?: string
  optionGroups?: OptionGroup[]
}

export interface Category {
  id: number
  name: string
  slug: string
  description: string
  items: MenuItem[]
}

export interface MenuData {
  restaurant: Restaurant
  categories: Category[]
}

export interface CartItem {
  menuItem: MenuItem
  quantity: number
  selectedOptions: {
    [groupId: string]: string[]
  }
  totalPrice: number
  removedItems?: string[] // Что убрать из блюда
}

export interface Order {
  id: string
  orderNumber: number // Номер заказа от 1 до 100
  customerName: string // Имя клиента
  items: CartItem[]
  totalPrice: number
  status: 'NEW' | 'IN_PROGRESS' | 'ARCHIVED'
  createdAt: string
  restaurantName: string
  comment?: string
}

export interface User {
  id: number
  firstName: string
  lastName?: string
  username?: string
  isPremium?: boolean
  role: 'client' | 'seller'
  status?: string
}

