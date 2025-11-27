import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, ArrowLeft, CheckCircle2 } from 'lucide-react'
import PreferenceSelector from '../components/PreferenceSelector'
import DrinkCard from '../components/DrinkCard'
import DrinkDetailModal from '../components/DrinkDetailModal'
import { Drink, UserPreferences } from '../types'
import { getRecommendation, generateMessage } from '../services/aiService'
import { getInventoryMatch, isMakeableWithInventory } from '../services/inventoryService'

function DrinkSelector() {
  const [step, setStep] = useState<'preferences' | 'results'>('preferences')
  const [recommendedDrinks, setRecommendedDrinks] = useState<Drink[]>([])
  const [bartenderMessage, setBartenderMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedDrink, setSelectedDrink] = useState<Drink | null>(null)
  const [lastPreferences, setLastPreferences] = useState<UserPreferences | null>(null)
  const [selectedDrinkIds, setSelectedDrinkIds] = useState<Set<string>>(new Set())

  const handleGetRecommendations = async (userPrefs: UserPreferences) => {
    setLoading(true)
    setLastPreferences(userPrefs)
    setSelectedDrinkIds(new Set())
    
    try {
      const recommendations = await getRecommendation(userPrefs)
      const message = generateMessage(userPrefs, recommendations)
      
      setRecommendedDrinks(recommendations)
      setBartenderMessage(message)
      setStep('results')
    } catch (error) {
      console.error('Error getting recommendations:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setStep('preferences')
    setRecommendedDrinks([])
    setBartenderMessage('')
    setLastPreferences(null)
    setSelectedDrinkIds(new Set())
  }

  const inventoryActive = Boolean(
    lastPreferences?.availableSpirits?.length || lastPreferences?.availableIngredients?.length
  )
  const makeableCount = inventoryActive
    ? recommendedDrinks.filter(drink => lastPreferences && isMakeableWithInventory(drink, lastPreferences)).length
    : 0

  const toggleSelectDrink = (drink: Drink) => {
    setSelectedDrinkIds(prev => {
      const next = new Set(prev)
      if (next.has(drink.id)) {
        next.delete(drink.id)
      } else {
        next.add(drink.id)
      }
      return next
    })
  }

  const selectedDrinks = recommendedDrinks.filter(d => selectedDrinkIds.has(d.id))

  const shoppingList = (() => {
    if (!lastPreferences || selectedDrinks.length === 0) return []
    if (!inventoryActive) return []

    const missingSet = new Set<string>()
    selectedDrinks.forEach(drink => {
      const { missingIngredients } = getInventoryMatch(drink, lastPreferences)
      missingIngredients.forEach(item => missingSet.add(item))
    })
    return Array.from(missingSet)
  })()

  return (
    <div className="min-h-screen p-4 pb-20">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="w-8 h-8 text-primary-400" />
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary-400 to-purple-400 bg-clip-text text-transparent">
              Virtual Bartender
            </h1>
          </div>
          <p className="text-gray-300 text-lg">
            Let your virtual bartender help you find your perfect drink
          </p>
        </motion.div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {step === 'preferences' ? (
            <motion.div
              key="preferences"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <PreferenceSelector
                onSubmit={handleGetRecommendations}
                loading={loading}
              />
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              {/* Virtual Bartender Message */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-2xl p-6 mb-6"
              >
                <div className="flex items-start gap-4">
                  <div className="glass-strong rounded-full p-3">
                    <Sparkles className="w-6 h-6 text-primary-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold mb-2">Recommendation</h3>
                    <p className="text-gray-300">{bartenderMessage}</p>
                    {inventoryActive && recommendedDrinks.length > 0 && (
                      <div className="mt-3 text-sm text-primary-100 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          {makeableCount} of {recommendedDrinks.length} match your bar inventory; those show up first.
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* Results Grid with Grouping */}
              {recommendedDrinks.length > 0 && (
                <>
                  {/* Shopping List */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass rounded-2xl p-5 mb-6"
                  >
                    <div className="flex flex-wrap items-center gap-3 justify-between">
                      <div>
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                          <CheckCircle2 className="w-5 h-5 text-primary-400" />
                          Shopping List
                        </h3>
                        <p className="text-sm text-gray-400">
                          Select drinks to see what you need beyond your inventory.
                        </p>
                      </div>
                      <div className="text-sm text-gray-300">
                        Selected {selectedDrinks.length} / {recommendedDrinks.length}
                      </div>
                    </div>
                    <div className="mt-3">
                      {!inventoryActive && selectedDrinks.length > 0 && (
                        <p className="text-sm text-yellow-200">
                          Add inventory in preferences to generate a shopping list.
                        </p>
                      )}
                      {selectedDrinks.length === 0 && (
                        <p className="text-sm text-gray-400">
                          Tap &ldquo;Select&rdquo; on any drink card to build a shopping list.
                        </p>
                      )}
                      {inventoryActive && selectedDrinks.length > 0 && shoppingList.length === 0 && (
                        <p className="text-sm text-green-300">
                          You can make all selected drinks with what you have!
                        </p>
                      )}
                      {inventoryActive && shoppingList.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {shoppingList.map(item => (
                            <span
                              key={item}
                              className="glass rounded-full px-3 py-1 text-sm border border-primary-500/30"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>

                  {/* Perfect Matches Section - First 6 drinks (perfect matches) */}
                  {recommendedDrinks.length > 6 && (
                    <div className="mb-8">
                      <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                        Perfect Matches
                        <span className="text-sm text-gray-400 font-normal">
                          (All your selected flavors)
                        </span>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {recommendedDrinks.slice(0, 6).map((drink, index) => (
                          <motion.div
                            key={drink.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                          >
                            <DrinkCard
                              drink={drink}
                              onClick={() => setSelectedDrink(drink)}
                              selectable
                              selected={selectedDrinkIds.has(drink.id)}
                              onSelectToggle={() => toggleSelectDrink(drink)}
                            />
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Partial Matches Section - Remaining drinks */}
                  {recommendedDrinks.length > 6 && (
                    <div className="mb-8">
                      <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
                        Also Consider
                        <span className="text-sm text-gray-400 font-normal">
                          (Some of your selected flavors)
                        </span>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {recommendedDrinks.slice(6).map((drink, index) => (
                          <motion.div
                            key={drink.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                          >
                            <DrinkCard
                              drink={drink}
                              onClick={() => setSelectedDrink(drink)}
                              selectable
                              selected={selectedDrinkIds.has(drink.id)}
                              onSelectToggle={() => toggleSelectDrink(drink)}
                            />
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Single Grid if 6 or fewer drinks */}
                  {recommendedDrinks.length <= 6 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                      {recommendedDrinks.map((drink, index) => (
                        <motion.div
                          key={drink.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <DrinkCard
                            drink={drink}
                            onClick={() => setSelectedDrink(drink)}
                            selectable
                            selected={selectedDrinkIds.has(drink.id)}
                            onSelectToggle={() => toggleSelectDrink(drink)}
                          />
                        </motion.div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* Reset Button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleReset}
                className="glass-strong rounded-xl px-6 py-3 flex items-center gap-2 mx-auto hover:bg-white/30 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Try Again</span>
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Drink Detail Modal */}
        <DrinkDetailModal 
          drink={selectedDrink} 
          onClose={() => setSelectedDrink(null)} 
        />
      </div>
    </div>
  )
}

export default DrinkSelector
