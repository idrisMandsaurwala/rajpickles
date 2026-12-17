// Temporarily using static language data instead of database
// TODO: Integrate with database once Prisma setup is complete

export interface LanguageKey {
  key: string
  defaultValue: string
}

// Define all language keys with their default English values
export const LANGUAGE_KEYS = {
  // Navigation
  HOME: 'Home',
  SHOP: 'Shop',
  ABOUT_US: 'About Us',
  CONTACT: 'Contact',
  HELP: 'Help',
  SIGN_IN: 'Sign In',
  SIGN_OUT: 'Sign Out',
  MY_ORDERS: 'My Orders',
  ADMIN: 'Admin',
  CART: 'Cart',
  WISHLIST: 'Wishlist',

  // Categories
  PICKLES: 'Pickles',
  DAY_TO_DAY_ITEMS: 'Day to Day Items',
  ALL_PRODUCTS: 'All Products',

  // Home Page
  WELCOME_TO_RAJPICKLES: 'Welcome to RajPickles',
  HERO_SUBTITLE: 'Authentic Indian pickles and traditional food items, made with love and delivered fresh to your doorstep',
  SHOP_NOW: 'Shop Now',
  OUR_PRODUCT_CATEGORIES: 'Our Product Categories',
  PREMIUM_PICKLES: 'Premium Pickles',
  PICKLES_DESCRIPTION: 'Traditional Indian pickles made with authentic recipes passed down through generations. From spicy mango to tangy lime, discover flavors that bring back memories.',
  EXPLORE_PICKLES: 'Explore Pickles',
  DAY_TO_DAY_ITEMS_DESCRIPTION: 'Essential daily cooking ingredients including pastes, spice blends, and ready-to-cook items. Everything you need for authentic flavors in your everyday cooking.',
  EXPLORE_ITEMS: 'Explore Items',
  WHY_CHOOSE_RAJPICKLES: 'Why Choose RajPickles?',
  NATURAL_TITLE: '100% Natural',
  NATURAL_DESCRIPTION: 'Made with fresh, natural ingredients without any artificial preservatives or colors.',
  FRESH_DELIVERY_TITLE: 'Fresh Delivery',
  FRESH_DELIVERY_DESCRIPTION: 'Fast and reliable delivery ensuring your products reach you fresh and on time.',
  TRADITIONAL_RECIPES_TITLE: 'Traditional Recipes',
  TRADITIONAL_RECIPES_DESCRIPTION: 'Authentic recipes passed down through generations, maintaining the original taste.',
  READY_TO_EXPERIENCE: 'Ready to Experience Authentic Flavors?',
  JOIN_CUSTOMERS: 'Join thousands of satisfied customers who trust RajPickles for authentic taste',
  START_SHOPPING: 'Start Shopping',
  LEARN_MORE: 'Learn More',

  // Shop Page
  SHOP_RAJPICKLES: 'Shop RajPickles',
  DISCOVER_AUTHENTIC_FLAVORS: 'Discover authentic flavors from our premium collection',
  VIEW_DETAILS: 'View Details',
  ADD_TO_CART: 'Add to Cart',
  OUT_OF_STOCK: 'Out of Stock',
  COMING_SOON: 'Coming Soon',
  IN_STOCK: 'in stock',
  NO_PRODUCTS_FOUND: 'No products found',
  TRY_DIFFERENT_CATEGORY: 'Try selecting a different category',

  // Product Detail Page
  PRODUCT_NOT_FOUND: 'Product Not Found',
  PRODUCT_NOT_FOUND_MESSAGE: "The product you're looking for doesn't exist.",
  BACK_TO_SHOP: 'Back to Shop',
  SELECT_QUANTITY: 'Select Quantity',
  PACKAGING_PREFERENCE: 'Packaging Preference (Optional)',
  PACKAGING_PLACEHOLDER: 'e.g., 10 packets of 500g each for 5kg total',
  PACKAGING_HELP: 'Specify how you\'d like your order packaged (e.g., number of containers, portion sizes)',
  ADD_TO_WISHLIST: 'Add to Wishlist',
  ADDING_TO_CART: 'Adding to Cart...',
  PRODUCT_DETAILS: 'Product Details',
  WEIGHT: 'Weight',
  SHELF_LIFE: 'Shelf Life',
  CATEGORY: 'Category',
  INGREDIENTS: 'Ingredients',
  UNITS_AVAILABLE: 'units available',
  BASE_PRICE: 'Base',

  // Authentication
  SIGN_IN_TO_RAJPICKLES: 'Sign in to RajPickles',
  CREATE_NEW_ACCOUNT: 'create a new account',
  EMAIL_ADDRESS: 'Email address',
  PASSWORD: 'Password',
  REMEMBER_ME: 'Remember me',
  FORGOT_PASSWORD: 'Forgot your password?',
  SIGNING_IN: 'Signing in...',
  NEW_TO_RAJPICKLES: 'New to RajPickles?',
  CREATE_RAJPICKLES_ACCOUNT: 'Create your RajPickles account',
  SIGN_IN_EXISTING: 'sign in to your existing account',
  FULL_NAME: 'Full Name',
  CONFIRM_PASSWORD: 'Confirm Password',
  PASSWORD_LENGTH_REQUIREMENT: 'Must be at least 6 characters long',
  CREATING_ACCOUNT: 'Creating account...',
  CREATE_ACCOUNT: 'Create account',
  ALREADY_HAVE_ACCOUNT: 'Already have an account?',
  SIGN_IN_INSTEAD: 'Sign in instead',

  // Common
  OR: 'Or',
  FOR: 'for',
  DAILY_ITEM: 'Daily Item',
  PICKLE: 'Pickle'
} as const

