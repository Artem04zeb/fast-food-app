import { Category, MenuItem } from '@/types'
import { formatPrice } from '@/lib/cart'
import { colors, commonStyles } from '@/lib/theme'

interface MenuCategoryProps {
  category: Category
  onItemClick: (item: MenuItem) => void
}

const MenuCategory = ({ category, onItemClick }: MenuCategoryProps) => {
  return (
    <div>
      {category.description && (
        <p className="text-sm mb-4" style={{ color: colors.text }}>{category.description}</p>
      )}
      <div className="space-y-3">
        {category.items.map((item: MenuItem) => (
          <button
            key={item.id}
            onClick={() => onItemClick(item)}
            className="w-full text-left rounded-lg p-4 transition-colors hover:opacity-90"
            style={commonStyles.card}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-lg" style={{ color: colors.textStrong }}>{item.name}</h3>
                {item.base && (
                  <p className="text-sm mt-1" style={{ color: colors.text }}>{item.base}</p>
                )}
                {item.size && (
                  <p className="text-sm mt-1" style={{ color: colors.text }}>Размер: {item.size}</p>
                )}
              </div>
              <div className="ml-4 text-right">
                <p className="font-bold text-lg" style={{ color: colors.primary }}>{formatPrice(item.price, item.currency)}</p>
                {item.optionGroups && item.optionGroups.length > 0 && (
                  <p className="text-xs mt-1" style={{ color: colors.text, opacity: 0.7 }}>Есть опции</p>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default MenuCategory

