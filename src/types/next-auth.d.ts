import type { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface User {
    role?: string
  }

  interface Session {
    user: {
      id: string
      role: string
    } & DefaultSession["user"]
  }
}

// next-auth/jwt only re-exports this module, so the JWT type is extended at its source
declare module "@auth/core/jwt" {
  interface JWT {
    role?: string
  }
}
