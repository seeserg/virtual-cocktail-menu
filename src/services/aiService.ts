import { Drink } from '../data/drinks'
import { drinks } from '../data/drinks'
import { UserPreferences } from '../types'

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
  const scored = filtered.map(drink => {
    let score = 0
    let matchedFlavors = 0
    let totalFlavors = 0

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

    return { drink, score }
  })

  // Sort by score and return recommendations
  // First, separate drinks that match ALL flavors from those that match SOME
  const perfectMatches: Drink[] = []
  const partialMatches: Array<{ drink: Drink; score: number; matchedCount: number }> = []
  const otherMatches: Array<{ drink: Drink; score: number }> = []

  if (preferences.flavors && preferences.flavors.length > 0) {
    scored.forEach(({ drink, score }) => {
      const drinkFlavorsLower = drink.flavorProfile.map(f => f.toLowerCase())
      const matchedCount = preferences.flavors!.filter(flavor => 
        drinkFlavorsLower.some(fp => fp.includes(flavor.toLowerCase()))
      ).length
      
      if (matchedCount === preferences.flavors!.length) {
        perfectMatches.push(drink)
      } else if (matchedCount > 0) {
        partialMatches.push({ drink, score, matchedCount })
      } else if (score > 0) {
        otherMatches.push({ drink, score })
      }
    })
    
    // Sort partial matches by matched count (descending), then by score
    partialMatches.sort((a, b) => {
      if (b.matchedCount !== a.matchedCount) {
        return b.matchedCount - a.matchedCount
      }
      return b.score - a.score
    })
    otherMatches.sort((a, b) => b.score - a.score)
    
    // Combine: perfect matches first, then partial (sorted by match count), then others
    const allRecommendations = [
      ...perfectMatches,
      ...partialMatches.map(item => item.drink),
      ...otherMatches.map(item => item.drink)
    ]
    
    return allRecommendations.slice(0, 12) // Return more to show the grouping
  }

  // If no multiple flavors, use original scoring
  scored.sort((a, b) => b.score - a.score)
  
  // Return top 6-12 recommendations
  const recommendations = scored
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

  // Note: Mood message removed per user request

  return message
}