export type LanguageKeyType = keyof typeof LANGUAGE_KEYS

// Static language data (temporary solution until database is fully integrated)
const STATIC_LANGUAGE_DATA: Record<string, string> = {
  // Navigation
  'HOME': 'Home',
  'SHOP': 'Shop',
  'ABOUT': 'About',
  'CONTACT': 'Contact',
  'CART': 'Cart',
  'WISHLIST': 'Wishlist',
  'SIGN_IN': 'Sign In',
  'SIGN_UP': 'Sign Up',
  'SIGN_OUT': 'Sign Out',
  
  // Product related
  'ADD_TO_CART': 'Add to Cart',
  'ADD_TO_WISHLIST': 'Add to Wishlist',
  'BUY_NOW': 'Buy Now',
  'OUT_OF_STOCK': 'Out of Stock',
  'COMING_SOON': 'Coming Soon',
  'PRICE': 'Price',
  'QUANTITY': 'Quantity',
  'DESCRIPTION': 'Description',
  
  // Cart related
  'SHOPPING_CART': 'Shopping Cart',
  'EMPTY_CART': 'Your cart is empty',
  'CONTINUE_SHOPPING': 'Continue Shopping',
  'CHECKOUT': 'Checkout',
  'REMOVE': 'Remove',
  'UPDATE': 'Update',
  
  // General
  'LOADING': 'Loading...',
  'ERROR': 'Error',
  'SUCCESS': 'Success',
  'CANCEL': 'Cancel',
  'SAVE': 'Save',
  'EDIT': 'Edit',
  'DELETE': 'Delete'
}

// Get available languages
export async function getAvailableLanguages(): Promise<Array<{code: string, name: string}>> {
  // For now, return only English
  return [
    { code: 'en', name: 'English' }
  ]
}

// Get text for a specific language and key
export async function getLanguageText(languageCode: string, textKey: string): Promise<string> {
  // For now, always return English text
  const text = STATIC_LANGUAGE_DATA[textKey]
  if (text) {
    return text
  }
  
  // Fallback to default value from LANGUAGE_KEYS if available
  const defaultValue = LANGUAGE_KEYS[textKey as keyof typeof LANGUAGE_KEYS]
  if (typeof defaultValue === 'string') {
    return defaultValue
  }
  
  // Final fallback
  return textKey
}

// Get all texts for a language
export async function getAllLanguageTexts(languageCode: string): Promise<Record<string, string>> {
  // For now, always return English texts
  const allTexts = { ...STATIC_LANGUAGE_DATA }
  
  // Add any missing keys from LANGUAGE_KEYS
  Object.entries(LANGUAGE_KEYS).forEach(([key, value]) => {
    if (!allTexts[key] && typeof value === 'string') {
      allTexts[key] = value
    }
  })
  
  return allTexts
}

// Cleanup function (no-op for static data)
export async function cleanupLanguageService(): Promise<void> {
  // No cleanup needed for static data
}
