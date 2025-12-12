'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { initTelegramWebApp } from '@/lib/telegram'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    initTelegramWebApp()
    
    // Определяем роль пользователя (в реальном приложении это будет из API)
    // Для примера используем localStorage или параметры Telegram
    const userRole = localStorage.getItem('userRole') || 'client'
    
    if (userRole === 'seller') {
      router.push('/seller/orders')
    } else {
      router.push('/client/menu')
    }
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <p className="text-gray-500">Загрузка...</p>
      </div>
    </div>
  )
}

