import { drinks } from '../data/drinks'
import { Drink, UserPreferences } from '../types'
import { getInventoryMatch, hasInventory } from './inventoryService'

type ScoredDrink = {
  drink: Drink
  score: number
  matchedFlavors?: number
  missingIngredients: string[]
  hasBaseSpiritOnHand: boolean
}

// Get 3 random drinks for "Surprise Me" feature
export function getRandomDrinks(count: number = 3): Drink[] {
  const shuffled = [...drinks].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

// Virtual Bartender recommendation engine
// In production, replace this with actual AI API calls (OpenAI, Anthropic, etc.)
export async function getRecommendation(
  preferences: UserPreferences
): Promise<Drink[]> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000))

  // Handle "Surprise Me" option
  if (preferences.startWith === 'surprise') {
    return getRandomDrinks(3)
  }

  let filtered = [...drinks]
  const inventoryEnabled = hasInventory(preferences)

  // Filter by base spirit preference (highest priority)
  if (preferences.baseSpirit) {
    const spiritLower = preferences.baseSpirit.toLowerCase()
    filtered = filtered.filter(d => 
      d.category.toLowerCase() === spiritLower
    )
  }

  // Filter by era preference (classic or modern)
  if (preferences.era) {
    filtered = filtered.filter(d => d.era === preferences.era)
  }

  // Note: Strength filtering removed per user request

  // Score drinks based on preferences
  const scored: ScoredDrink[] = filtered.map(drink => {
    let score = 0
    let matchedFlavors = 0
    let totalFlavors = 0
    const { hasBaseSpiritOnHand, missingIngredients } = getInventoryMatch(drink, preferences)

    // Base spirit matching (highest priority)
    if (preferences.baseSpirit) {
      const spiritLower = preferences.baseSpirit.toLowerCase()
      if (drink.category.toLowerCase() === spiritLower) {
        score += 10 // High priority for base spirit match
      }
    }

    // Multiple flavor matching - prioritize drinks that match ALL flavors
    if (preferences.flavors && preferences.flavors.length > 0) {
      totalFlavors = preferences.flavors.length
      const drinkFlavorsLower = drink.flavorProfile.map(f => f.toLowerCase())
      const drinkDescriptionLower = drink.description.toLowerCase()
      
      preferences.flavors.forEach(flavor => {
        const flavorLower = flavor.toLowerCase()
        if (drinkFlavorsLower.some(fp => fp.includes(flavorLower))) {
          matchedFlavors++
          score += 5 // Higher score for flavor profile match
        } else if (drinkDescriptionLower.includes(flavorLower)) {
          matchedFlavors++
          score += 3 // Lower score for description match
        }
      })
      
      // Bonus for matching ALL selected flavors
      if (matchedFlavors === totalFlavors) {
        score += 20 // Big bonus for perfect match
      } else if (matchedFlavors > 0) {
        // Partial match - score based on percentage
        const matchRatio = matchedFlavors / totalFlavors
        score += Math.round(10 * matchRatio) // Up to 10 points for partial matches
      }
    } else if (preferences.flavor) {
      // Legacy single flavor support
      const flavorLower = preferences.flavor.toLowerCase()
      if (drink.flavorProfile.some(fp => fp.toLowerCase().includes(flavorLower))) {
        score += 3
      }
      if (drink.description.toLowerCase().includes(flavorLower)) {
        score += 2
      }
    }

    // Note: Mood matching removed per user request

    // Occasion matching
    if (preferences.occasion) {
      const occasionLower = preferences.occasion.toLowerCase()
      if (occasionLower.includes('dinner') || occasionLower.includes('meal')) {
        if (drink.category === 'Wine' || drink.name.includes('Manhattan')) score += 2
      }
      if (occasionLower.includes('party') || occasionLower.includes('celebration')) {
        if (drink.flavorProfile.includes('sweet') || drink.flavorProfile.includes('fruity')) {
          score += 2
        }
      }
    }

    if (inventoryEnabled) {
      if (hasBaseSpiritOnHand) {
        score += 6
      } else {
        score -= 6
      }

      if (preferences.availableIngredients && preferences.availableIngredients.length > 0) {
        if (missingIngredients.length === 0 && hasBaseSpiritOnHand) {
          score += 12
        } else {
          score -= missingIngredients.length * 2
        }
      }
    }

    return { drink, score, matchedFlavors, missingIngredients, hasBaseSpiritOnHand }
  })

  const sortWithInventory = <T extends ScoredDrink>(list: T[], fallbackSort?: (a: T, b: T) => number) => {
    return list.sort((a, b) => {
      if (inventoryEnabled) {
        if (a.hasBaseSpiritOnHand !== b.hasBaseSpiritOnHand) {
          return a.hasBaseSpiritOnHand ? -1 : 1
        }
        if (a.missingIngredients.length !== b.missingIngredients.length) {
          return a.missingIngredients.length - b.missingIngredients.length
        }
      }

      if (fallbackSort) {
        const result = fallbackSort(a, b)
        if (result !== 0) return result
      }

      return b.score - a.score
    })
  }

  // Sort by score and return recommendations
  // First, separate drinks that match ALL flavors from those that match SOME
  const perfectMatches: ScoredDrink[] = []
  const partialMatches: Array<ScoredDrink & { matchedCount: number }> = []
  const otherMatches: ScoredDrink[] = []

  if (preferences.flavors && preferences.flavors.length > 0) {
    scored.forEach(item => {
      const { drink, score } = item
      const drinkFlavorsLower = drink.flavorProfile.map(f => f.toLowerCase())
      const matchedCount = preferences.flavors!.filter(flavor =>
        drinkFlavorsLower.some(fp => fp.includes(flavor.toLowerCase()))
      ).length
      
      if (matchedCount === preferences.flavors!.length) {
        perfectMatches.push(item)
      } else if (matchedCount > 0) {
        partialMatches.push({ ...item, matchedCount })
      } else if (score > 0) {
        otherMatches.push(item)
      }
    })
    
    sortWithInventory(perfectMatches)
    sortWithInventory(partialMatches, (a, b) => {
      if (b.matchedCount !== a.matchedCount) {
        return b.matchedCount - a.matchedCount
      }
      return 0
    })
    sortWithInventory(otherMatches)
    
    // Combine: perfect matches first, then partial (sorted by match count), then others
    const allRecommendations = [
      ...perfectMatches,
      ...partialMatches,
      ...otherMatches
    ]

    if (inventoryEnabled) {
      const makeable = allRecommendations.filter(item => item.hasBaseSpiritOnHand && item.missingIngredients.length === 0)
      if (makeable.length > 0) {
        return makeable.slice(0, 12).map(item => item.drink)
      }
    }
    
    return allRecommendations.slice(0, 12).map(item => item.drink) // Return more to show the grouping
  }

  // If no multiple flavors, use original scoring
  const sorted = sortWithInventory([...scored])

  if (inventoryEnabled) {
    const makeable = sorted.filter(item => item.hasBaseSpiritOnHand && item.missingIngredients.length === 0)
    if (makeable.length > 0) {
      return makeable.slice(0, 12).map(item => item.drink)
    }
  }
  
  // Return top 6-12 recommendations
  const recommendations = sorted
    .filter(item => item.score > 0 || filtered.length <= 6)
    .slice(0, 12)
    .map(item => item.drink)

  // If no good matches, return random selection
  if (recommendations.length === 0) {
    return filtered.sort(() => Math.random() - 0.5).slice(0, 6)
  }

  return recommendations
}

