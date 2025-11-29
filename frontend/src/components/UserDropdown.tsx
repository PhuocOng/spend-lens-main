import { useState } from 'react'
import { LayoutDashboard, LogOut, ChevronDown } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useAuthUser, useAuthSelectors } from '@/app/stores/auth-store'
import { useSignOut } from '@/lib/hooks/use-auth'
import { Link } from '@tanstack/react-router'

export default function UserDropdown() {
  const user = useAuthUser()
  const { userDisplayName, userInitials } = useAuthSelectors()
  const signOutMutation = useSignOut()
  const [isOpen, setIsOpen] = useState(false)

  const handleSignOut = async () => {
    try {
      await signOutMutation.mutateAsync()
    } catch (error) {
      console.error('Sign out failed:', error)
    }
  }

  if (!user) return null

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' className='flex items-center space-x-2 h-10 px-2 hover:bg-gray-100 transition-colors'>
          <Avatar className='h-8 w-8'>
            <AvatarImage src={user.avatar} alt={userDisplayName} />
            <AvatarFallback className='bg-gradient-to-br from-blue-600 to-purple-600 text-white text-sm font-medium'>
              {userInitials}
            </AvatarFallback>
          </Avatar>
          <div className='hidden md:flex flex-col items-start'>
            <span className='text-sm font-medium text-gray-900 leading-tight'>{userDisplayName}</span>
            <span className='text-xs text-gray-500 leading-tight'>{user.email}</span>
          </div>
          <ChevronDown className='h-4 w-4 text-gray-500 hidden md:block' />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align='end' className='w-64 p-2 bg-white border border-gray-200 shadow-lg rounded-lg'>
        {/* User Info Header */}
        <DropdownMenuLabel className='p-3 bg-gray-50 rounded-lg mb-2'>
          <div className='flex items-center space-x-3'>
            <Avatar className='h-10 w-10'>
              <AvatarImage src={user.avatar} alt={userDisplayName} />
              <AvatarFallback className='bg-gradient-to-br from-blue-600 to-purple-600 text-white'>
                {userInitials}
              </AvatarFallback>
            </Avatar>
            <div className='flex-1 min-w-0'>
              <p className='text-sm font-medium text-gray-900 truncate'>{userDisplayName}</p>
              <p className='text-xs text-gray-500 truncate'>{user.email}</p>
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        {/* Dashboard */}
        <DropdownMenuItem asChild>
          <Link
            to={'/dashboard'}
            className='flex items-center space-x-2 px-3 py-2 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 hover:text-blue-700 transition-all duration-200 rounded-md'
          >
            <LayoutDashboard className='h-4 w-4' />
            <span>Dashboard</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {/* Sign Out */}
        <DropdownMenuItem
          onSelect={handleSignOut}
          className='flex items-center space-x-2 px-3 py-2 text-red-600 hover:bg-red-50 hover:text-red-700 transition-all duration-200 rounded-md'
          disabled={signOutMutation.isPending}
        >
          <LogOut className='h-4 w-4' />
          <span>{signOutMutation.isPending ? 'Signing out...' : 'Sign out'}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
