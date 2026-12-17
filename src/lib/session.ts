import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'

/**
 * The signed-in user, read fresh from the database. The role is checked here rather than
 * taken from the session token, so a role change applies immediately.
 */
export async function getCurrentUser() {
  const session = await auth()
  const userId = session?.user?.id
  if (!userId) return null
  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true },
  })
}

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>

/** The signed-in user if they are an admin, otherwise null. */
export async function getAdminUser(): Promise<CurrentUser | null> {
  const user = await getCurrentUser()
  return user?.role === 'admin' ? user : null
}
