import { Drink, UserPreferences } from '../types'

export const normalizeInventoryList = (list?: string[]) =>
  (list || [])
    .map(item => item.trim().toLowerCase())
    .filter(Boolean)

export const hasInventory = (preferences: UserPreferences) =>
  (preferences.availableSpirits && preferences.availableSpirits.length > 0) ||
  (preferences.availableIngredients && preferences.availableIngredients.length > 0)

export const getInventoryMatch = (drink: Drink, preferences: UserPreferences) => {
  const availableSpirits = normalizeInventoryList(preferences.availableSpirits)
  const availableIngredients = normalizeInventoryList(preferences.availableIngredients)

  const hasBaseSpiritOnHand =
    availableSpirits.length === 0 || availableSpirits.includes(drink.category.toLowerCase())

  const ingredientMatchesInventory = (ingredient: string) => {
    const ingredientLower = ingredient.toLowerCase()
    return (
      availableIngredients.some(item => ingredientLower.includes(item)) ||
      availableSpirits.some(spirit => ingredientLower.includes(spirit))
    )
  }

  const missingIngredients =
    availableIngredients.length === 0
      ? []
      : drink.ingredients.filter(ingredient => !ingredientMatchesInventory(ingredient))

  return { hasBaseSpiritOnHand, missingIngredients }
}

export const isMakeableWithInventory = (drink: Drink, preferences: UserPreferences) => {
  const { hasBaseSpiritOnHand, missingIngredients } = getInventoryMatch(drink, preferences)
  return hasBaseSpiritOnHand && missingIngredients.length === 0
}
