// Gives an existing account admin access (the Admin orders page).
// Usage: npm run make-admin -- someone@example.com
import prismaClientPackage from '@prisma/client'

const { PrismaClient } = prismaClientPackage
const prisma = new PrismaClient()

async function main() {
  const email = process.argv[2]?.trim().toLowerCase()
  if (!email) {
    console.error('Usage: npm run make-admin -- someone@example.com')
    process.exitCode = 1
    return
  }

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) {
    console.error(`No account found for ${email}. Register on the site first, then run this again.`)
    process.exitCode = 1
    return
  }

  if (user.role === 'admin') {
    console.log(`${email} is already an admin.`)
    return
  }

  await prisma.user.update({ where: { email }, data: { role: 'admin' } })
  console.log(`${email} is now an admin. Sign out and sign in again to see the Admin link.`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
