import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Menu, Wallet, TrendingUp, PieChart } from 'lucide-react'
import { useIsAuthenticated } from '@/app/stores/auth-store'
import UserDropdown from '@/components/UserDropdown'

export default function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const isAuthenticated = useIsAuthenticated()

  const navigation = [
    { name: 'Features', href: '/#features', icon: TrendingUp },
    { name: 'How it Works', href: '/#how-it-works', icon: PieChart },
  ]

  const NavLinks = ({ mobile = false, onItemClick = () => {} }) => {
    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      e.preventDefault()
      const targetId = href.replace('#', '')
      const targetElement = document.getElementById(targetId)

      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
      }

      onItemClick()
    }

    return (
      <>
        {navigation.map((item) => (
          <a
            key={item.name}
            href={item.href}
            onClick={(e) => handleClick(e, item.href)}
            className={`
              ${
                mobile
                  ? 'flex items-center px-4 py-4 text-lg font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-200 cursor-pointer'
                  : 'text-gray-600 hover:text-blue-600 font-medium transition-colors duration-200 cursor-pointer'
              }
            `}
          >
            {mobile && <item.icon className='w-5 h-5 mr-3' />}
            {item.name}
          </a>
        ))}
      </>
    )
  }

  return (
    <header className='sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
      <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='flex h-16 items-center justify-between'>
          {/* Logo */}
          <Link to='/' className='flex items-center space-x-2'>
            <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600'>
              <Wallet className='h-5 w-5 text-white' />
            </div>
            <span className='text-xl font-bold text-gray-900'>SpendLens</span>
          </Link>

          {/* Desktop Navigation - Centered */}
          <nav className='hidden md:flex items-center justify-center flex-1'>
            <div className='flex items-center space-x-8'>
              <NavLinks />
            </div>
          </nav>

          {/* Desktop CTA Buttons */}
          <div className='hidden md:flex items-center space-x-4'>
            {isAuthenticated ? (
              <UserDropdown />
            ) : (
              <>
                <Link
                  to='/signin'
                  className='text-gray-600 hover:text-blue-600 font-medium transition-colors duration-200 cursor-pointer'
                >
                  Sign In
                </Link>
                <Button className='text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700'>
                  <Link to='/signup'>Get Started</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild className='md:hidden'>
              <Button variant='ghost' size='sm'>
                <Menu className='h-5 w-5' />
                <span className='sr-only'>Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side='right' className='w-[300px] sm:w-[400px] bg-white'>
              <div className='flex flex-col h-full py-6 '>
                {/* Mobile Logo */}
                <div className='flex items-center pb-8 border-b'>
                  <Link to='/' className='flex items-center space-x-2' onClick={() => setIsOpen(false)}>
                    <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600'>
                      <Wallet className='h-5 w-5 text-white' />
                    </div>
                    <span className='text-xl font-bold text-gray-900'>SpendLens</span>
                  </Link>
                </div>

                {/* Mobile Navigation */}
                <nav className='flex flex-col py-8 space-y-1'>
                  <NavLinks mobile onItemClick={() => setIsOpen(false)} />
                </nav>

                {/* Mobile CTA Buttons */}
                <div className='mt-auto pt-6 border-t space-y-4'>
                  {isAuthenticated ? (
                    <div className='w-full'>
                      <UserDropdown />
                    </div>
                  ) : (
                    <>
                      <Button variant='outline' className='w-full h-12'>
                        Sign In
                      </Button>
                      <Button className='w-full h-12 text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700'>
                        <Link to='/signup'>Get Started</Link>
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
