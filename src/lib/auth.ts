import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { compare } from 'bcryptjs'
import { prisma } from './prisma'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'メールアドレス', type: 'email' },
        password: { label: 'パスワード', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const staff = await prisma.staff.findUnique({
          where: { email: credentials.email },
          include: { hotel: true },
        })
        if (!staff) return null

        const isValid = await compare(credentials.password, staff.passwordHash)
        if (!isValid) return null

        return {
          id: staff.id,
          email: staff.email,
          name: staff.name,
          role: staff.role,
          hotelId: staff.hotelId,
          hotelName: staff.hotel.name,
          position: staff.position,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role
        token.hotelId = (user as any).hotelId
        token.hotelName = (user as any).hotelName
        token.position = (user as any).position
        token.staffId = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role
        ;(session.user as any).hotelId = token.hotelId
        ;(session.user as any).hotelName = token.hotelName
        ;(session.user as any).position = token.position
        ;(session.user as any).staffId = token.staffId
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
}
