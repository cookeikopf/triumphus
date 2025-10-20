/**
 * NextAuth Configuration
 * Shared auth configuration used by both the API route and middleware
 */

import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import { db } from '@/lib/db'
import { PrismaAdapter } from '@auth/prisma-adapter'
import bcrypt from 'bcryptjs'

// Build providers array conditionally
const providers: any[] = [
  // Email/Password authentication (always available)
  CredentialsProvider({
    id: 'credentials',
    name: 'Email',
    credentials: {
      email: { label: 'Email', type: 'email', placeholder: 'you@example.com' },
      password: { label: 'Password', type: 'password' },
      action: { label: 'Action', type: 'text' }, // 'signin' or 'signup'
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) {
        throw new Error('Email and password are required')
      }

      try {
        const user = await db.user.findUnique({
          where: { email: credentials.email },
        })

        // Sign up flow
        if (credentials.action === 'signup') {
          if (user) {
            throw new Error('User already exists')
          }

          // Hash password
          const hashedPassword = await bcrypt.hash(credentials.password, 10)

          // Create new user
          const newUser = await db.user.create({
            data: {
              email: credentials.email,
              password: hashedPassword,
              name: credentials.email.split('@')[0],
            },
          })

          return {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
          }
        }

        // Sign in flow
        if (!user) {
          throw new Error('No user found with this email')
        }

        if (!user.password) {
          throw new Error('Please sign in with Google')
        }

        // Verify password
        const isValid = await bcrypt.compare(credentials.password, user.password)
        if (!isValid) {
          throw new Error('Invalid password')
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
        }
      } catch (error) {
        console.error('Auth error:', error)
        throw error
      }
    },
  }),
]

// Add Google OAuth only if credentials are configured
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true, // Allow linking accounts with same email
    })
  )
}

export const authOptions: NextAuthOptions = {
  // Use Prisma adapter for session management
  adapter: PrismaAdapter(db) as any,

  // Configure authentication providers
  providers,

  // Session configuration
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  // JWT configuration
  jwt: {
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  // Pages (custom auth pages)
  pages: {
    signIn: '/auth/signin',
    signOut: '/auth/signout',
    error: '/auth/error',
    // verifyRequest: '/auth/verify-request',
    // newUser: '/auth/new-user',
  },

  // Callbacks
  callbacks: {
    async jwt({ token, user }) {
      // Add user id to token
      if (user) {
        token.id = user.id
      }
      return token
    },

    async session({ session, token }) {
      // Add user id to session
      if (session.user) {
        session.user.id = token.id as string
      }
      return session
    },
  },

  // Events (for logging, analytics)
  events: {
    async signIn({ user, isNewUser }) {
      console.log('User signed in:', user.email, isNewUser ? '(new user)' : '')
    },
    async signOut({ session, token }) {
      console.log('User signed out')
    },
  },

  // Security
  secret: process.env.NEXTAUTH_SECRET,

  // Debug mode (only in development)
  debug: process.env.NODE_ENV === 'development',
}