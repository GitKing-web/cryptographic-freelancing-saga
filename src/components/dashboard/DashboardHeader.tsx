'use client'

import { useState, useRef, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import {
  Bell,
  Settings,
  User,
  LogOut,
  Menu,
  X,
  Search,
  Home,
  Briefcase,
  CreditCard,
  Wallet,
  MessageCircle,
  Shield,
  Sun,
  Moon,
  Laptop
} from 'lucide-react'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { useTheme } from 'next-themes'

interface DashboardHeaderProps {
  role: 'FREELANCER' | 'HIRER' | 'ADMIN'
  notificationCount?: number
}

export default function DashboardHeader({ role, notificationCount = 0 }: DashboardHeaderProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false)
  const profileMenuRef = useRef<HTMLDivElement>(null)
  const themeMenuRef = useRef<HTMLDivElement>(null)

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false)
      }
      if (themeMenuRef.current && !themeMenuRef.current.contains(event.target as Node)) {
        setIsThemeMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/' })
  }

  const getNavItems = () => {
    const baseItems = [
      {
        name: 'Dashboard',
        href: `/dashboard/${role.toLowerCase()}`,
        icon: Home
      },
      {
        name: 'Settings',
        href: `/dashboard/${role.toLowerCase()}/settings`,
        icon: Settings
      },
      {
        name: 'Wallet',
        href: `/dashboard/${role.toLowerCase()}/wallet`,
        icon: Wallet
      },
      {
        name: 'Notifications',
        href: `/dashboard/${role.toLowerCase()}/notifications`,
        icon: Bell
      },
    ]

    if (role === 'FREELANCER') {
      return [
        ...baseItems.slice(0, 1),
        {
          name: 'Create Gig',
          href: '/dashboard/freelancer/gigs/create',
          icon: Briefcase
        },
        {
          name: 'Payments',
          href: '/dashboard/freelancer/payments',
          icon: CreditCard
        },
        ...baseItems.slice(1)
      ]
    }

    if (role === 'HIRER') {
      return [
        ...baseItems.slice(0, 1),
        {
          name: 'Post Job',
          href: '/dashboard/hirer/jobs/create',
          icon: Briefcase
        },
        {
          name: 'Payments',
          href: '/dashboard/hirer/payments',
          icon: CreditCard
        },
        ...baseItems.slice(1)
      ]
    }

    if (role === 'ADMIN') {
      return [
        ...baseItems.slice(0, 1),
        {
          name: 'Admin Panel',
          href: '/dashboard/admin',
          icon: Shield
        },
        {
          name: 'Payments',
          href: '/dashboard/admin/payments',
          icon: CreditCard
        },
        ...baseItems.slice(1)
      ]
    }

    return baseItems
  }

  const navItems = getNavItems()

  const getUserInitials = () => {
    if (!session?.user?.name) return 'U'
    return session.user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  return (
    <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo and Brand */}
          <div className="flex items-center">
            <button
              onClick={() => router.push('/')}
              className="flex items-center space-x-3 text-gray-900 dark:text-white hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
            >
              <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">T</span>
              </div>
              <span className="text-xl font-bold">TaskFi</span>
            </button>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.name}
                  onClick={() => router.push(item.href)}
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </button>
              )
            })}
          </nav>

          {/* Right Side - Notifications, Theme, Profile */}
          <div className="flex items-center space-x-4">
            
            {/* Search (Desktop only) */}
            <button className="hidden lg:flex p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
              <Search className="w-5 h-5" />
            </button>

            {/* Notifications */}
            <button
              onClick={() => router.push(`/dashboard/${role.toLowerCase()}/notifications`)}
              className="relative p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
            >
              <Bell className="w-5 h-5" />
              {notificationCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {notificationCount > 9 ? '9+' : notificationCount}
                </span>
              )}
            </button>

            {/* Theme Toggle */}
            <div className="relative" ref={themeMenuRef}>
              <button
                onClick={() => setIsThemeMenuOpen(!isThemeMenuOpen)}
                className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
              >
                {theme === 'dark' ? (
                  <Moon className="w-5 h-5" />
                ) : theme === 'light' ? (
                  <Sun className="w-5 h-5" />
                ) : (
                  <Laptop className="w-5 h-5" />
                )}
              </button>

              {isThemeMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
                  <button
                    onClick={() => { setTheme('light'); setIsThemeMenuOpen(false) }}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <Sun className="w-4 h-4 mr-3" />
                    Light
                  </button>
                  <button
                    onClick={() => { setTheme('dark'); setIsThemeMenuOpen(false) }}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <Moon className="w-4 h-4 mr-3" />
                    Dark
                  </button>
                  <button
                    onClick={() => { setTheme('system'); setIsThemeMenuOpen(false) }}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <Laptop className="w-4 h-4 mr-3" />
                    System
                  </button>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="relative" ref={profileMenuRef}>
              <button
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="flex items-center space-x-3 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <Avatar className="w-8 h-8">
                  <AvatarImage src={session?.user?.avatarUrl || ''} alt={session?.user?.name || ''} />
                  <AvatarFallback className="bg-purple-600 text-white text-sm font-medium">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden sm:block text-left">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    {session?.user?.name || 'User'}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                    {role.toLowerCase()}
                  </div>
                </div>
              </button>

              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
                  <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={session?.user?.avatarUrl || ''} alt={session?.user?.name || ''} />
                        <AvatarFallback className="bg-purple-600 text-white text-sm font-medium">
                          {getUserInitials()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {session?.user?.name || 'User'}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          @{session?.user?.username || 'username'}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                          {role.toLowerCase()}
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => { router.push(`/dashboard/${role.toLowerCase()}/settings`); setIsProfileMenuOpen(false) }}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <Settings className="w-4 h-4 mr-3" />
                    Settings
                  </button>

                  <button
                    onClick={() => { router.push(`/profile/${session?.user?.username}`); setIsProfileMenuOpen(false) }}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <User className="w-4 h-4 mr-3" />
                    View Profile
                  </button>

                  <button
                    onClick={() => { router.push(`/dashboard/${role.toLowerCase()}/wallet`); setIsProfileMenuOpen(false) }}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <Wallet className="w-4 h-4 mr-3" />
                    Wallet
                  </button>

                  <div className="border-t border-gray-200 dark:border-gray-700 mt-1 pt-1">
                    <button
                      onClick={handleSignOut}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <LogOut className="w-4 h-4 mr-3" />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 dark:border-gray-800 py-4">
            <nav className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.name}
                    onClick={() => { router.push(item.href); setIsMobileMenuOpen(false) }}
                    className="flex items-center w-full space-x-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.name}</span>
                  </button>
                )
              })}
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}