export function generateMessage(preferences: UserPreferences, recommendedDrinks: Drink[]): string {
  // Special message for "Surprise Me"
  if (preferences.startWith === 'surprise') {
    const surpriseMessages = [
      `Here are 3 random cocktails to surprise you!`,
      `Feeling adventurous? Try these 3 random selections!`,
      `Let's mix it up! Here are 3 random cocktails for you.`,
      `Surprise! Here are 3 randomly selected drinks.`,
    ]
    return surpriseMessages[Math.floor(Math.random() * surpriseMessages.length)]
  }

  const messages = [
    `Based on your preferences, I've found ${recommendedDrinks.length} perfect drinks for you!`,
    `Here are some great options that match what you're looking for.`,
    `I think you'll love these selections based on your taste preferences.`,
    `Perfect! I've curated these drinks just for you.`,
  ]

  let message = messages[Math.floor(Math.random() * messages.length)]

  if (preferences.baseSpirit) {
    message += ` All featuring ${preferences.baseSpirit} as the base spirit.`
  }

  if (preferences.flavors && preferences.flavors.length > 0) {
    const flavorsText = preferences.flavors.map(f => f.charAt(0).toUpperCase() + f.slice(1)).join(', ')
    message += ` Showing drinks with all your selected flavors (${flavorsText}) first, followed by drinks with some of those flavors.`
  } else if (preferences.flavor && !preferences.baseSpirit) {
    message += ` They all feature ${preferences.flavor} flavors.`
  }

  const hasInventorySelection = Boolean(
    (preferences.availableSpirits && preferences.availableSpirits.length > 0) ||
    (preferences.availableIngredients && preferences.availableIngredients.length > 0)
  )

  if (hasInventorySelection) {
    const spiritsText = preferences.availableSpirits && preferences.availableSpirits.length > 0
      ? ` using your spirits (${preferences.availableSpirits.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(', ')})`
      : ''
    const ingredientText = preferences.availableIngredients && preferences.availableIngredients.length > 0
      ? ` and prioritizing drinks you can make with what you have on hand`
      : ''
    message += ` Filtered to your bar${spiritsText}${ingredientText}.`
  }

  // Note: Mood message removed per user request

  return message
}
