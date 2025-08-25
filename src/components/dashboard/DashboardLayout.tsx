'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import DashboardHeader from './DashboardHeader'

interface DashboardLayoutProps {
  children: React.ReactNode
  role: 'FREELANCER' | 'HIRER' | 'ADMIN'
  requireAuth?: boolean
}

export default function DashboardLayout({ 
  children, 
  role, 
  requireAuth = true 
}: DashboardLayoutProps) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [notificationCount, setNotificationCount] = useState(0)

  useEffect(() => {
    if (status === 'loading') return

    if (requireAuth && !session) {
      router.push('/auth/signin?callbackUrl=' + window.location.pathname)
      return
    }

    if (session && session.user.role !== role) {
      // Redirect to correct dashboard based on user role
      router.push(`/dashboard/${session.user.role.toLowerCase()}`)
      return
    }

    // Fetch notification count
    fetchNotificationCount()
  }, [session, status, router, role, requireAuth])

  const fetchNotificationCount = async () => {
    try {
      const response = await fetch('/api/notifications/count')
      if (response.ok) {
        const data = await response.json()
        setNotificationCount(data.unreadCount || 0)
      }
    } catch (error) {
      console.error('Failed to fetch notification count:', error)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-purple-600" />
          <p className="text-gray-600 dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (requireAuth && !session) {
    return null // Will redirect to sign in
  }

  if (session && session.user.role !== role) {
    return null // Will redirect to correct dashboard
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <DashboardHeader role={role} notificationCount={notificationCount} />
      <main className="flex-1">
        {children}
      </main>
    </div>
  )
}