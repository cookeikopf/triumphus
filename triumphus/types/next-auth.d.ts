/**
 * NextAuth Type Definitions
 * Extends default NextAuth types to include user ID in session
 */

import 'next-auth'
import 'next-auth/jwt'

declare module 'next-auth' {
  /**
   * Extend the built-in User type
   */
  interface User {
    id: string
    email: string
    name?: string | null
    image?: string | null
  }

  /**
   * Extend the built-in Session type
   */
  interface Session {
    user: {
      id: string
      email?: string | null
      name?: string | null
      image?: string | null
    }
  }
}

declare module 'next-auth/jwt' {
  /**
   * Extend the built-in JWT type
   */
  interface JWT {
    id: string
    email?: string
    name?: string
    picture?: string
  }
}
