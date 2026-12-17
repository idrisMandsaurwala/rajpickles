// Loads the starting product catalogue (prisma/seed-data/products.json) into the database.
// Run with: npx prisma db seed
//
// Only products that are not in the database yet are added. Existing products are never
// changed, so running this again does not undo price or stock changes made since.
import { readFile } from 'node:fs/promises'
import prismaClientPackage from '@prisma/client'

const { PrismaClient } = prismaClientPackage
const prisma = new PrismaClient()

async function main() {
  const file = new URL('./seed-data/products.json', import.meta.url)
  const products = JSON.parse(await readFile(file, 'utf8'))

  let added = 0
  for (const [index, product] of products.entries()) {
    const existing = await prisma.product.findUnique({ where: { id: product.id }, select: { id: true } })
    if (existing) continue

    await prisma.product.create({
      data: {
        id: product.id,
        name: product.name,
        description: product.description,
        category: product.category,
        price: product.price,
        weight: product.weight,
        stock: product.stock,
        isComingSoon: Boolean(product.isComingSoon),
        images: JSON.stringify(product.images ?? []),
        ingredients: JSON.stringify(product.ingredients ?? []),
        shelfLife: product.shelfLife ?? '',
        sortOrder: index,
      },
    })
    added++
  }

  console.log(`Products: ${added} added, ${products.length - added} already in the database.`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
