import React from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import { cn } from '@/lib/utils/common.util'
import { LayoutDashboard, CreditCard, BarChart3, Wallet, Tags } from 'lucide-react'
import { useAuth } from '@/lib/hooks/use-auth'

interface SidebarItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
}

const sidebarItems: SidebarItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Transactions',
    href: '/transactions',
    icon: CreditCard,
  },
  {
    label: 'Analytics',
    href: '/analytics',
    icon: BarChart3,
  },
  {
    label: 'Categories',
    href: '/categories',
    icon: Tags,
  },
  // {
  //   label: 'Budget',
  //   href: '/budget',
  //   icon: Wallet,
  // },
  // {
  //   label: 'Settings',
  //   href: '/settings',
  //   icon: Settings,
  // },
]

interface SidebarProps {
  className?: string
}

const Sidebar: React.FC<SidebarProps> = ({ className }) => {
  const location = useLocation()
  const { user } = useAuth()

  return (
    <div className={cn('flex h-full w-64 flex-col bg-white border-r border-gray-200 shadow-sm', className)}>
      {/* Logo */}
      <div className='flex h-16 items-center border-b border-gray-200 px-6'>
        <Link to='/' className='flex items-center space-x-2'>
          <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600'>
            <Wallet className='h-5 w-5 text-white' />
          </div>
          <span className='text-xl font-bold text-gray-900'>SpendLens</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className='flex-1 space-y-1 px-3 py-4'>
        {sidebarItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.href

          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                'group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200',
                isActive
                  ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
              )}
            >
              <Icon
                className={cn(
                  'mr-3 h-5 w-5 flex-shrink-0 transition-colors duration-200',
                  isActive ? 'text-blue-700' : 'text-gray-400 group-hover:text-gray-500',
                )}
              />
              {item.label}
              {item.badge && (
                <span className='ml-auto inline-block py-0.5 px-2 text-xs rounded-full bg-gray-100 text-gray-600'>
                  {item.badge}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* User Profile Section */}
      <div className='border-t border-gray-200 p-4'>
        <div className='flex items-center'>
          <div className='h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center'>
            <span className='text-sm font-medium text-gray-700'>{user?.firstName?.[0]?.toUpperCase() || ''}</span>
          </div>
          <div className='ml-3'>
            <p className='text-sm font-medium text-gray-900'>{user?.firstName + ' ' + user?.lastName}</p>
            <p className='text-xs text-gray-500'>{user?.email}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Sidebar
