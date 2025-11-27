import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, ArrowRight, Wine, Palette, Shuffle, Boxes, Droplet, Plus, ChevronDown, ChevronRight } from 'lucide-react'
import { UserPreferences } from '../types'
import { categories } from '../data/drinks'
import { commonIngredients } from '../data/inventory'

interface PreferenceSelectorProps {
  onSubmit: (preferences: UserPreferences) => void
  loading: boolean
}

function PreferenceSelector({ onSubmit, loading }: PreferenceSelectorProps) {
  const [step, setStep] = useState(0)
  const [preferences, setPreferences] = useState<UserPreferences>({})
  const [startChoice, setStartChoice] = useState<'spirit' | 'flavor' | 'surprise' | null>(null)
  const [customIngredient, setCustomIngredient] = useState('')
  const [inventoryOpen, setInventoryOpen] = useState(false)

  // Base spirits (excluding 'All')
  const baseSpirits = categories.filter(cat => cat !== 'All')
  const ingredientOptions = Array.from(new Set(commonIngredients))

  const flavorOptions = ['Sweet', 'Sour', 'Bitter', 'Refreshing', 'Spicy', 'Creamy', 'Tropical', 'Herbal', 'Smoky', 'Fruity']

  // Optional: Classic or Modern preference
  const questions: Array<{id: string, question: string, options: string[]}> = [
    {
      id: 'era',
      question: 'Prefer classic or modern cocktails?',
      options: ['Classic', 'Modern', 'Either']
    }
  ]

  const handleSelect = (questionId: string, value: string) => {
    const key = questionId as keyof UserPreferences
    
    // Special handling for flavors - allow multiple selections
    if (questionId === 'flavor') {
      setPreferences(prev => {
        const currentFlavors = (prev.flavors || []) as string[]
        const valueLower = value.toLowerCase()
        const isSelected = currentFlavors.includes(valueLower)
        
        return {
          ...prev,
          flavors: isSelected
            ? currentFlavors.filter(f => f !== valueLower)
            : [...currentFlavors, valueLower]
        }
      })
    } else if (questionId === 'era') {
      // Special handling for era - map "Either" to undefined
      const eraValue = value.toLowerCase()
      setPreferences(prev => ({
        ...prev,
        era: eraValue === 'either' ? undefined : eraValue as 'classic' | 'modern'
      }))
    } else {
      // Single selection for other questions
      setPreferences(prev => ({
        ...prev,
        [key]: value.toLowerCase()
      }))
    }
  }

  const toggleInventoryItem = (type: 'spirit' | 'ingredient', value: string) => {
    const key = type === 'spirit' ? 'availableSpirits' : 'availableIngredients'
    const valueLower = value.toLowerCase()

    setPreferences(prev => {
      const current = (prev[key as keyof UserPreferences] as string[]) || []
      const exists = current.includes(valueLower)
      const updated = exists
        ? current.filter(item => item !== valueLower)
        : [...current, valueLower]

      return {
        ...prev,
        [key]: updated
      }
    })
  }

  const handleAddCustomIngredient = () => {
    const trimmed = customIngredient.trim()
    if (!trimmed) return

    toggleInventoryItem('ingredient', trimmed)
    setCustomIngredient('')
  }

  const formatLabel = (value: string) => value
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')

  const handleStartChoice = (choice: 'spirit' | 'flavor' | 'surprise') => {
    if (choice === 'surprise') {
      // Immediately submit with surprise flag
      onSubmit({ ...preferences, startWith: 'surprise' })
    } else {
      setStartChoice(choice)
      setPreferences(prev => ({ ...prev, startWith: choice }))
      setStep(1)
    }
  }

  const handleNext = () => {
    // After selecting base spirit or flavor, optionally ask about era preference
    if (step === 1) {
      // If there are questions, go to first question, otherwise submit
      if (questions.length > 0) {
        setStep(2)
      } else {
        onSubmit(preferences)
      }
    } else if (step >= 2 && step < questions.length + 1) {
      // Submit after optional questions
      onSubmit(preferences)
    } else {
      onSubmit(preferences)
    }
  }

  const handleBack = () => {
    if (step === 1) {
      // Go back to start choice
      setStartChoice(null)
      setStep(0)
    } else if (step === 2) {
      // Go back to base spirit/flavor selection
      setStep(1)
    } else if (step > 0) {
      setStep(step - 1)
    }
  }

  const getCurrentQuestion = () => {
    if (step === 0) {
      return {
        id: 'start',
        question: 'How would you like to start?',
        type: 'choice'
      }
    }
    if (step === 1) {
      if (startChoice === 'spirit') {
        return {
          id: 'baseSpirit',
          question: 'Which base spirit do you prefer?',
          type: 'spirit',
          options: baseSpirits
        }
      } else {
        return {
          id: 'flavor',
          question: 'What flavors do you enjoy?',
          type: 'flavor',
          options: flavorOptions
        }
      }
    }
    // Step 2+ are the mood/strength/occasion questions
    const questionIndex = step - 2
    return questions[questionIndex]
  }

  const currentQuestion = getCurrentQuestion()
  const selectedValue = preferences[currentQuestion.id as keyof UserPreferences]
  // Era question is optional - if "Either" is selected, we can skip it
  const totalSteps = 1 + 1 + (questions.length > 0 ? 1 : 0) // start choice + base/flavor + optional era question
  const hasInventorySelection = Boolean(
    (preferences.availableSpirits && preferences.availableSpirits.length > 0) ||
    (preferences.availableIngredients && preferences.availableIngredients.length > 0)
  )

  return (
    <div className="glass rounded-3xl p-8 md:p-12">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-gray-400 mb-2">
          <span>Step {step + 1} of {totalSteps}</span>
          <span>{Math.round(((step + 1) / totalSteps) * 100)}%</span>
        </div>
        <div className="h-2 bg-dark-700 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-primary-500 to-purple-500"
            initial={{ width: 0 }}
            animate={{ width: `${((step + 1) / totalSteps) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="glass-strong rounded-full p-3">
              <Sparkles className="w-6 h-6 text-primary-400" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold">
              {currentQuestion.question}
            </h2>
          </div>

          {/* Start Choice Screen */}
          {step === 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <motion.button
                whileHover={{ scale: 1.05, y: -4 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleStartChoice('spirit')}
                className="glass rounded-2xl p-8 text-center hover:glass-strong transition-all border-2 border-transparent hover:border-primary-400"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Wine className="w-12 h-12 mx-auto mb-4 text-primary-400" />
                <h3 className="text-2xl font-bold mb-2">Base Spirit</h3>
                <p className="text-gray-400">Choose by your preferred spirit</p>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05, y: -4 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleStartChoice('flavor')}
                className="glass rounded-2xl p-8 text-center hover:glass-strong transition-all border-2 border-transparent hover:border-primary-400"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Palette className="w-12 h-12 mx-auto mb-4 text-purple-400" />
                <h3 className="text-2xl font-bold mb-2">Flavor Profile</h3>
                <p className="text-gray-400">Choose by taste preferences</p>
              </motion.button>
            </div>
          )}

          {/* Surprise Me Option */}
          {step === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex justify-center"
            >
              <motion.button
                whileHover={{ scale: 1.05, y: -4 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleStartChoice('surprise')}
                className="glass-strong rounded-2xl px-12 py-6 text-center hover:bg-white/30 transition-all border-2 border-transparent hover:border-yellow-400 bg-gradient-to-r from-yellow-500/20 to-orange-500/20"
              >
                <Shuffle className="w-10 h-10 mx-auto mb-3 text-yellow-400" />
                <h3 className="text-2xl font-bold mb-2">Surprise Me!</h3>
                <p className="text-gray-300">Get 3 random cocktails</p>
              </motion.button>
            </motion.div>
          )}

          {/* Base Spirit or Flavor Selection */}
          {step === 1 && (
            <>
              {startChoice === 'flavor' && (
                <p className="text-gray-400 mb-4 text-center">
                  Select multiple flavors you enjoy (you can choose more than one)
                </p>
              )}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {(currentQuestion.options || []).map((option, index) => {
                  const isSelected = startChoice === 'flavor'
                    ? (preferences.flavors || []).includes(option.toLowerCase())
                    : selectedValue === option.toLowerCase()
                  return (
                    <motion.button
                      key={option}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleSelect(currentQuestion.id, option)}
                      className={`
                        glass rounded-xl p-4 text-center transition-all
                        ${isSelected 
                          ? 'glass-strong border-2 border-primary-400 bg-primary-500/20' 
                          : 'hover:bg-white/20'
                        }
                      `}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <span className="text-lg font-medium">{option}</span>
                      {isSelected && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="mt-2"
                        >
                          <div className="w-6 h-6 bg-primary-400 rounded-full mx-auto flex items-center justify-center">
                            <span className="text-white text-sm">✓</span>
                          </div>
                        </motion.div>
                      )}
                    </motion.button>
                  )
                })}
              </div>
              {startChoice === 'flavor' && (preferences.flavors || []).length > 0 && (
                <div className="mt-4 text-center">
                  <p className="text-sm text-gray-400">
                    Selected: {(preferences.flavors || []).map(f => f.charAt(0).toUpperCase() + f.slice(1)).join(', ')}
                  </p>
                </div>
              )}
            </>
          )}

          {/* Optional Questions (Era Preference) */}
          {step >= 2 && questions.length > 0 && (
            <>
              <p className="text-gray-400 mb-4 text-center">
                Optional: Filter by cocktail style (or choose "Either" to see all)
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {currentQuestion.options?.map((option, index) => {
                  const optionLower = option.toLowerCase()
                  const isSelected = currentQuestion.id === 'era' 
                    ? (optionLower === 'either' && preferences.era === undefined) || preferences.era === optionLower
                    : selectedValue === optionLower
                  return (
                  <motion.button
                    key={option}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSelect(currentQuestion.id, option)}
                    className={`
                      glass rounded-xl p-4 text-center transition-all
                      ${isSelected 
                        ? 'glass-strong border-2 border-primary-400 bg-primary-500/20' 
                        : 'hover:bg-white/20'
                      }
                    `}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <span className="text-lg font-medium">{option}</span>
                    {isSelected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="mt-2"
                      >
                        <div className="w-6 h-6 bg-primary-400 rounded-full mx-auto flex items-center justify-center">
                          <span className="text-white text-sm">✓</span>
                        </div>
                      </motion.div>
                    )}
                  </motion.button>
                  )
                })}
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Inventory Filter */}
      <div className="glass mt-8 rounded-2xl border border-white/10 overflow-hidden">
        <button
          onClick={() => setInventoryOpen(!inventoryOpen)}
          className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-white/10 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="glass-strong rounded-full p-2">
              <Boxes className="w-5 h-5 text-primary-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Inventory (optional)</h3>
              <p className="text-gray-400 text-sm">
                Prioritize drinks you can make with what&apos;s on your shelf.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {hasInventorySelection && (
              <span className="glass-strong text-xs px-3 py-1 rounded-full border border-primary-500/30 text-primary-200">
                Filter active
              </span>
            )}
            {inventoryOpen ? (
              <ChevronDown className="w-5 h-5" />
            ) : (
              <ChevronRight className="w-5 h-5" />
            )}
          </div>
        </button>

        <AnimatePresence initial={false}>
          {inventoryOpen && (
            <motion.div
              key="inventory-panel"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="px-6 pb-6 pt-2"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Wine className="w-4 h-4 text-primary-400" />
                    <span className="text-sm font-semibold">Spirits on hand</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {baseSpirits.map(spirit => {
                      const value = spirit.toLowerCase()
                      const isSelected = (preferences.availableSpirits || []).includes(value)
                      return (
                        <motion.button
                          key={spirit}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => toggleInventoryItem('spirit', spirit)}
                          className={`
                            glass rounded-xl px-3 py-2 text-sm transition-all border
                            ${isSelected
                              ? 'glass-strong border-primary-400 bg-primary-500/20'
                              : 'border-transparent hover:bg-white/10'}
                          `}
                        >
                          {spirit}
                        </motion.button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Droplet className="w-4 h-4 text-primary-400" />
                    <span className="text-sm font-semibold">Key ingredients</span>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <input
                      type="text"
                      value={customIngredient}
                      onChange={(e) => setCustomIngredient(e.target.value)}
                      placeholder="Add custom ingredient"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleAddCustomIngredient()
                        }
                      }}
                      className="glass w-full rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400/50"
                    />
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleAddCustomIngredient}
                      className="glass-strong rounded-xl px-3 py-2 text-sm border border-primary-500/40 flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" />
                      Add
                    </motion.button>
                  </div>
                  <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pr-1">
                    {ingredientOptions.map(ingredient => {
                      const value = ingredient.toLowerCase()
                      const isSelected = (preferences.availableIngredients || []).includes(value)
                      return (
                        <motion.button
                          key={ingredient}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => toggleInventoryItem('ingredient', ingredient)}
                          className={`
                            glass rounded-xl px-3 py-2 text-xs transition-all border
                            ${isSelected
                              ? 'glass-strong border-primary-400 bg-primary-500/20'
                              : 'border-transparent hover:bg-white/10'}
                          `}
                        >
                          {ingredient}
                        </motion.button>
                      )
                    })}
                  </div>
                  {(preferences.availableIngredients || []).length > 0 && (
                    <p className="text-xs text-gray-400 mt-2">
                      Selected: {(preferences.availableIngredients || []).map(formatLabel).join(', ')}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="flex justify-between gap-4">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleBack}
          disabled={step === 0}
          className={`
            glass rounded-xl px-6 py-3 flex items-center gap-2
            ${step === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/20'}
          `}
        >
          <ArrowRight className="w-5 h-5 rotate-180" />
          <span>Back</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleNext}
          disabled={(step === 1 && startChoice === 'spirit' && !selectedValue) || 
                   (step === 1 && startChoice === 'flavor' && (!preferences.flavors || preferences.flavors.length === 0)) ||
                   loading}
          className={`
            glass-strong rounded-xl px-8 py-3 flex items-center gap-2
            bg-gradient-to-r from-primary-500 to-purple-500
            ${((step === 1 && startChoice === 'spirit' && !selectedValue) || 
               (step === 1 && startChoice === 'flavor' && (!preferences.flavors || preferences.flavors.length === 0)) ||
               loading) ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          <span>{step === totalSteps - 1 ? 'Get Recommendations' : 'Next'}</span>
          {loading ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
            />
          ) : (
            <ArrowRight className="w-5 h-5" />
          )}
        </motion.button>
      </div>
    </div>
  )
}

export default PreferenceSelector
