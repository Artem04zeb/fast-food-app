import Image from 'next/image'
import { Restaurant } from '@/types'
import { colors } from '@/lib/theme'

interface RestaurantHeaderProps {
  restaurant: Restaurant
}

const RestaurantHeader = ({ restaurant }: RestaurantHeaderProps) => {
  return (
    <div className="px-4 py-3 sticky top-0 z-10" style={{ background: colors.surface, borderBottom: `1px solid ${colors.border}` }}>
      <div className="flex items-center gap-3">
        <div className="flex-shrink-0">
          <Image
            src="/images/logo.jpg"
            alt="ЕщЁ Что-то новенькое"
            width={60}
            height={60}
            className="rounded-lg object-cover"
          />
        </div>
        <div className="flex-1">
          <h1 className="text-xl font-bold" style={{ color: colors.textStrong }}>{restaurant.name}</h1>
          <p className="text-sm mt-1" style={{ color: colors.text }}>{restaurant.address}</p>
        </div>
      </div>
      {/* {restaurant.studentDiscountPercent > 0 && (
        <p className="text-sm mt-1" style={{ color: colors.primary }}>
          Скидка для студентов: {restaurant.studentDiscountPercent}%
        </p>
      )} */}
    </div>
  )
}

export default RestaurantHeader

