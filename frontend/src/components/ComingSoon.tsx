import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Construction, Clock, ArrowLeft } from 'lucide-react'
import { Link } from '@tanstack/react-router'

interface ComingSoonProps {
  title?: string
  description?: string
  showBackButton?: boolean
  estimatedDate?: string
}

const ComingSoon: React.FC<ComingSoonProps> = ({
  title = 'Coming Soon',
  description = "This feature is currently under development. We're working hard to bring you something amazing!",
  showBackButton = true,
  estimatedDate,
}) => {
  return (
    <div className='min-h-[420px] flex items-center justify-center p-4'>
      <Card className='w-full max-w-md'>
        <CardContent className='pt-6'>
          <div className='text-center space-y-4'>
            {/* Icon */}
            <div className='mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center'>
              <Construction className='w-8 h-8 text-blue-600' />
            </div>

            {/* Title */}
            <h2 className='text-2xl font-bold text-gray-900'>{title}</h2>

            {/* Description */}
            <p className='text-gray-600 text-sm leading-relaxed'>{description}</p>

            {/* Estimated Date */}
            {estimatedDate && (
              <div className='flex items-center justify-center space-x-2 text-sm text-gray-500'>
                <Clock className='w-4 h-4' />
                <span>Expected: {estimatedDate}</span>
              </div>
            )}

            {/* Progress Bar */}
            <div className='w-full bg-gray-200 rounded-full h-2'>
              <div className='bg-blue-600 h-2 rounded-full transition-all duration-300' style={{ width: '35%' }}></div>
            </div>
            <p className='text-xs text-gray-500'>Development Progress: 35%</p>

            {/* Action Buttons */}
            <div className='space-y-2 pt-4'>
              {showBackButton && (
                <Button variant='outline' onClick={() => window.history.back()} className='w-full'>
                  <ArrowLeft className='mr-2 h-4 w-4' />
                  Go Back
                </Button>
              )}

              <Button asChild className='w-full'>
                <Link to='/'>Return to Home</Link>
              </Button>
            </div>

            {/* Newsletter Signup */}
            <div className='pt-4 border-t border-gray-100'>
              <p className='text-xs text-gray-500 mb-2'>Get notified when this feature is ready</p>
              <div className='flex space-x-2'>
                <input
                  type='email'
                  placeholder='Enter your email'
                  className='flex-1 px-3 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                />
                <Button size='sm' className='text-xs'>
                  Notify Me
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ComingSoon
