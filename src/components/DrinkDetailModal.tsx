import { motion, AnimatePresence } from 'framer-motion'
import { X, Droplet, Clock, Award, Sparkles } from 'lucide-react'
import { Drink } from '../types'

interface DrinkDetailModalProps {
  drink: Drink | null
  onClose: () => void
}

function DrinkDetailModal({ drink, onClose }: DrinkDetailModalProps) {
  if (!drink) return null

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
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="glass-strong rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="sticky top-0 glass-strong border-b border-white/10 p-6 flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-3xl font-bold">{drink.name}</h2>
                {drink.era && (
                  <span className={`text-xs px-3 py-1 rounded-full border font-semibold ${eraColors[drink.era]}`}>
                    {drink.era.toUpperCase()}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-400">
                <span>{drink.category}</span>
                <span>•</span>
                <span className={`text-xs px-2 py-1 rounded-full border ${strengthColors[drink.alcoholContent]}`}>
                  {drink.alcoholContent.toUpperCase()}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="glass rounded-full p-2 hover:bg-white/20 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Image */}
            <div className="flex justify-center">
              {drink.image && drink.image.startsWith('/') ? (
                <img 
                  src={drink.image} 
                  alt={drink.name}
                  className="w-32 h-32 object-cover rounded-2xl shadow-2xl border border-white/20"
                />
              ) : (
                <div className="text-8xl">{drink.image || '🍹'}</div>
              )}
            </div>

            {/* Description */}
            <div>
              <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary-400" />
                Description
              </h3>
              <p className="text-gray-300 leading-relaxed">{drink.description}</p>
            </div>

            {/* Ingredients */}
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Droplet className="w-5 h-5 text-primary-400" />
                Ingredients
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {drink.ingredients.map((ingredient, index) => (
                  <div
                    key={index}
                    className="glass rounded-lg px-4 py-2 flex items-center gap-2"
                  >
                    <span className="w-2 h-2 rounded-full bg-primary-400"></span>
                    <span className="text-sm">{ingredient}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Flavor Profile */}
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Award className="w-5 h-5 text-primary-400" />
                Flavor Profile
              </h3>
              <div className="flex flex-wrap gap-2">
                {drink.flavorProfile.map((flavor, index) => (
                  <span
                    key={index}
                    className="text-sm text-primary-300 bg-primary-500/20 rounded-full px-4 py-2 border border-primary-500/30"
                  >
                    {flavor}
                  </span>
                ))}
              </div>
            </div>

            {/* Additional Info */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
              <div>
                <div className="text-xs text-gray-400 mb-1">Category</div>
                <div className="text-sm font-semibold">{drink.category}</div>
              </div>
              <div>
                <div className="text-xs text-gray-400 mb-1">Alcohol Content</div>
                <div className="text-sm font-semibold capitalize">{drink.alcoholContent}</div>
              </div>
              {drink.era && (
                <div>
                  <div className="text-xs text-gray-400 mb-1">Era</div>
                  <div className="text-sm font-semibold capitalize">{drink.era}</div>
                </div>
              )}
              {drink.price && (
                <div>
                  <div className="text-xs text-gray-400 mb-1">Price</div>
                  <div className="text-sm font-semibold">${drink.price.toFixed(2)}</div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default DrinkDetailModal

