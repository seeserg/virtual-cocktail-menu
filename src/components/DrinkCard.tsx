import { useState } from 'react'
import { motion } from 'framer-motion'
import { Droplet } from 'lucide-react'
import { Drink } from '../types'

interface DrinkCardProps {
  drink: Drink
  onClick?: () => void
  selectable?: boolean
  selected?: boolean
  onSelectToggle?: () => void
}

function DrinkCard({ drink, onClick, selectable, selected, onSelectToggle }: DrinkCardProps) {
  const [imageError, setImageError] = useState(false)
  const strengthColors = {
    low: 'bg-green-500/20 text-green-400 border-green-500/30',
    medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    high: 'bg-red-500/20 text-red-400 border-red-500/30'
  }

  const eraColors = {
    classic: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    modern: 'bg-purple-500/20 text-purple-400 border-purple-500/30'
  }

  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      onClick={onClick}
      className="glass rounded-2xl p-6 h-full flex flex-col cursor-pointer hover:glass-strong transition-all relative"
    >
      {selectable && (
        <button
          onClick={(e) => {
            e.stopPropagation()
            onSelectToggle?.()
          }}
          className={`
            absolute top-3 right-3 rounded-full border px-3 py-1 text-xs font-semibold
            ${selected ? 'glass-strong border-primary-400 bg-primary-500/30' : 'glass border-white/20 hover:border-primary-400'}
          `}
        >
          {selected ? 'Selected' : 'Select'}
        </button>
      )}
      {/* Drink Image/Emoji */}
      <div className="mb-4 text-center flex items-center justify-center min-h-[96px]">
        {drink.image && drink.image.startsWith('/') && !imageError ? (
          <img 
            src={drink.image} 
            alt={drink.name}
            className="w-24 h-24 object-cover rounded-xl shadow-lg border border-white/20"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="text-6xl">{drink.image && !drink.image.startsWith('/') ? drink.image : '🍹'}</div>
        )}
      </div>

      {/* Drink Name */}
      <h3 className="text-2xl font-bold mb-2 text-center">{drink.name}</h3>

      {/* Category & Strength */}
      <div className="flex items-center justify-center gap-2 mb-3 flex-wrap">
        <span className="text-sm text-gray-400">{drink.category}</span>
        <span className="text-gray-600">•</span>
        <span className={`
          text-xs px-2 py-1 rounded-full border
          ${strengthColors[drink.alcoholContent]}
        `}>
          {drink.alcoholContent.toUpperCase()}
        </span>
        {drink.era && (
          <>
            <span className="text-gray-600">•</span>
            <span className={`text-xs px-2 py-1 rounded-full border ${eraColors[drink.era]}`}>
              {drink.era.toUpperCase()}
            </span>
          </>
        )}
      </div>

      {/* Description */}
      <p className="text-gray-300 text-sm mb-4 text-center flex-1">
        {drink.description}
      </p>

      {/* Ingredients */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <Droplet className="w-4 h-4 text-primary-400" />
          <span className="text-xs font-semibold text-gray-400">INGREDIENTS</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {drink.ingredients.slice(0, 3).map((ingredient, index) => (
            <span
              key={index}
              className="text-xs glass rounded-full px-2 py-1"
            >
              {ingredient}
            </span>
          ))}
          {drink.ingredients.length > 3 && (
            <span className="text-xs glass rounded-full px-2 py-1">
              +{drink.ingredients.length - 3} more
            </span>
          )}
        </div>
      </div>

      {/* Flavor Profile */}
      <div className="flex flex-wrap gap-1">
        {drink.flavorProfile.slice(0, 3).map((flavor, index) => (
          <span
            key={index}
            className="text-xs text-primary-300 bg-primary-500/10 rounded-full px-2 py-1"
          >
            {flavor}
          </span>
        ))}
      </div>
    </motion.div>
  )
}

export default DrinkCard
