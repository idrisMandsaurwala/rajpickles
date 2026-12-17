export interface ProductItem {
  id: string
  name: string
  price: number
  images: string[]
  category: 'pickle' | 'dayToDay'
  stock: number
  description: string
  isComingSoon?: boolean
  weight: string
  ingredients: string[]
  shelfLife: string
}

export const productCatalog: ProductItem[] = [
  // PICKLE SECTION
  {
    id: 'pickle-lemon-khajoor',
    name: 'Lemon and Khajoor Achaar',
    price: 15.99,
    images: ['/api/placeholder/400/400', '/api/placeholder/400/400'],
    category: 'pickle',
    stock: 20,
    description: 'A unique blend of tangy lemon and sweet dates (khajoor) pickled with traditional spices. Perfect balance of sweet and sour flavors.',
    weight: '500g',
    ingredients: ['Fresh Lemons', 'Dates (Khajoor)', 'Mustard Oil', 'Red Chili Powder', 'Turmeric', 'Fenugreek Seeds'],
    shelfLife: '12 months'
  },
  {
    id: 'pickle-mango-rai',
    name: 'Mango Rai Achaar',
    price: 18.99,
    images: ['/api/placeholder/400/400', '/api/placeholder/400/400'],
    category: 'pickle',
    stock: 15,
    description: 'Traditional raw mango pickle with mustard seeds (rai). A classic North Indian delicacy with authentic flavors.',
    weight: '500g',
    ingredients: ['Raw Mango', 'Mustard Seeds', 'Mustard Oil', 'Red Chili Powder', 'Turmeric', 'Salt'],
    shelfLife: '12 months'
  },
  {
    id: 'pickle-mango-methi',
    name: 'Mango Methi Achaar',
    price: 17.99,
    images: ['/api/placeholder/400/400', '/api/placeholder/400/400'],
    category: 'pickle',
    stock: 18,
    description: 'Raw mango pickle enhanced with aromatic fenugreek leaves (methi). Rich in flavor and traditional taste.',
    weight: '500g',
    ingredients: ['Raw Mango', 'Fenugreek Leaves', 'Mustard Oil', 'Red Chili Powder', 'Turmeric', 'Nigella Seeds'],
    shelfLife: '12 months'
  },
  {
    id: 'pickle-chundoo',
    name: 'Chundoo',
    price: 16.99,
    images: ['/api/placeholder/400/400', '/api/placeholder/400/400'],
    category: 'pickle',
    stock: 12,
    description: 'Sweet and spicy ginger preserve, a traditional Gujarati delicacy. Perfect accompaniment with meals.',
    weight: '400g',
    ingredients: ['Fresh Ginger', 'Jaggery', 'Red Chili Powder', 'Mustard Seeds', 'Sesame Oil'],
    shelfLife: '10 months'
  },
  {
    id: 'pickle-murabbo',
    name: 'Murabbo',
    price: 19.99,
    images: ['/api/placeholder/400/400', '/api/placeholder/400/400'],
    category: 'pickle',
    stock: 8,
    description: 'Traditional fruit preserve made with seasonal fruits and aromatic spices. A sweet and tangy delicacy.',
    weight: '450g',
    ingredients: ['Seasonal Fruits', 'Sugar', 'Cardamom', 'Cinnamon', 'Cloves'],
    shelfLife: '8 months'
  },
  {
    id: 'pickle-gorkeri',
    name: 'Gorkeri',
    price: 14.99,
    images: ['/api/placeholder/400/400', '/api/placeholder/400/400'],
    category: 'pickle',
    stock: 25,
    description: 'Sweet and spicy baby mango pickle, a Gujarati specialty. Tender baby mangoes in a delicious spice blend.',
    weight: '500g',
    ingredients: ['Baby Mangoes', 'Jaggery', 'Red Chili Powder', 'Turmeric', 'Mustard Oil', 'Fenugreek'],
    shelfLife: '12 months'
  },
  {
    id: 'pickle-garlic',
    name: 'Garlic Achaar',
    price: 13.99,
    images: ['/api/placeholder/400/400', '/api/placeholder/400/400'],
    category: 'pickle',
    stock: 22,
    description: 'Spicy garlic pickle with robust flavors. Perfect for garlic lovers and adds punch to any meal.',
    weight: '400g',
    ingredients: ['Fresh Garlic', 'Mustard Oil', 'Red Chili Powder', 'Turmeric', 'Asafoetida', 'Salt'],
    shelfLife: '10 months'
  },
  {
    id: 'pickle-mix-veggies',
    name: 'Mix Veggies Achaar',
    price: 16.99,
    images: ['/api/placeholder/400/400', '/api/placeholder/400/400'],
    category: 'pickle',
    stock: 14,
    description: 'Assorted seasonal vegetables pickled with traditional spices. A medley of flavors in every bite.',
    weight: '500g',
    ingredients: ['Cauliflower', 'Carrots', 'Turnip', 'Mustard Oil', 'Mixed Spices', 'Vinegar'],
    shelfLife: '8 months'
  },
  {
    id: 'pickle-green-chilli',
    name: 'Green Chillie Achaar',
    price: 12.99,
    images: ['/api/placeholder/400/400', '/api/placeholder/400/400'],
    category: 'pickle',
    stock: 30,
    description: 'Fiery green chili pickle for spice enthusiasts. Made with fresh green chilies and aromatic spices.',
    weight: '400g',
    ingredients: ['Fresh Green Chilies', 'Mustard Oil', 'Fennel Seeds', 'Nigella Seeds', 'Salt', 'Turmeric'],
    shelfLife: '10 months'
  },
  {
    id: 'pickle-avla',
    name: 'Avla Achaar',
    price: 17.99,
    images: ['/api/placeholder/400/400', '/api/placeholder/400/400'],
    category: 'pickle',
    stock: 0,
    description: 'Traditional Indian gooseberry (amla) pickle rich in Vitamin C. A healthy and tangy pickle option.',
    weight: '500g',
    ingredients: ['Fresh Amla', 'Mustard Oil', 'Fenugreek', 'Red Chili Powder', 'Turmeric', 'Salt'],
    shelfLife: '12 months',
    isComingSoon: true
  },

  // DAY TO DAY ITEMS SECTION
  {
    id: 'daily-adrak-lassan-paste',
    name: 'Adrak Lassan Paste',
    price: 8.99,
    images: ['/api/placeholder/400/400', '/api/placeholder/400/400'],
    category: 'dayToDay',
    stock: 35,
    description: 'Fresh ginger-garlic paste made daily. Essential ingredient for authentic Indian cooking.',
    weight: '200g',
    ingredients: ['Fresh Ginger', 'Fresh Garlic', 'Salt', 'Citric Acid'],
    shelfLife: '3 months (refrigerated)'
  },
  {
    id: 'daily-biristo',
    name: 'Biristo',
    price: 11.99,
    images: ['/api/placeholder/400/400', '/api/placeholder/400/400'],
    category: 'dayToDay',
    stock: 18,
    description: 'Traditional fried onion flakes, perfect for biryanis and curries. Adds authentic flavor and aroma.',
    weight: '150g',
    ingredients: ['Onions', 'Vegetable Oil', 'Salt'],
    shelfLife: '6 months'
  },
  {
    id: 'daily-chicken-kaliyo',
    name: 'Chicken Kaliyo',
    price: 24.99,
    images: ['/api/placeholder/400/400', '/api/placeholder/400/400'],
    category: 'dayToDay',
    stock: 10,
    description: 'Ready-to-eat spiced chicken curry. Traditional Gujarati-style preparation with authentic spices.',
    weight: '400g',
    ingredients: ['Chicken', 'Onions', 'Tomatoes', 'Ginger-Garlic', 'Traditional Spices', 'Oil'],
    shelfLife: '5 days (refrigerated)'
  },
  {
    id: 'daily-mutton-kaliyo',
    name: 'Mutton Kaliyo',
    price: 29.99,
    images: ['/api/placeholder/400/400', '/api/placeholder/400/400'],
    category: 'dayToDay',
    stock: 8,
    description: 'Premium mutton curry with rich spices. Slow-cooked to perfection with traditional Gujarati flavors.',
    weight: '400g',
    ingredients: ['Mutton', 'Onions', 'Tomatoes', 'Yogurt', 'Ginger-Garlic', 'Premium Spices', 'Ghee'],
    shelfLife: '5 days (refrigerated)'
  }
]

export const getProductsByCategory = (category: 'pickle' | 'dayToDay' | 'all'): ProductItem[] => {
  if (category === 'all') {
    return productCatalog
  }
  return productCatalog.filter(product => product.category === category)
}

export const getProductById = (productId: string): ProductItem | undefined => {
  return productCatalog.find(product => product.id === productId)
}

export const getAvailableProducts = (): ProductItem[] => {
  return productCatalog.filter(product => product.stock > 0 && !product.isComingSoon)
}

export const getComingSoonProducts = (): ProductItem[] => {
  return productCatalog.filter(product => product.isComingSoon)
}
