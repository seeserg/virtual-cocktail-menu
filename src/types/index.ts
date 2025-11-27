export interface Drink {
  id: string
  name: string
  category: string
  description: string
  ingredients: string[]
  alcoholContent: 'low' | 'medium' | 'high'
  flavorProfile: string[]
  image?: string
  price?: number
  era?: 'classic' | 'modern'
}

export interface UserPreferences {
  startWith?: 'spirit' | 'flavor' | 'surprise'
  baseSpirit?: string
  flavors?: string[] // Changed to array for multiple selections
  flavor?: string
  mood?: string
  strength?: 'low' | 'medium' | 'high'
  occasion?: string
  dietary?: string[]
  era?: 'classic' | 'modern'
  availableSpirits?: string[]
  availableIngredients?: string[]
}
